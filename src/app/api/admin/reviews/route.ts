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
  const limit = parseInt(searchParams.get("limit") || "25");
  const offset = (page - 1) * limit;
  const filter = searchParams.get("filter") || "all";

  try {
    // Real reviews columns: id, prompt_id, user_id, rating, title, body, is_visible, flagged, created_at, updated_at
    let query = adminSupabase
      .from("reviews")
      .select(`
        id, rating, title, body, flagged, is_visible, created_at,
        users:user_id(id, username, avatar_url),
        prompts:prompt_id(id, title)
      `, { count: "exact" })
      .order("created_at", { ascending: false });

    if (filter === "flagged") query = query.eq("flagged", true);
    else if (filter === "hidden") query = query.eq("is_visible", false);
    else if (filter === "low_rating") query = query.lte("rating", 2);
    else if (filter === "high_rating") query = query.gte("rating", 4);

    const { data: reviews, count, error } = await query.range(offset, offset + limit - 1);
    if (error) throw error;

    return NextResponse.json({
      reviews: reviews || [],
      total: count || 0,
      page,
      totalPages: Math.ceil((count || 0) / limit),
    });
  } catch (error: any) {
    console.error("Admin reviews GET error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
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
    const { id, flagged, is_visible } = await request.json();
    if (!id) return NextResponse.json({ error: "Review ID required" }, { status: 400 });

    const updates: Record<string, any> = {};
    if (flagged !== undefined) updates.flagged = flagged;
    if (is_visible !== undefined) updates.is_visible = is_visible;

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
    }

    const { error } = await adminSupabase.from("reviews").update(updates).eq("id", id);
    if (error) throw error;

    const action = is_visible === false ? "review_hidden" : flagged ? "review_flagged" : "review_updated";
    const rawClient = await createRawAdminClient();
    await writeAuditLog(rawClient, user.id, (profile as any)?.username || "admin", action, "review", String(id), `Admin ${action.replace("_", " ")} #${id}`);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Admin reviews PATCH error:", error);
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

    const { error } = await adminSupabase.from("reviews").delete().eq("id", id);
    if (error) throw error;

    const rawClient = await createRawAdminClient();
    await writeAuditLog(rawClient, user.id, (profile as any)?.username || "admin", "review_deleted", "review", id, `Admin permanently deleted review #${id}`);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Admin reviews DELETE error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
