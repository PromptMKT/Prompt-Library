"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Users, FileText, DollarSign, Activity, TrendingUp, Star } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { useAuth } from "@/components/AuthProvider";
import { useTheme } from "next-themes";

function timeAgo(date: string | Date) {
  const now = new Date();
  const past = new Date(date);
  const diffInMs = now.getTime() - past.getTime();
  const diffInSecs = Math.floor(diffInMs / 1000);
  const diffInMins = Math.floor(diffInSecs / 60);
  const diffInHours = Math.floor(diffInMins / 60);
  const diffInDays = Math.floor(diffInHours / 24);

  if (diffInSecs < 60) return "just now";
  if (diffInMins < 60) return `${diffInMins}m ago`;
  if (diffInHours < 24) return `${diffInHours}h ago`;
  return `${diffInDays}d ago`;
}

export default function AdminDashboardPage() {
  const { profile } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPrompts: 0,
    totalRevenue: 0,
    totalReviews: 0,
  });
  const [chartData, setChartData] = useState({ revenue: [], topPrompts: [] });
  const [recentPurchases, setRecentPurchases] = useState<any[]>([]);
  const [recentUsers, setRecentUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { resolvedTheme } = useTheme();
  
  const isDark = resolvedTheme === "dark";
  const textColor = isDark ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.6)";
  const gridColor = isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)";
  const tooltipBg = isDark ? "#181824" : "#ffffff";
  const tooltipBorder = isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)";

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/admin/stats");
        if (!res.ok) {
          throw new Error("Failed to fetch admin stats");
        }
        const data = await res.json();
        setStats(data.stats);
        setChartData(data.chartData || { revenue: [], topPrompts: [] });
        setRecentPurchases(data.recentPurchases);
        setRecentUsers(data.recentUsers);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (profile?.role === "admin") {
      fetchStats();
    }
  }, [profile]);

  if (loading) {
    return (
      <div className="flex h-full min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-r-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="rounded-xl border border-rose-500/50 bg-rose-500/10 p-4 text-rose-500">
          <p className="font-bold">Error loading dashboard</p>
          <p className="text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background min-h-dvh w-full font-sans text-slate-900 dark:text-foreground">
      <div className="w-full">
        <section className="space-y-6 px-4 sm:px-6 lg:px-8 py-6">
          <header className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
                Overview
              </h1>
              <p className="text-muted-foreground mt-1">Platform metrics and recent activity</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-10 px-4 rounded-xl border border-border bg-card text-sm font-bold text-card-foreground inline-flex items-center gap-2">
                Live Data
              </div>
            </div>
          </header>

          {/* Stats Grid */}
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <article className="glass-card rounded-2xl p-5 relative overflow-hidden group">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">Total Users</p>
                <Users className="w-5 h-5 text-primary/50 group-hover:text-primary transition-colors" />
              </div>
              <p className="text-4xl font-black mt-3 text-primary">{stats.totalUsers.toLocaleString()}</p>
            </article>

            <article className="glass-card rounded-2xl p-5 relative overflow-hidden group">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">Total Prompts</p>
                <FileText className="w-5 h-5 text-primary/50 group-hover:text-primary transition-colors" />
              </div>
              <p className="text-4xl font-black mt-3 text-primary">{stats.totalPrompts.toLocaleString()}</p>
            </article>

            <article className="glass-card rounded-2xl p-5 relative overflow-hidden group">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">Total Reviews</p>
                <Star className="w-5 h-5 text-primary/50 group-hover:text-primary transition-colors" />
              </div>
              <p className="text-4xl font-black mt-3 text-primary">{stats.totalReviews.toLocaleString()}</p>
            </article>

            <article className="glass-card rounded-2xl p-5 relative overflow-hidden group">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">Coins Transacted</p>
                <DollarSign className="w-5 h-5 text-primary/50 group-hover:text-primary transition-colors" />
              </div>
              <p className="text-4xl font-black mt-3 text-transparent bg-clip-text bg-gradient-to-r from-primary to-violet-500">◈{stats.totalRevenue.toLocaleString()}</p>
            </article>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Revenue Area Chart */}
            <article className="glass-card rounded-2xl overflow-hidden flex flex-col lg:col-span-2">
              <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-secondary/20">
                <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
                  <Activity className="w-5 h-5 text-primary" />
                  Coin Transactions Over Time
                </h2>
              </div>
              <div className="p-5 flex-1 min-h-[300px]">
                {chartData.revenue.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData.revenue} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                      <XAxis dataKey="date" stroke={textColor} fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke={textColor} fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} />
                      <RechartsTooltip 
                        contentStyle={{ backgroundColor: tooltipBg, borderColor: tooltipBorder, borderRadius: '12px', color: isDark ? '#fff' : '#000' }}
                        itemStyle={{ color: '#8B5CF6', fontWeight: 'bold' }}
                      />
                      <Area type="monotone" dataKey="revenue" stroke="#8B5CF6" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-muted-foreground text-sm italic">
                    Not enough revenue data to display charts.
                  </div>
                )}
              </div>
            </article>

            {/* Top Prompts Bar Chart */}
            <article className="glass-card rounded-2xl overflow-hidden flex flex-col">
              <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-secondary/20">
                <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  Top Selling Prompts
                </h2>
              </div>
              <div className="p-5 flex-1 min-h-[300px]">
                {chartData.topPrompts.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData.topPrompts} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={true} vertical={false} />
                      <XAxis type="number" hide />
                      <YAxis dataKey="name" type="category" width={120} stroke={textColor} fontSize={11} tickLine={false} axisLine={false} />
                      <RechartsTooltip 
                        cursor={{fill: gridColor}}
                        contentStyle={{ backgroundColor: tooltipBg, borderColor: tooltipBorder, borderRadius: '12px', color: isDark ? '#fff' : '#000' }}
                      />
                      <Bar dataKey="sales" fill="#8B5CF6" radius={[0, 4, 4, 0]} barSize={24} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-muted-foreground text-sm italic">
                    No sales data available.
                  </div>
                )}
              </div>
            </article>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Recent Purchases */}
            <article className="glass-card rounded-2xl overflow-hidden flex flex-col">
              <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-secondary/20">
                <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Recent Purchases
                </h2>
              </div>
              <div className="p-0 flex-1">
                {recentPurchases.length > 0 ? (
                  <ul className="divide-y divide-border/50">
                    {recentPurchases.map((purchase) => (
                      <li key={purchase.id} className="p-4 hover:bg-secondary/40 transition-colors flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-foreground">{purchase.prompts?.title || "Unknown Prompt"}</p>
                          <p className="text-sm text-muted-foreground mt-0.5">
                            Buyer: <span className="font-medium text-foreground">{purchase.users?.username || "Unknown"}</span>
                          </p>
                          <p className="text-sm text-muted-foreground">{timeAgo(purchase.purchased_at)}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-foreground">₹{purchase.amount_paid}</p>
                          <span className="text-xs font-medium text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full mt-1 inline-block">
                            Completed
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="p-8 text-center text-sm text-muted-foreground italic">
                    No recent purchases.
                  </div>
                )}
              </div>
            </article>

            {/* Recent Users */}
            <article className="glass-card rounded-2xl overflow-hidden flex flex-col">
              <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-secondary/20">
                <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" />
                  New Users
                </h2>
                <Link href="/admin/users" className="text-sm font-bold text-primary hover:underline">
                  View all
                </Link>
              </div>
              <div className="p-0 flex-1">
                {recentUsers.length > 0 ? (
                  <ul className="divide-y divide-border/50">
                    {recentUsers.map((user) => (
                      <li key={user.id} className="p-4 hover:bg-secondary/40 transition-colors flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm uppercase">
                            {user.username.substring(0, 2)}
                          </div>
                          <div>
                            <p className="font-semibold text-foreground">{user.username}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className={`text-[10px] uppercase tracking-widest font-bold px-2 py-0.5 rounded-full ${
                                user.role === 'admin' ? 'bg-rose-500/10 text-rose-500' : 'bg-secondary text-muted-foreground'
                              }`}>
                                {user.role}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-muted-foreground">{timeAgo(user.created_at)}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="p-8 text-center text-sm text-muted-foreground italic">
                    No recent users.
                  </div>
                )}
              </div>
            </article>
          </div>
        </section>
      </div>
    </div>
  );
}
