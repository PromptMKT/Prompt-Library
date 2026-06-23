import { NextResponse } from "next/server";
import { createClient, createAdminClient, createRawAdminClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data: profile } = await supabase.from("users").select("role").eq("auth_user_id", user.id).single();
  if (profile?.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const adminSupabase = await createAdminClient();
  const rawClient = await createRawAdminClient();

  try {
    const [settingsRes, categoriesRes] = await Promise.all([
      rawClient.from("app_settings").select("*"),
      adminSupabase.from("categories").select("id, name, color, description"),
    ]);

    return NextResponse.json({
      settings: settingsRes.data || [],
      categories: categoriesRes.data || [],
    });
  } catch (error: any) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data: profile } = await supabase.from("users").select("role").eq("auth_user_id", user.id).single();
  if (profile?.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const { key, value } = await request.json();
    if (!key) return NextResponse.json({ error: "Key required" }, { status: 400 });

    const rawClient = await createRawAdminClient();
    const { error } = await rawClient
      .from("app_settings")
      .upsert({ key, value, updated_at: new Date().toISOString() });
    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// For category management
export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data: profile } = await supabase.from("users").select("role").eq("auth_user_id", user.id).single();
  if (profile?.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const adminSupabase = await createAdminClient();

  try {
    const body = await request.json();
    const { _action, ...data } = body;

    if (_action === "create_category") {
      const { name, color, description } = data;
      const id = name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
      const { error } = await adminSupabase.from("categories").insert({ id, name, color, description });
      if (error) throw error;
      return NextResponse.json({ success: true });
    }

    if (_action === "update_category") {
      const { id, ...updates } = data;
      const { error } = await adminSupabase.from("categories").update(updates).eq("id", id);
      if (error) throw error;
      return NextResponse.json({ success: true });
    }

    if (_action === "delete_category") {
      const { id } = data;
      const { error } = await adminSupabase.from("categories").delete().eq("id", id);
      if (error) throw error;
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
