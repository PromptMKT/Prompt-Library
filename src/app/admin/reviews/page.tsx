"use client";

import { useEffect, useState } from "react";
import { Star, Trash2, EyeOff, Eye, Flag, ExternalLink } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { toast } from "sonner";
import Link from "next/link";

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000), h = Math.floor(m / 60), d = Math.floor(h / 24);
  if (m < 60) return `${m}m ago`;
  if (h < 24) return `${h}h ago`;
  return `${d}d ago`;
}

export default function AdminReviewsPage() {
  const { profile } = useAuth();
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchReviews = async (p = 1) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/reviews?page=${p}&limit=25&filter=${filter}`);
      if (!res.ok) throw new Error((await res.json()).error || "Failed to fetch");
      const data = await res.json();
      setReviews(data.reviews || []);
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
    if (profile?.role === "admin") fetchReviews(1);
  }, [profile, filter]);

  // Optimistic PATCH
  const handlePatch = async (id: string, updates: any, successMsg: string) => {
    // Optimistic update
    setReviews(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r));
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...updates }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(successMsg);
    } catch (err: any) {
      // Revert on failure
      fetchReviews(page);
      toast.error(err.message || "Failed to update");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Permanently delete this review? This cannot be undone.")) return;
    setReviews(prev => prev.filter(r => r.id !== id));
    try {
      const res = await fetch(`/api/admin/reviews?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Review deleted");
    } catch (err: any) {
      fetchReviews(page);
      toast.error(err.message || "Failed to delete");
    }
  };

  const filterOptions = [
    { label: "All Reviews", value: "all" },
    { label: "Flagged", value: "flagged" },
    { label: "Hidden", value: "hidden" },
    { label: "Low Rating (≤2★)", value: "low_rating" },
    { label: "High Rating (≥4★)", value: "high_rating" },
  ];

  const renderStars = (rating: number) => (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <Star key={s} className={`w-3 h-3 ${s <= rating ? "fill-amber-400 text-amber-400" : "text-border"}`} />
      ))}
    </div>
  );

  return (
    <div className="bg-background min-h-dvh font-sans">
      <section className="space-y-6 px-4 sm:px-6 lg:px-8 py-6">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
              <Star className="w-9 h-9 text-primary" /> Reviews
            </h1>
            <p className="text-muted-foreground mt-1">Moderate all prompt reviews on the platform</p>
          </div>
          <div className="flex items-center gap-2 text-sm bg-secondary/30 px-4 py-2 rounded-xl border border-border">
            <span className="font-bold text-foreground">{total}</span>
            <span className="text-muted-foreground">total reviews</span>
          </div>
        </header>

        {/* Filter tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-secondary/30 rounded-xl p-1 border border-border w-fit">
          {filterOptions.map(f => (
            <button key={f.value} onClick={() => { setFilter(f.value); setPage(1); }}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${filter === f.value ? "bg-primary text-white shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
              {f.label}
            </button>
          ))}
        </div>

        <article className="glass-card rounded-2xl overflow-hidden border border-border">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/20">
                  <th className="py-3 px-4 text-left font-black uppercase tracking-widest text-[10px] text-muted-foreground">Reviewer</th>
                  <th className="py-3 px-4 text-left font-black uppercase tracking-widest text-[10px] text-muted-foreground">Prompt</th>
                  <th className="py-3 px-4 text-left font-black uppercase tracking-widest text-[10px] text-muted-foreground">Rating</th>
                  <th className="py-3 px-4 text-left font-black uppercase tracking-widest text-[10px] text-muted-foreground">Review</th>
                  <th className="py-3 px-4 text-left font-black uppercase tracking-widest text-[10px] text-muted-foreground">Status</th>
                  <th className="py-3 px-4 text-left font-black uppercase tracking-widest text-[10px] text-muted-foreground">Date</th>
                  <th className="py-3 px-4 text-right font-black uppercase tracking-widest text-[10px] text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {loading ? (
                  <tr><td colSpan={7} className="py-16 text-center">
                    <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-primary border-r-transparent" />
                  </td></tr>
                ) : reviews.length === 0 ? (
                  <tr><td colSpan={7} className="py-14 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <Star className="w-8 h-8 text-muted-foreground/30" />
                      <p className="text-muted-foreground text-sm">No reviews found</p>
                      {filter !== "all" && <p className="text-xs text-muted-foreground/60">Try switching to "All Reviews"</p>}
                    </div>
                  </td></tr>
                ) : reviews.map(review => (
                  <tr key={review.id}
                    className={`hover:bg-secondary/30 transition-colors ${review.flagged ? "bg-rose-500/5" : review.is_visible === false ? "opacity-60" : ""}`}>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs uppercase shrink-0">
                          {review.users?.username?.[0] || "?"}
                        </div>
                        <span className="font-semibold text-foreground text-sm">{review.users?.username || "Unknown"}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 max-w-[160px]">
                      {review.prompts?.id ? (
                        <Link href={`/prompt/${review.prompts.id}`} target="_blank"
                          className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 truncate group">
                          <span className="truncate">{review.prompts.title || "Unknown Prompt"}</span>
                          <ExternalLink className="w-2.5 h-2.5 shrink-0 opacity-0 group-hover:opacity-100" />
                        </Link>
                      ) : (
                        <span className="text-xs text-muted-foreground">Unknown</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-col gap-0.5">
                        {renderStars(review.rating)}
                        <span className="text-[10px] text-muted-foreground font-bold">{review.rating}/5</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 max-w-[220px]">
                      {review.title && (
                        <p className="font-semibold text-foreground text-xs truncate">{review.title}</p>
                      )}
                      {review.body ? (
                        <p className="text-xs text-muted-foreground truncate mt-0.5">{review.body}</p>
                      ) : (
                        <p className="text-xs text-muted-foreground/40 italic">No comment</p>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-col gap-1">
                        {review.flagged && (
                          <span className="text-[10px] bg-rose-500/10 text-rose-500 px-2 py-0.5 rounded font-bold w-fit">Flagged</span>
                        )}
                        {review.is_visible === false && (
                          <span className="text-[10px] bg-secondary text-muted-foreground px-2 py-0.5 rounded font-bold w-fit">Hidden</span>
                        )}
                        {review.is_visible !== false && !review.flagged && (
                          <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded font-bold w-fit">Visible</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-muted-foreground whitespace-nowrap">
                      {review.created_at ? timeAgo(review.created_at) : "—"}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {/* Toggle visibility */}
                        <button
                          onClick={() => handlePatch(review.id, { is_visible: review.is_visible === false ? true : false },
                            review.is_visible === false ? "Review made visible" : "Review hidden")}
                          className="p-1.5 rounded-lg transition-colors text-muted-foreground hover:text-amber-500 hover:bg-amber-500/10"
                          title={review.is_visible === false ? "Make Visible" : "Hide Review"}
                        >
                          {review.is_visible === false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        </button>
                        {/* Toggle flag */}
                        <button
                          onClick={() => handlePatch(review.id, { flagged: !review.flagged },
                            review.flagged ? "Flag removed" : "Review flagged")}
                          className={`p-1.5 rounded-lg transition-colors ${review.flagged ? "text-rose-500 bg-rose-500/10" : "text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10"}`}
                          title={review.flagged ? "Remove Flag" : "Flag Review"}
                        >
                          <Flag className="w-3.5 h-3.5" />
                        </button>
                        {/* Delete */}
                        <button
                          onClick={() => handleDelete(review.id)}
                          className="p-1.5 rounded-lg hover:bg-rose-500/10 text-muted-foreground hover:text-rose-500 transition-colors"
                          title="Delete Review"
                        >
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
              <span className="text-muted-foreground">Page {page} of {totalPages} · {total} total</span>
              <div className="flex gap-2">
                <button disabled={page === 1} onClick={() => fetchReviews(page - 1)}
                  className="px-3 py-1.5 rounded-lg border border-border bg-background disabled:opacity-50 hover:bg-secondary font-medium text-xs">
                  Previous
                </button>
                <button disabled={page === totalPages} onClick={() => fetchReviews(page + 1)}
                  className="px-3 py-1.5 rounded-lg border border-border bg-background disabled:opacity-50 hover:bg-secondary font-medium text-xs">
                  Next
                </button>
              </div>
            </div>
          )}
        </article>
      </section>
    </div>
  );
}
