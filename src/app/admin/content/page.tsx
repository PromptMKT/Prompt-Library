"use client";

import { useEffect, useState } from "react";
import { FileText, Search, Eye, EyeOff, Trash2, Star, Flag, Sparkles, Filter, RefreshCw, Edit3, X, Check } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { toast } from "sonner";

export default function AdminContentPage() {
  const { profile } = useAuth();
  const [prompts, setPrompts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [editingPrompt, setEditingPrompt] = useState<any>(null);
  const [editFields, setEditFields] = useState<any>({});
  const [saving, setSaving] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const fetchPrompts = async (p = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(p),
        limit: "20",
        ...(statusFilter !== "all" ? { status: statusFilter } : {}),
        ...(categoryFilter ? { category: categoryFilter } : {}),
        ...(searchTerm.trim() ? { search: searchTerm.trim() } : {}),
      });
      const res = await fetch(`/api/admin/content?${params}`);
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setPrompts(data.prompts || []);
      setCategories(data.categories || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
      setPage(data.page || 1);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile?.role === "admin") fetchPrompts(1);
  }, [profile, statusFilter, categoryFilter, searchTerm]);

  const handlePatch = async (id: string, updates: any, successMsg: string) => {
    try {
      const res = await fetch("/api/admin/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...updates }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      toast.success(successMsg);
      fetchPrompts(page);
    } catch (err: any) {
      toast.error(err.message || "Failed to update");
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Permanently delete "${title}"? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/admin/content?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Prompt deleted");
      fetchPrompts(page);
    } catch (err: any) {
      toast.error(err.message || "Failed to delete");
    }
  };

  const openEdit = (prompt: any) => {
    setEditingPrompt(prompt);
    setEditFields({ title: prompt.title, description: prompt.description, price: prompt.price });
  };

  const saveEdit = async () => {
    if (!editingPrompt) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editingPrompt.id, ...editFields }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      toast.success("Prompt updated");
      setEditingPrompt(null);
      fetchPrompts(page);
    } catch (err: any) {
      toast.error(err.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleBulkAction = async (action: string) => {
    if (selectedIds.size === 0) return toast.error("Select prompts first");
    const ids = Array.from(selectedIds);
    let updates: any = {};
    if (action === "publish") updates = { is_published: true };
    else if (action === "unpublish") updates = { is_published: false };
    else if (action === "feature") updates = { is_featured: true };
    else if (action === "unfeature") updates = { is_featured: false };

    const promises = ids.map(id => handlePatch(id, updates, ""));
    await Promise.all(promises);
    toast.success(`Bulk ${action} applied to ${ids.length} prompts`);
    setSelectedIds(new Set());
    fetchPrompts(page);
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const filteredPrompts = prompts; // search handled server-side

  const statusFilters = [
    { label: "All", value: "all" },
    { label: "Published", value: "published" },
    { label: "Draft", value: "draft" },
    { label: "Featured", value: "featured" },
    { label: "Flagged", value: "flagged" },
  ];

  return (
    <div className="bg-background min-h-dvh font-sans">
      {/* Edit Modal */}
      {editingPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-background border border-border rounded-2xl w-full max-w-lg shadow-2xl">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <h2 className="font-bold text-lg text-foreground">Edit Prompt</h2>
              <button onClick={() => setEditingPrompt(null)} className="p-2 rounded-lg hover:bg-secondary"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1 block">Title</label>
                <input value={editFields.title || ""} onChange={e => setEditFields({ ...editFields, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-secondary/30 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" />
              </div>
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1 block">Description</label>
                <textarea value={editFields.description || ""} onChange={e => setEditFields({ ...editFields, description: e.target.value })}
                  rows={4} className="w-full px-3 py-2 rounded-xl border border-border bg-secondary/30 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none" />
              </div>
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1 block">Price (Coins ◈)</label>
                <input type="number" value={editFields.price ?? ""} onChange={e => setEditFields({ ...editFields, price: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-secondary/30 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" />
              </div>
            </div>
            <div className="p-6 border-t border-border flex gap-3 justify-end">
              <button onClick={() => setEditingPrompt(null)} className="px-4 py-2 rounded-xl border border-border text-sm font-semibold text-muted-foreground hover:bg-secondary">Cancel</button>
              <button onClick={saveEdit} disabled={saving} className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-bold disabled:opacity-50">
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      <section className="space-y-6 px-4 sm:px-6 lg:px-8 py-6">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
              <FileText className="w-9 h-9 text-primary" /> Content Management
            </h1>
            <p className="text-muted-foreground mt-1">Edit, moderate, and manage all prompts on the platform</p>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground bg-secondary/30 px-4 py-2 rounded-xl border border-border">
            <span className="font-bold text-foreground">{total}</span> total prompts
          </div>
        </header>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input type="text" placeholder="Search by title or creator..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
              className="w-full h-10 pl-9 pr-4 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" />
          </div>
          <div className="flex items-center gap-1.5 bg-secondary/30 rounded-xl p-1 border border-border">
            {statusFilters.map(f => (
              <button key={f.value} onClick={() => { setStatusFilter(f.value); setPage(1); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${statusFilter === f.value ? "bg-primary text-white shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
                {f.label}
              </button>
            ))}
          </div>
          <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}
            className="h-10 px-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 text-muted-foreground">
            <option value="">All Categories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          {selectedIds.size > 0 && (
            <div className="flex items-center gap-2 ml-auto">
              <span className="text-xs text-muted-foreground">{selectedIds.size} selected</span>
              <button onClick={() => handleBulkAction("publish")} className="px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 text-xs font-bold hover:bg-emerald-500/20">Publish All</button>
              <button onClick={() => handleBulkAction("unpublish")} className="px-3 py-1.5 rounded-lg bg-amber-500/10 text-amber-600 text-xs font-bold hover:bg-amber-500/20">Unpublish All</button>
              <button onClick={() => handleBulkAction("feature")} className="px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-bold hover:bg-primary/20">Feature</button>
            </div>
          )}
        </div>

        {/* Table */}
        <article className="glass-card rounded-2xl overflow-hidden border border-border">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/20">
                  <th className="py-3 px-4 text-left w-8">
                    <input type="checkbox" className="rounded" onChange={e => setSelectedIds(e.target.checked ? new Set(filteredPrompts.map(p => p.id)) : new Set())} />
                  </th>
                  <th className="py-3 px-4 text-left font-black uppercase tracking-widest text-[10px] text-muted-foreground">Prompt</th>
                  <th className="py-3 px-4 text-left font-black uppercase tracking-widest text-[10px] text-muted-foreground">Creator</th>
                  <th className="py-3 px-4 text-left font-black uppercase tracking-widest text-[10px] text-muted-foreground">Status</th>
                  <th className="py-3 px-4 text-right font-black uppercase tracking-widest text-[10px] text-muted-foreground">Price</th>
                  <th className="py-3 px-4 text-right font-black uppercase tracking-widest text-[10px] text-muted-foreground">Sales</th>
                  <th className="py-3 px-4 text-right font-black uppercase tracking-widest text-[10px] text-muted-foreground">Views</th>
                  <th className="py-3 px-4 text-right font-black uppercase tracking-widest text-[10px] text-muted-foreground">Rating</th>
                  <th className="py-3 px-4 text-right font-black uppercase tracking-widest text-[10px] text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {loading ? (
                  <tr><td colSpan={9} className="py-16 text-center"><div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-primary border-r-transparent" /></td></tr>
                ) : filteredPrompts.length === 0 ? (
                  <tr><td colSpan={9} className="py-12 text-center text-muted-foreground text-sm">No prompts found</td></tr>
                ) : filteredPrompts.map(prompt => (
                  <tr key={prompt.id} className={`hover:bg-secondary/30 transition-colors ${prompt.is_flagged ? "bg-rose-500/5" : ""}`}>
                    <td className="py-3 px-4">
                      <input type="checkbox" className="rounded" checked={selectedIds.has(prompt.id)} onChange={() => toggleSelect(prompt.id)} />
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        {prompt.cover_image_url ? (
                          <img src={prompt.cover_image_url} alt="" className="w-9 h-9 rounded-lg object-cover border border-border shrink-0" />
                        ) : (
                          <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4 text-primary" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-semibold text-foreground truncate max-w-[180px]">{prompt.title}</p>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            {prompt.is_featured && <span className="text-[10px] bg-amber-500/10 text-amber-500 px-1.5 py-0.5 rounded font-bold">Featured</span>}
                            {prompt.is_flagged && <span className="text-[10px] bg-rose-500/10 text-rose-500 px-1.5 py-0.5 rounded font-bold">Flagged</span>}
                            {prompt.is_free && <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-1.5 py-0.5 rounded font-bold">Free</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-muted-foreground">{prompt.users?.username || "Unknown"}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${prompt.is_published ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"}`}>
                        {prompt.is_published ? "Live" : "Draft"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-primary">
                      {prompt.is_free ? "Free" : `₹${prompt.price || 0}`}
                    </td>
                    <td className="py-3 px-4 text-right text-muted-foreground">{prompt.purchases_count || 0}</td>
                    <td className="py-3 px-4 text-right text-muted-foreground">{(prompt.view_count || 0).toLocaleString()}</td>
                    <td className="py-3 px-4 text-right">
                      <span className="flex items-center justify-end gap-1 text-sm">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {prompt.average_rating?.toFixed(1) || "—"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button onClick={() => openEdit(prompt)} className="p-1.5 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors" title="Edit"><Edit3 className="w-3.5 h-3.5" /></button>
                        <button onClick={() => handlePatch(prompt.id, { is_published: !prompt.is_published }, prompt.is_published ? "Unpublished" : "Published")}
                          className="p-1.5 rounded-lg transition-colors text-muted-foreground hover:text-amber-500 hover:bg-amber-500/10" title={prompt.is_published ? "Unpublish" : "Publish"}>
                          {prompt.is_published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                        <button onClick={() => handlePatch(prompt.id, { is_featured: !prompt.is_featured }, prompt.is_featured ? "Unfeatured" : "Featured!")}
                          className={`p-1.5 rounded-lg transition-colors ${prompt.is_featured ? "text-amber-400 bg-amber-500/10" : "text-muted-foreground hover:text-amber-400 hover:bg-amber-500/10"}`} title="Toggle Feature">
                          <Sparkles className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handlePatch(prompt.id, { is_flagged: !prompt.is_flagged }, prompt.is_flagged ? "Unflagged" : "Flagged")}
                          className={`p-1.5 rounded-lg transition-colors ${prompt.is_flagged ? "text-rose-500 bg-rose-500/10" : "text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10"}`} title="Toggle Flag">
                          <Flag className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDelete(prompt.id, prompt.title)} className="p-1.5 rounded-lg hover:bg-rose-500/10 text-muted-foreground hover:text-rose-500 transition-colors" title="Delete">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="p-4 border-t border-border flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Page {page} of {totalPages} ({total} total)</span>
              <div className="flex gap-2">
                <button disabled={page === 1} onClick={() => fetchPrompts(page - 1)} className="px-3 py-1.5 rounded-lg border border-border bg-background disabled:opacity-50 hover:bg-secondary font-medium">Previous</button>
                <button disabled={page === totalPages} onClick={() => fetchPrompts(page + 1)} className="px-3 py-1.5 rounded-lg border border-border bg-background disabled:opacity-50 hover:bg-secondary font-medium">Next</button>
              </div>
            </div>
          )}
        </article>
      </section>
    </div>
  );
}
