"use client";

import { useEffect, useState } from "react";
import { ScrollText, User, FileText, Star, Settings, Shield } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000), h = Math.floor(m / 60), d = Math.floor(h / 24);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  if (h < 24) return `${h}h ago`;
  return `${d}d ago`;
}

const ACTION_META: Record<string, { label: string; color: string; Icon: any }> = {
  prompt_published:    { label: "Published",    color: "text-emerald-500 bg-emerald-500/10", Icon: FileText },
  prompt_unpublished:  { label: "Unpublished",  color: "text-amber-500 bg-amber-500/10",   Icon: FileText },
  prompt_deleted:      { label: "Deleted",      color: "text-rose-500 bg-rose-500/10",     Icon: FileText },
  prompt_flagged:      { label: "Flagged",      color: "text-rose-500 bg-rose-500/10",     Icon: Shield },
  prompt_unflagged:    { label: "Unflagged",    color: "text-emerald-500 bg-emerald-500/10", Icon: Shield },
  prompt_featured:     { label: "Featured",     color: "text-amber-400 bg-amber-400/10",   Icon: Star },
  prompt_unfeatured:   { label: "Unfeatured",   color: "text-muted-foreground bg-secondary", Icon: Star },
  prompt_edited:       { label: "Edited",       color: "text-primary bg-primary/10",       Icon: FileText },
  review_hidden:       { label: "Hidden",       color: "text-amber-500 bg-amber-500/10",   Icon: Star },
  review_flagged:      { label: "Flagged",      color: "text-rose-500 bg-rose-500/10",     Icon: Star },
  review_deleted:      { label: "Deleted",      color: "text-rose-500 bg-rose-500/10",     Icon: Star },
  review_updated:      { label: "Updated",      color: "text-primary bg-primary/10",       Icon: Star },
  user_deactivated:    { label: "Deactivated",  color: "text-rose-500 bg-rose-500/10",     Icon: User },
  user_activated:      { label: "Activated",    color: "text-emerald-500 bg-emerald-500/10", Icon: User },
  user_deleted:        { label: "Deleted",      color: "text-rose-600 bg-rose-600/10",     Icon: User },
};

const TARGET_LABELS: Record<string, string> = {
  prompt: "Prompt",
  review: "Review",
  user: "User",
};

export default function AdminLogsPage() {
  const { profile } = useAuth();
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [tableExists, setTableExists] = useState(true);

  const fetchLogs = async (p = 1) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/logs?page=${p}&limit=30&filter=${filter}`);
      const data = await res.json();
      setLogs(data.logs || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 0);
      setPage(data.page || 1);
      if (!data.logs || data.totalPages === 0) setTableExists(false);
      else setTableExists(true);
    } catch {
      setTableExists(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile?.role === "admin") fetchLogs(1);
  }, [profile, filter]);

  const filterOptions = [
    { label: "All", value: "all" },
    { label: "Prompts", value: "prompt" },
    { label: "Reviews", value: "review" },
    { label: "Users", value: "user" },
  ];

  return (
    <div className="bg-background min-h-dvh font-sans">
      <section className="space-y-6 px-4 sm:px-6 lg:px-8 py-6">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
              <ScrollText className="w-9 h-9 text-primary" /> Activity Logs
            </h1>
            <p className="text-muted-foreground mt-1">Complete audit trail of all admin actions taken on the platform</p>
          </div>
          <div className="flex items-center gap-2 text-sm bg-secondary/30 px-4 py-2 rounded-xl border border-border">
            <span className="font-bold text-foreground">{total}</span>
            <span className="text-muted-foreground">total actions logged</span>
          </div>
        </header>

        {!tableExists && (
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-6">
            <p className="font-bold text-amber-600 text-sm mb-1">⚠️ Audit Log Table Not Found</p>
            <p className="text-sm text-muted-foreground">Run the SQL from <code className="bg-secondary px-1.5 py-0.5 rounded text-xs font-mono">supabase-admin-tables.sql</code> in your Supabase SQL Editor to enable activity logging.</p>
          </div>
        )}

        <div className="flex items-center gap-1.5 bg-secondary/30 rounded-xl p-1 border border-border w-fit">
          {filterOptions.map(f => (
            <button key={f.value} onClick={() => { setFilter(f.value); setPage(1); }}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${filter === f.value ? "bg-primary text-white shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
              {f.label}
            </button>
          ))}
        </div>

        <article className="glass-card rounded-2xl overflow-hidden border border-border">
          {loading ? (
            <div className="py-20 flex items-center justify-center">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-primary border-r-transparent" />
            </div>
          ) : logs.length === 0 ? (
            <div className="py-16 text-center">
              <ScrollText className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">No activity logs yet. Admin actions will appear here.</p>
            </div>
          ) : (
            <div className="divide-y divide-border/50">
              {logs.map((log, i) => {
                const meta = ACTION_META[log.action] || { label: log.action, color: "text-primary bg-primary/10", Icon: Settings };
                const IconComp = meta.Icon;
                return (
                  <div key={log.id || i} className="flex items-start gap-4 px-6 py-4 hover:bg-secondary/20 transition-colors">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${meta.color}`}>
                      <IconComp className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-foreground">{log.admin_username || log.admin_user_id}</span>
                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${meta.color}`}>{meta.label}</span>
                        {log.target_type && <span className="text-xs text-muted-foreground">a {TARGET_LABELS[log.target_type] || log.target_type}</span>}
                      </div>
                      {log.detail && <p className="text-sm text-muted-foreground mt-0.5 truncate">{log.detail}</p>}
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0 mt-1">{log.created_at ? timeAgo(log.created_at) : "—"}</span>
                  </div>
                );
              })}
            </div>
          )}

          {totalPages > 1 && (
            <div className="p-4 border-t border-border flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Page {page} of {totalPages}</span>
              <div className="flex gap-2">
                <button disabled={page === 1} onClick={() => fetchLogs(page - 1)} className="px-3 py-1.5 rounded-lg border border-border bg-background disabled:opacity-50 hover:bg-secondary font-medium">Previous</button>
                <button disabled={page === totalPages} onClick={() => fetchLogs(page + 1)} className="px-3 py-1.5 rounded-lg border border-border bg-background disabled:opacity-50 hover:bg-secondary font-medium">Next</button>
              </div>
            </div>
          )}
        </article>
      </section>
    </div>
  );
}
