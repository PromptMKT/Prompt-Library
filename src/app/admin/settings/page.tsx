"use client";

import { useEffect, useState } from "react";
import { Settings, Plus, Trash2, Edit3, X, Check } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { toast } from "sonner";

export default function AdminSettingsPage() {
  const { profile } = useAuth();
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [newCategory, setNewCategory] = useState({ name: "", color: "#8b5cf6", description: "" });
  const [showAddCategory, setShowAddCategory] = useState(false);


  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/settings");
      if (!res.ok) throw new Error();
      const data = await res.json();
      setCategories(data.categories || []);
    } catch {
      toast.error("Failed to load settings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile?.role === "admin") fetchData();
  }, [profile]);

  const handleCategoryAction = async (action: string, data: any) => {
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ _action: action, ...data }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      toast.success("Category updated!");
      setEditingCategory(null);
      setShowAddCategory(false);
      setNewCategory({ name: "", color: "#8b5cf6", description: "" });
      fetchData();
    } catch (err: any) {
      toast.error(err.message || "Failed");
    }
  };

  return (
    <div className="bg-background min-h-dvh font-sans">
      <section className="space-y-8 px-4 sm:px-6 lg:px-8 py-6 max-w-5xl">
        <header>
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
            <Settings className="w-9 h-9 text-primary" /> App Settings
          </h1>
          <p className="text-muted-foreground mt-1">Platform configuration and category management</p>
        </header>

        {/* Category Management */}
        <div className="glass-card rounded-2xl border border-border overflow-hidden">
          <div className="px-6 py-4 border-b border-border bg-secondary/10 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-foreground">Category Management</h2>
              <p className="text-xs text-muted-foreground mt-0.5">{categories.length} categories configured</p>
            </div>
            <button
              onClick={() => setShowAddCategory(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Add Category
            </button>
          </div>

          {showAddCategory && (
            <div className="px-6 py-4 border-b border-border bg-primary/5">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">New Category</p>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  value={newCategory.name}
                  onChange={e => setNewCategory({ ...newCategory, name: e.target.value })}
                  placeholder="Category name (e.g. Marketing)"
                  className="flex-1 min-w-[160px] px-3 py-2 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <input
                  value={newCategory.description}
                  onChange={e => setNewCategory({ ...newCategory, description: e.target.value })}
                  placeholder="Description (optional)"
                  className="flex-1 min-w-[160px] px-3 py-2 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold text-muted-foreground">Color</label>
                  <input
                    type="color"
                    value={newCategory.color}
                    onChange={e => setNewCategory({ ...newCategory, color: e.target.value })}
                    className="w-8 h-8 rounded-lg border border-border cursor-pointer bg-background"
                  />
                </div>
                <button
                  onClick={() => handleCategoryAction("create_category", newCategory)}
                  className="px-3 py-2 rounded-xl bg-primary text-white text-sm font-bold"
                >
                  <Check className="w-4 h-4" />
                </button>
                <button
                  onClick={() => { setShowAddCategory(false); setNewCategory({ name: "", color: "#8b5cf6", description: "" }); }}
                  className="px-3 py-2 rounded-xl border border-border text-sm font-bold text-muted-foreground hover:bg-secondary"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {loading ? (
            <div className="p-6 space-y-3">
              {[...Array(4)].map((_, i) => <div key={i} className="h-10 animate-pulse bg-secondary/30 rounded-xl" />)}
            </div>
          ) : (
            <div className="divide-y divide-border/50">
              {categories.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No categories found</p>
              ) : categories.map(cat => (
                <div key={cat.id} className="px-6 py-3 flex items-center gap-4">
                  {editingCategory?.id === cat.id ? (
                    <>
                      <input
                        value={editingCategory.name}
                        onChange={e => setEditingCategory({ ...editingCategory, name: e.target.value })}
                        className="flex-1 px-3 py-1.5 rounded-xl border border-border bg-secondary/30 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                      <input
                        value={editingCategory.description || ""}
                        onChange={e => setEditingCategory({ ...editingCategory, description: e.target.value })}
                        placeholder="Description"
                        className="flex-1 px-3 py-1.5 rounded-xl border border-border bg-secondary/30 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                      <input
                        type="color"
                        value={editingCategory.color || "#8b5cf6"}
                        onChange={e => setEditingCategory({ ...editingCategory, color: e.target.value })}
                        className="w-8 h-8 rounded-lg border border-border cursor-pointer"
                      />
                      <button
                        onClick={() => handleCategoryAction("update_category", editingCategory)}
                        className="p-2 rounded-lg bg-primary text-white"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setEditingCategory(null)}
                        className="p-2 rounded-lg border border-border text-muted-foreground hover:bg-secondary"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="w-4 h-4 rounded-full shrink-0" style={{ background: cat.color || "#8b5cf6" }} />
                      <span className="font-semibold text-foreground text-sm flex-1">{cat.name}</span>
                      <span className="text-xs text-muted-foreground flex-1">{cat.description || "—"}</span>
                      <span className="text-xs text-muted-foreground/40 font-mono text-[10px]">{cat.id}</span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setEditingCategory(cat)}
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => { if (confirm(`Delete category "${cat.name}"?`)) handleCategoryAction("delete_category", { id: cat.id }); }}
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Support Contact Info */}
        <div className="glass-card rounded-2xl border border-border overflow-hidden">
          <div className="px-6 py-4 border-b border-border bg-secondary/10">
            <h2 className="font-bold text-foreground">Support Information</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Contact details shown to users</p>
          </div>
          <div className="px-6 py-5 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-foreground">Support Email</p>
              <p className="text-xs text-muted-foreground mt-0.5">Users will reach out to this address for help</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="email"
                id="support-email-input"
                defaultValue="support@promptmkt.com"
                className="w-56 px-3 py-2 rounded-xl border border-border bg-secondary/30 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                onBlur={async (e) => {
                  try {
                    const res = await fetch("/api/admin/settings", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ key: "support_email", value: e.target.value }),
                    });
                    if (!res.ok) throw new Error();
                    toast.success("Support email saved!");
                  } catch {
                    toast.error("Failed to save — run the SQL setup first");
                  }
                }}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
