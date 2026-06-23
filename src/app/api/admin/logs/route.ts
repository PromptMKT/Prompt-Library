import { NextResponse } from "next/server";
import { createClient, createRawAdminClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase.from("users").select("role").eq("auth_user_id", user.id).single();
  if (profile?.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "30");
  const offset = (page - 1) * limit;
  const filter = searchParams.get("filter") || "all";

  try {
    const rawClient = await createRawAdminClient();

    let query = rawClient
      .from("admin_audit_log")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false });

    if (filter !== "all") query = query.eq("target_type", filter);

    const { data: logs, count, error } = await query.range(offset, offset + limit - 1);

    if (error) {
      // Table may not exist yet — return empty gracefully
      return NextResponse.json({ logs: [], total: 0, page: 1, totalPages: 0 });
    }

    return NextResponse.json({
      logs: logs || [],
      total: count || 0,
      page,
      totalPages: Math.ceil((count || 0) / limit),
    });
  } catch {
    return NextResponse.json({ logs: [], total: 0, page: 1, totalPages: 0 });
  }
}
