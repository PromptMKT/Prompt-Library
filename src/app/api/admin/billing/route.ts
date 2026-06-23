import { NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase.from("users").select("role").eq("auth_user_id", user.id).single();
  if (profile?.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const adminSupabase = await createAdminClient();
  const { searchParams } = new URL(request.url);
  const period = searchParams.get("period") || "30d";

  try {
    // Date filter
    let dateFilter: string | null = null;
    const now = new Date();
    if (period === "7d") { const d = new Date(now); d.setDate(d.getDate() - 7); dateFilter = d.toISOString(); }
    else if (period === "30d") { const d = new Date(now); d.setDate(d.getDate() - 30); dateFilter = d.toISOString(); }
    else if (period === "90d") { const d = new Date(now); d.setDate(d.getDate() - 90); dateFilter = d.toISOString(); }

    // purchases table: id, user_id (buyer), prompt_id, amount_paid (coins), platform_fee, seller_payout, status, purchased_at
    let purchasesQuery = adminSupabase
      .from("purchases")
      .select(`
        id, amount_paid, seller_payout, platform_fee, purchased_at, status, is_free_claim,
        prompts:prompt_id(id, title, price),
        buyer:user_id(id, username)
      `)
      .order("purchased_at", { ascending: false });

    if (dateFilter) purchasesQuery = purchasesQuery.gte("purchased_at", dateFilter);

    const { data: purchases, error: purchasesError } = await purchasesQuery;
    if (purchasesError) throw purchasesError;

    // Aggregate stats — amounts are in COINS
    let totalCoins = 0;
    let totalPlatformFee = 0;
    let totalSellerPayout = 0;
    const revenueByDate: Record<string, number> = {};

    (purchases || []).forEach((p) => {
      const amount = Number(p.amount_paid) || 0;
      const fee = Number(p.platform_fee) || 0;
      const payout = Number(p.seller_payout) || 0;
      totalCoins += amount;
      totalPlatformFee += fee;
      totalSellerPayout += payout;

      if (p.purchased_at) {
        const date = new Date(p.purchased_at).toISOString().split("T")[0];
        revenueByDate[date] = (revenueByDate[date] || 0) + amount;
      }
    });

    const revenueChart = Object.entries(revenueByDate)
      .map(([date, coins]) => ({ date, coins }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // Top prompts by coins collected
    const promptRevMap: Record<string, { title: string; coins: number; count: number }> = {};
    (purchases || []).forEach((p: any) => {
      if (p.prompts) {
        const pid = p.prompts.id;
        if (!promptRevMap[pid]) promptRevMap[pid] = { title: p.prompts.title || "Unknown", coins: 0, count: 0 };
        promptRevMap[pid].coins += Number(p.amount_paid) || 0;
        promptRevMap[pid].count += 1;
      }
    });
    const topPrompts = Object.entries(promptRevMap)
      .map(([id, data]) => ({ id, ...data }))
      .sort((a, b) => b.coins - a.coins)
      .slice(0, 10);

    // Recent transactions (last 20)
    const recentTransactions = (purchases || []).slice(0, 20);

    // Count free vs paid
    const freeClaims = (purchases || []).filter((p: any) => p.is_free_claim).length;
    const paidPurchases = (purchases || []).length - freeClaims;

    return NextResponse.json({
      stats: {
        totalCoins,         // total coins transacted
        totalPlatformFee,   // coins kept by platform
        totalSellerPayout,  // coins given to sellers
        totalTransactions: purchases?.length || 0,
        freeClaims,
        paidPurchases,
      },
      revenueChart,
      topPrompts,
      recentTransactions,
    });
  } catch (error: any) {
    console.error("Admin billing GET error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
