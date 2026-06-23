"use client";

import { useEffect, useState } from "react";
import { Bell, Plus, Send, Trash2, CheckCircle2, Clock, X } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { toast } from "sonner";

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000), h = Math.floor(m / 60), d = Math.floor(h / 24);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  if (h < 24) return `${h}h ago`;
  return `${d}d ago`;
}

export default function AdminNotificationsPage() {
  const { profile } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCompose, setShowCompose] = useState(false);
  const [composing, setComposing] = useState(false);
  const [form, setForm] = useState({ title: "", body: "", type: "announcement" });

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/notifications");
      const data = await res.json();
      setNotifications(data.notifications || []);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => {
    if (profile?.role === "admin") fetchNotifications();
  }, [profile]);

  const handleCreate = async () => {
    if (!form.title.trim() || !form.body.trim()) return toast.error("Title and message are required");
    setComposing(true);
    try {
      const res = await fetch("/api/admin/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      toast.success("Notification created!");
      setShowCompose(false);
      setForm({ title: "", body: "", type: "announcement" });
      fetchNotifications();
    } catch (err: any) {
      toast.error(err.message || "Failed to create");
    } finally {
      setComposing(false);
    }
  };

  const handleMarkSent = async (id: number, is_sent: boolean) => {
    try {
      const res = await fetch("/api/admin/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, is_sent }),
      });
      if (!res.ok) throw new Error();
      toast.success(is_sent ? "Marked as sent" : "Reverted to draft");
      fetchNotifications();
    } catch {
      toast.error("Failed to update");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this notification?")) return;
    try {
      const res = await fetch(`/api/admin/notifications?id=${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast.success("Deleted");
      fetchNotifications();
    } catch {
      toast.error("Failed to delete");
    }
  };

  const TYPE_META: Record<string, { label: string; color: string }> = {
    announcement: { label: "Announcement", color: "bg-primary/10 text-primary" },
    maintenance:  { label: "Maintenance",  color: "bg-amber-500/10 text-amber-500" },
    update:       { label: "Update",       color: "bg-emerald-500/10 text-emerald-500" },
    alert:        { label: "Alert",        color: "bg-rose-500/10 text-rose-500" },
  };

  return (
    <div className="bg-background min-h-dvh font-sans">
      {/* Compose modal */}
      {showCompose && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-background border border-border rounded-2xl w-full max-w-lg shadow-2xl">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <h2 className="font-bold text-lg text-foreground">Create Notification</h2>
              <button onClick={() => setShowCompose(false)} className="p-2 rounded-lg hover:bg-secondary"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1 block">Type</label>
                <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-secondary/30 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20">
                  <option value="announcement">Announcement</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="update">Update</option>
                  <option value="alert">Alert</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1 block">Title</label>
                <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Scheduled Maintenance Tonight"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-secondary/30 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" />
              </div>
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1 block">Message</label>
                <textarea value={form.body} onChange={e => setForm({ ...form, body: e.target.value })}
                  placeholder="Write your notification message here..." rows={4}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-secondary/30 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none" />
              </div>
            </div>
            <div className="p-6 border-t border-border flex gap-3 justify-end">
              <button onClick={() => setShowCompose(false)} className="px-4 py-2 rounded-xl border border-border text-sm font-semibold text-muted-foreground hover:bg-secondary">Cancel</button>
              <button onClick={handleCreate} disabled={composing} className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-bold disabled:opacity-50 flex items-center gap-2">
                <Plus className="w-4 h-4" /> {composing ? "Creating..." : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}

      <section className="space-y-6 px-4 sm:px-6 lg:px-8 py-6">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
              <Bell className="w-9 h-9 text-primary" /> Notifications
            </h1>
            <p className="text-muted-foreground mt-1">Create and manage platform-wide announcements</p>
          </div>
          <button onClick={() => setShowCompose(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20">
            <Plus className="w-4 h-4" /> New Notification
          </button>
        </header>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total", value: notifications.length },
            { label: "Sent", value: notifications.filter(n => n.is_sent).length },
            { label: "Pending", value: notifications.filter(n => !n.is_sent).length },
            { label: "This Week", value: notifications.filter(n => new Date(n.created_at) > new Date(Date.now() - 7 * 86400000)).length },
          ].map(s => (
            <div key={s.label} className="glass-card rounded-2xl p-4 border border-border text-center">
              <p className="text-2xl font-extrabold text-foreground">{s.value}</p>
              <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Notifications list */}
        <div className="space-y-3">
          {loading ? (
            [...Array(4)].map((_, i) => <div key={i} className="h-20 animate-pulse bg-secondary/30 rounded-2xl border border-border" />)
          ) : notifications.length === 0 ? (
            <div className="glass-card rounded-2xl border border-border p-12 text-center">
              <Bell className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">No notifications yet. Create your first one!</p>
            </div>
          ) : notifications.map(n => {
            const meta = TYPE_META[n.type] || TYPE_META.announcement;
            return (
              <div key={n.id} className={`glass-card rounded-2xl border p-5 flex items-start gap-4 ${n.is_sent ? "border-border" : "border-primary/30 bg-primary/5"}`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${meta.color}`}>
                  <Bell className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="font-bold text-foreground text-sm">{n.title}</h3>
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${meta.color}`}>{meta.label}</span>
                    {n.is_sent ? (
                      <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full font-bold flex items-center gap-1"><CheckCircle2 className="w-3 h-3" />Sent</span>
                    ) : (
                      <span className="text-[10px] bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded-full font-bold flex items-center gap-1"><Clock className="w-3 h-3" />Draft</span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{n.body}</p>
                  <p className="text-xs text-muted-foreground/50 mt-2">{n.created_at ? timeAgo(n.created_at) : ""}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => handleMarkSent(n.id, !n.is_sent)}
                    className={`p-2 rounded-lg transition-colors ${n.is_sent ? "hover:bg-amber-500/10 text-muted-foreground hover:text-amber-500" : "hover:bg-emerald-500/10 text-muted-foreground hover:text-emerald-500"}`}
                    title={n.is_sent ? "Revert to Draft" : "Mark as Sent"}>
                    {n.is_sent ? <Clock className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                  </button>
                  <button onClick={() => handleDelete(n.id)} className="p-2 rounded-lg hover:bg-rose-500/10 text-muted-foreground hover:text-rose-500 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
