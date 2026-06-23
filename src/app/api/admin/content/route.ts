import { NextResponse } from "next/server";
import { createClient, createAdminClient, createRawAdminClient } from "@/lib/supabase/server";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function writeAuditLog(rawClient: any, adminUserId: string, adminUsername: string, action: string, targetType: string, targetId: string, detail: string) {
  try {
    await rawClient.from("admin_audit_log").insert({
      admin_user_id: adminUserId,
      admin_username: adminUsername,
      action,
      target_type: targetType,
      target_id: targetId,
      detail,
    });
  } catch { /* Table may not exist yet */ }
}

export async function GET(request: Request) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase.from("users").select("role").eq("auth_user_id", user.id).single();
  if (profile?.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const adminSupabase = await createAdminClient();
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const offset = (page - 1) * limit;
  const status = searchParams.get("status");
  const category = searchParams.get("category") || "";

  try {
    // All these columns exist per DB_SCHEMA.md
    let query = adminSupabase
      .from("prompts")
      .select(`
        id, title, description, price, is_published, is_free,
        purchases_count, review_count, average_rating,
        view_count, is_featured, is_flagged,
        tags, category_id, cover_image_url, created_at, updated_at,
        users:creator_id(id, username, avatar_url)
      `, { count: "exact" })
      .order("created_at", { ascending: false });

    // Status filters
    if (status === "published") query = query.eq("is_published", true);
    else if (status === "draft") query = query.eq("is_published", false);
    else if (status === "featured") query = query.eq("is_featured", true);
    else if (status === "flagged") query = query.eq("is_flagged", true);

    if (category) query = query.eq("category_id", category);

    const { data: prompts, count, error } = await query.range(offset, offset + limit - 1);
    if (error) throw error;

    const { data: categories } = await adminSupabase.from("categories").select("id, name, color");

    return NextResponse.json({
      prompts: prompts || [],
      categories: categories || [],
      total: count || 0,
      page,
      totalPages: Math.ceil((count || 0) / limit),
    });
  } catch (error: any) {
    console.error("Admin content GET error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase.from("users").select("role, username").eq("auth_user_id", user.id).single();
  if (profile?.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const adminSupabase = await createAdminClient();

  try {
    const body = await request.json();
    const { id, ...updates } = body;
    if (!id) return NextResponse.json({ error: "Prompt ID required" }, { status: 400 });

    // Only allow fields that actually exist in the prompts table
    const allowedFields = ["title", "description", "price", "is_published", "is_featured", "is_flagged", "tags", "category_id"];
    const safeUpdates: Record<string, any> = {};
    for (const field of allowedFields) {
      if (updates[field] !== undefined) safeUpdates[field] = updates[field];
    }

    if (Object.keys(safeUpdates).length === 0) {
      return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
    }

    const { error } = await adminSupabase.from("prompts").update(safeUpdates).eq("id", id);
    if (error) throw error;

    // Audit log
    const actions: string[] = [];
    if (safeUpdates.is_published !== undefined) actions.push(safeUpdates.is_published ? "published" : "unpublished");
    if (safeUpdates.is_featured !== undefined) actions.push(safeUpdates.is_featured ? "featured" : "unfeatured");
    if (safeUpdates.is_flagged !== undefined) actions.push(safeUpdates.is_flagged ? "flagged" : "unflagged");
    const actionStr = actions.length > 0 ? actions.join(", ") : "edited";

    const rawClient = await createRawAdminClient();
    await writeAuditLog(rawClient, user.id, (profile as any)?.username || "admin", `prompt_${actionStr}`, "prompt", id, `Admin ${actionStr} prompt #${id}`);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Admin content PATCH error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase.from("users").select("role, username").eq("auth_user_id", user.id).single();
  if (profile?.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const adminSupabase = await createAdminClient();

  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

    // Block deletion if prompt has purchases (financial records)
    const { count: purchaseCount } = await adminSupabase
      .from("purchases").select("*", { count: "exact", head: true }).eq("prompt_id", id);
    if (purchaseCount && purchaseCount > 0) {
      return NextResponse.json({ error: "Cannot delete prompt with existing purchases. Unpublish it instead." }, { status: 409 });
    }

    // Cascade: delete wishlist entries, reviews, then the prompt
    await adminSupabase.from("wishlist").delete().eq("prompt_id", id);
    await adminSupabase.from("reviews").delete().eq("prompt_id", id);
    await adminSupabase.from("prompt_images").delete().eq("prompt_id", id);
    await adminSupabase.from("prompt_steps").delete().eq("prompt_id", id);
    await adminSupabase.from("prompt_models").delete().eq("prompt_id", id);

    const { error } = await adminSupabase.from("prompts").delete().eq("id", id);
    if (error) throw error;

    const rawClient = await createRawAdminClient();
    await writeAuditLog(rawClient, user.id, (profile as any)?.username || "admin", "prompt_deleted", "prompt", id, `Admin permanently deleted prompt #${id}`);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Admin content DELETE error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
