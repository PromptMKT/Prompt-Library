import { NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();

  // Verify Admin Authentication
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

  try {
    const adminSupabase = await createAdminClient();

    // 1. Total Users
    const { count: totalUsers } = await adminSupabase
      .from("users")
      .select("*", { count: "exact", head: true });

    // 2. Total Prompts
    const { count: totalPrompts } = await adminSupabase
      .from("prompts")
      .select("*", { count: "exact", head: true });

    // 3. Platform Revenue & Chart Data
    const { data: purchases, error: purchasesError } = await adminSupabase
      .from("purchases")
      .select("amount_paid, purchased_at");

    let totalRevenue = 0;
    const revenueByDate: Record<string, number> = {};

    if (purchases) {
      purchases.forEach((p) => {
        const amount = Number(p.amount_paid) || 0;
        totalRevenue += amount;

        // Group by Date (YYYY-MM-DD)
        if (p.purchased_at) {
          const date = new Date(p.purchased_at).toISOString().split('T')[0];
          revenueByDate[date] = (revenueByDate[date] || 0) + amount;
        }
      });
    }

    // Format chart data (sort by date)
    const revenueChartData = Object.entries(revenueByDate)
      .map(([date, revenue]) => ({ date, revenue }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-30); // Last 30 active days

    const { count: totalReviews } = await adminSupabase
      .from("reviews")
      .select("*", { count: "exact", head: true });

    // 4. Top Selling Prompts
    const { data: topPrompts } = await adminSupabase
      .from("prompts")
      .select("title, purchases_count, price")
      .order("purchases_count", { ascending: false })
      .limit(5);

    const topPromptsChartData = (topPrompts || []).map(p => {
      const title = p.title || "Untitled";
      return {
        name: title.length > 20 ? title.substring(0, 20) + "..." : title,
        sales: p.purchases_count || 0,
        revenue: (p.purchases_count || 0) * (p.price || 0)
      };
    });

    // 4. Recent Activity (Recent 5 Purchases)
    const { data: recentPurchases } = await adminSupabase
      .from("purchases")
      .select("id, amount_paid, purchased_at, prompts(title), users(username)")
      .order("purchased_at", { ascending: false })
      .limit(5);

    // 5. Recent Users (Recent 5 Users)
    const { data: recentUsers } = await adminSupabase
      .from("users")
      .select("id, username, created_at, role")
      .order("created_at", { ascending: false })
      .limit(5);

    return NextResponse.json({
      stats: {
        totalUsers: totalUsers || 0,
        totalPrompts: totalPrompts || 0,
        totalRevenue,
        totalReviews: totalReviews || 0,
      },
      chartData: {
        revenue: revenueChartData,
        topPrompts: topPromptsChartData,
      },
      recentPurchases: recentPurchases || [],
      recentUsers: recentUsers || [],
    });

  } catch (error: any) {
    console.error("Admin stats error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
