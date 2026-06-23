"use client";

import { useEffect, useState } from "react";
import { FileText, Search, Eye, EyeOff, Trash2, Star, CheckCircle2, XCircle } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { toast } from "sonner";
import Link from "next/link";

export default function AdminPromptsPage() {
  const { profile } = useAuth();
  const [prompts, setPrompts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  const fetchPrompts = async (p = 1) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/prompts?page=${p}&limit=20`);
      if (!res.ok) throw new Error("Failed to fetch prompts");
      const data = await res.json();
      setPrompts(data.prompts);
      setTotalPages(data.totalPages);
      setPage(data.page);
    } catch (err: any) {
      toast.error(err.message || "Failed to load prompts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile?.role === "admin") {
      fetchPrompts();
    }
  }, [profile]);

  const handleStatusChange = async (promptId: string, currentStatus: boolean) => {
    const newStatus = !currentStatus;
    if (!confirm(`Are you sure you want to ${newStatus ? 'publish' : 'unpublish'} this prompt?`)) return;

    try {
      const res = await fetch(`/api/admin/prompts`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: promptId, is_published: newStatus }),
      });
      if (!res.ok) throw new Error("Failed to update prompt status");
      
      toast.success(`Prompt has been ${newStatus ? 'published' : 'unpublished'}`);
      fetchPrompts(page);
    } catch (err: any) {
      toast.error(err.message || "Error updating status");
    }
  };

  const handleDeletePrompt = async (promptId: string, title: string) => {
    if (!confirm(`CRITICAL WARNING: Are you sure you want to permanently delete the prompt "${title}"? This action cannot be undone.`)) return;

    try {
      const res = await fetch(`/api/admin/prompts?id=${promptId}`, {
        method: "DELETE",
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete prompt");
      
      toast.success(`Prompt deleted successfully`);
      fetchPrompts(page);
    } catch (err: any) {
      toast.error(err.message || "Error deleting prompt");
    }
  };

  const filteredPrompts = prompts.filter(p => 
    p.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.users?.username?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-background min-h-dvh w-full font-sans text-slate-900 dark:text-foreground">
      <div className="w-full">
        <section className="space-y-6 px-4 sm:px-6 lg:px-8 py-6">
          <header className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-foreground flex items-center gap-3">
                <FileText className="w-10 h-10 text-primary" /> Prompts
              </h1>
              <p className="text-muted-foreground mt-1">Manage and moderate platform content</p>
            </div>
          </header>

          <article className="glass-card rounded-2xl overflow-hidden">
            <div className="p-5 flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-border">
              <div className="relative w-full sm:max-w-xs">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input 
                  type="text" 
                  placeholder="Search prompts or creators..." 
                  className="w-full h-10 pl-9 pr-4 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-muted-foreground bg-secondary/20">
                    <th className="text-left py-4 px-5 font-black uppercase tracking-widest text-[10px]">Title</th>
                    <th className="text-left py-4 px-5 font-black uppercase tracking-widest text-[10px]">Creator</th>
                    <th className="text-left py-4 px-5 font-black uppercase tracking-widest text-[10px]">Status</th>
                    <th className="text-right py-4 px-5 font-black uppercase tracking-widest text-[10px]">Price</th>
                    <th className="text-right py-4 px-5 font-black uppercase tracking-widest text-[10px]">Sales</th>
                    <th className="text-right py-4 px-5 font-black uppercase tracking-widest text-[10px]">Rating</th>
                    <th className="text-right py-4 px-5 font-black uppercase tracking-widest text-[10px]">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center">
                        <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-primary border-r-transparent"></div>
                      </td>
                    </tr>
                  ) : filteredPrompts.length > 0 ? (
                    filteredPrompts.map((prompt) => (
                      <tr key={prompt.id} className="hover:bg-secondary/40 transition-colors">
                        <td className="py-3 px-5">
                          <Link href={`/prompt/${prompt.id}`} className="font-semibold text-foreground hover:text-primary transition-colors">
                            {prompt.title || "Untitled Prompt"}
                          </Link>
                        </td>
                        <td className="py-3 px-5">
                          <Link href={`/u/${prompt.users?.username}`} className="text-muted-foreground hover:text-foreground transition-colors">
                            @{prompt.users?.username || "Unknown"}
                          </Link>
                        </td>
                        <td className="py-3 px-5">
                          <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                            prompt.is_published 
                              ? 'bg-emerald-500/10 text-emerald-500' 
                              : 'bg-amber-500/10 text-amber-500'
                          }`}>
                            {prompt.is_published ? "Live" : "Draft"}
                          </span>
                        </td>
                        <td className="py-3 px-5 text-right font-semibold text-primary">◈{prompt.price || 0}</td>
                        <td className="py-3 px-5 text-right text-muted-foreground">{prompt.purchases_count || 0}</td>
                        <td className="py-3 px-5 text-right text-foreground">
                          <span className="flex items-center justify-end gap-1">
                            <Star className="w-3.5 h-3.5 fill-primary text-primary" /> 
                            {prompt.average_rating ? prompt.average_rating.toFixed(1) : "0.0"}
                          </span>
                        </td>
                        <td className="py-3 px-5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button 
                              onClick={() => handleStatusChange(prompt.id, prompt.is_published)}
                              className={`p-2 rounded-lg transition-colors ${
                                prompt.is_published 
                                  ? "hover:bg-amber-500/10 text-muted-foreground hover:text-amber-500" 
                                  : "hover:bg-emerald-500/10 text-muted-foreground hover:text-emerald-500"
                              }`}
                              title={prompt.is_published ? "Unpublish Prompt" : "Publish Prompt"}
                            >
                              {prompt.is_published ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                            <button 
                              onClick={() => handleDeletePrompt(prompt.id, prompt.title)}
                              className="p-2 rounded-lg hover:bg-rose-500/10 text-muted-foreground hover:text-rose-500 transition-colors"
                              title="Delete Prompt"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-muted-foreground text-sm">
                        No prompts found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            
            {/* Pagination controls */}
            {totalPages > 1 && (
              <div className="p-4 border-t border-border flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Page {page} of {totalPages}</span>
                <div className="flex gap-2">
                  <button 
                    disabled={page === 1}
                    onClick={() => fetchPrompts(page - 1)}
                    className="px-3 py-1.5 rounded-lg border border-border bg-background disabled:opacity-50 hover:bg-secondary transition-colors font-medium"
                  >
                    Previous
                  </button>
                  <button 
                    disabled={page === totalPages}
                    onClick={() => fetchPrompts(page + 1)}
                    className="px-3 py-1.5 rounded-lg border border-border bg-background disabled:opacity-50 hover:bg-secondary transition-colors font-medium"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </article>
        </section>
      </div>
    </div>
  );
}
