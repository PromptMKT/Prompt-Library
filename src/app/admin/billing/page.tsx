"use client";

import { useEffect, useState } from "react";
import { CreditCard, TrendingUp, Coins, ArrowUpRight, Gift } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useTheme } from "next-themes";

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000), h = Math.floor(m / 60), d = Math.floor(h / 24);
  if (m < 60) return `${m}m ago`;
  if (h < 24) return `${h}h ago`;
  return `${d}d ago`;
}

export default function AdminBillingPage() {
  const { profile } = useAuth();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("30d");
  const [stats, setStats] = useState({
    totalCoins: 0, totalPlatformFee: 0, totalSellerPayout: 0,
    totalTransactions: 0, freeClaims: 0, paidPurchases: 0,
  });
  const [revenueChart, setRevenueChart] = useState<any[]>([]);
  const [topPrompts, setTopPrompts] = useState<any[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/billing?period=${period}`);
      if (!res.ok) throw new Error((await res.json()).error);
      const data = await res.json();
      setStats(data.stats || {});
      setRevenueChart(data.revenueChart || []);
      setTopPrompts(data.topPrompts || []);
      setRecentTransactions(data.recentTransactions || []);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile?.role === "admin") fetchData();
  }, [profile, period]);

  const textColor = isDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.4)";
  const gridColor = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";
  const tooltipBg = isDark ? "#181824" : "#fff";

  const statCards = [
    { label: "Coins Transacted", value: `◈${stats.totalCoins?.toLocaleString("en-IN") || 0}`, icon: Coins, color: "text-amber-500", bg: "bg-amber-500/10", hint: "Total coins exchanged for prompts" },
    { label: "Platform Earnings", value: `◈${stats.totalPlatformFee?.toLocaleString("en-IN") || 0}`, icon: TrendingUp, color: "text-primary", bg: "bg-primary/10", hint: "Platform fee collected" },
    { label: "Seller Payouts", value: `◈${stats.totalSellerPayout?.toLocaleString("en-IN") || 0}`, icon: ArrowUpRight, color: "text-blue-500", bg: "bg-blue-500/10", hint: "Coins paid out to sellers" },
    { label: "Paid Purchases", value: `${stats.paidPurchases?.toLocaleString() || 0}`, icon: CreditCard, color: "text-emerald-500", bg: "bg-emerald-500/10", hint: `+${stats.freeClaims || 0} free claims` },
  ];

  return (
    <div className="bg-background min-h-dvh font-sans">
      <section className="space-y-6 px-4 sm:px-6 lg:px-8 py-6">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
              <CreditCard className="w-9 h-9 text-primary" /> Billing & Transactions
            </h1>
            <p className="text-muted-foreground mt-1">Coin-based transaction analytics and purchase history</p>
          </div>
          <div className="flex items-center gap-1.5 bg-secondary/30 rounded-xl p-1 border border-border">
            {[{ label: "7 Days", value: "7d" }, { label: "30 Days", value: "30d" }, { label: "90 Days", value: "90d" }, { label: "All Time", value: "all" }].map(p => (
              <button key={p.value} onClick={() => setPeriod(p.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${period === p.value ? "bg-primary text-white shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
                {p.label}
              </button>
            ))}
          </div>
        </header>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map(card => (
            <div key={card.label} className="glass-card rounded-2xl p-5 border border-border">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{card.label}</span>
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${card.bg}`}>
                  <card.icon className={`w-4 h-4 ${card.color}`} />
                </div>
              </div>
              {loading ? (
                <div className="h-7 w-20 animate-pulse bg-secondary rounded" />
              ) : (
                <>
                  <p className="text-2xl font-extrabold text-foreground">{card.value}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">{card.hint}</p>
                </>
              )}
            </div>
          ))}
        </div>

        {/* Coins Chart */}
        <div className="glass-card rounded-2xl p-6 border border-border">
          <h2 className="font-bold text-foreground mb-1">Coin Transactions Over Time</h2>
          <p className="text-xs text-muted-foreground mb-5">Total coins exchanged per day</p>
          {loading ? (
            <div className="h-52 animate-pulse bg-secondary/30 rounded-xl" />
          ) : revenueChart.length < 2 ? (
            <div className="h-52 flex items-center justify-center text-muted-foreground text-sm italic">
              Not enough transaction data to display chart.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={revenueChart}>
                <defs>
                  <linearGradient id="coinGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="date" tick={{ fill: textColor, fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: textColor, fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={v => `◈${v}`} />
                <Tooltip contentStyle={{ background: tooltipBg, border: `1px solid ${gridColor}`, borderRadius: 12, fontSize: 12 }} formatter={(v: any) => [`◈${v}`, "Coins"]} />
                <Area type="monotone" dataKey="coins" stroke="#8b5cf6" strokeWidth={2} fill="url(#coinGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Top Prompts by Coins */}
          <div className="glass-card rounded-2xl p-6 border border-border">
            <h2 className="font-bold text-foreground mb-4">Top Prompts by Coins Earned</h2>
            {loading ? <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-8 animate-pulse bg-secondary/30 rounded-xl" />)}</div> :
              topPrompts.length === 0 ? <p className="text-sm text-muted-foreground italic">No purchase data yet.</p> :
              topPrompts.map((p, i) => (
                <div key={p.id} className="flex items-center gap-3 py-2.5 border-b border-border/50 last:border-0">
                  <span className="text-xs font-black text-muted-foreground/50 w-4">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">{p.title}</p>
                    <p className="text-xs text-muted-foreground">{p.count} sale{p.count !== 1 ? "s" : ""}</p>
                  </div>
                  <span className="text-sm font-bold text-primary">◈{p.coins.toLocaleString("en-IN")}</span>
                </div>
              ))
            }
          </div>

          {/* Recent Transactions */}
          <div className="glass-card rounded-2xl p-6 border border-border">
            <h2 className="font-bold text-foreground mb-4">Recent Transactions</h2>
            {loading ? <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-8 animate-pulse bg-secondary/30 rounded-xl" />)}</div> :
              recentTransactions.length === 0 ? <p className="text-sm text-muted-foreground italic">No transactions yet.</p> :
              recentTransactions.slice(0, 8).map((t: any, i) => (
                <div key={t.id || i} className="flex items-center gap-3 py-2.5 border-b border-border/50 last:border-0">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${t.is_free_claim ? "bg-emerald-500/10" : "bg-primary/10"}`}>
                    {t.is_free_claim ? <Gift className="w-3.5 h-3.5 text-emerald-500" /> : <CreditCard className="w-3.5 h-3.5 text-primary" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">{t.prompts?.title || "Unknown Prompt"}</p>
                    <p className="text-xs text-muted-foreground">by {t.buyer?.username || "unknown"} • {t.purchased_at ? timeAgo(t.purchased_at) : "—"}</p>
                  </div>
                  <div className="text-right">
                    <span className={`text-sm font-bold ${t.is_free_claim ? "text-emerald-500" : "text-primary"}`}>
                      {t.is_free_claim ? "Free" : `◈${t.amount_paid || 0}`}
                    </span>
                    <p className={`text-[10px] ${t.status === "completed" ? "text-emerald-500" : "text-amber-500"}`}>{t.status}</p>
                  </div>
                </div>
              ))
            }
          </div>
        </div>
      </section>
    </div>
  );
}
