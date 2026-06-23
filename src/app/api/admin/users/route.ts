import { NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const supabase = await createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("users")
    .select("role")
    .eq("auth_user_id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden: Admins only" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const offset = (page - 1) * limit;

  try {
    const adminSupabase = await createAdminClient();
    const { data: users, error, count } = await adminSupabase
      .from("users")
      .select("id, username, email, role, total_coins, total_purchases, total_sales, created_at, is_active", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    return NextResponse.json({
      users: users || [],
      total: count || 0,
      page,
      totalPages: Math.ceil((count || 0) / limit)
    });
  } catch (error: any) {
    console.error("Admin users GET error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const supabase = await createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("users")
    .select("role")
    .eq("auth_user_id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden: Admins only" }, { status: 403 });
  }

  const adminSupabase = await createAdminClient();

  try {
    const { id, role, is_active } = await request.json();

    if (!id) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 });
    }

    const updates: Record<string, any> = {};
    if (role !== undefined) updates.role = role;
    if (is_active !== undefined) updates.is_active = is_active;

    const { error } = await adminSupabase
      .from("users")
      .update(updates)
      .eq("id", id);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Admin users PATCH error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const supabase = await createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("users")
    .select("role")
    .eq("auth_user_id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden: Admins only" }, { status: 403 });
  }

  const adminSupabase = await createAdminClient();

  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 });
    }

    // Get auth_user_id before deleting from public.users
    const { data: targetUser } = await adminSupabase
      .from("users")
      .select("auth_user_id, total_purchases, total_sales")
      .eq("id", id)
      .single();

    // Check for purchases (financial records — can't delete)
    const { count: purchaseCount } = await adminSupabase
      .from("purchases")
      .select("*", { count: "exact", head: true })
      .eq("user_id", id);

    if (purchaseCount && purchaseCount > 0) {
      return NextResponse.json({ 
        error: `Cannot delete user — they have ${purchaseCount} purchase record(s). Deactivate them instead to preserve financial history.` 
      }, { status: 409 });
    }

    // Check for prompts with purchases
    const { data: userPrompts } = await adminSupabase
      .from("prompts")
      .select("id")
      .eq("creator_id", id);

    if (userPrompts && userPrompts.length > 0) {
      const promptIds = userPrompts.map(p => p.id);
      const { count: promptPurchaseCount } = await adminSupabase
        .from("purchases")
        .select("*", { count: "exact", head: true })
        .in("prompt_id", promptIds);

      if (promptPurchaseCount && promptPurchaseCount > 0) {
        return NextResponse.json({ 
          error: `Cannot delete user — their prompts have ${promptPurchaseCount} purchase(s). Deactivate them instead.` 
        }, { status: 409 });
      }

      // Safe to delete their prompts (no purchases)
      for (const pid of promptIds) {
        await adminSupabase.from("wishlist").delete().eq("prompt_id", pid);
        await adminSupabase.from("reviews").delete().eq("prompt_id", pid);
      }
      await adminSupabase.from("prompts").delete().eq("creator_id", id);
    }

    // Cascade delete user's other data
    await adminSupabase.from("reviews").delete().eq("user_id", id);
    await adminSupabase.from("wishlist").delete().eq("user_id", id);
    await adminSupabase.from("follows").delete().eq("follower_id", id);
    await adminSupabase.from("follows").delete().eq("following_id", id);

    // Delete from public.users
    const { error: deleteError } = await adminSupabase
      .from("users")
      .delete()
      .eq("id", id);

    if (deleteError) throw deleteError;

    // Also delete from Supabase Auth (auth.users) if possible
    if (targetUser?.auth_user_id) {
      try {
        await adminSupabase.auth.admin.deleteUser(targetUser.auth_user_id);
      } catch {
        // Auth deletion may fail if not using service role correctly — public.users is already deleted
        console.warn("Could not delete auth user — manual cleanup may be needed in Supabase Auth dashboard");
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Admin users DELETE error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

