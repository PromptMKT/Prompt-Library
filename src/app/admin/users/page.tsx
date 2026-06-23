"use client";

import { useEffect, useState } from "react";
import { Users, Search, ShieldAlert, ShieldCheck, CheckCircle2, XCircle, Trash2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { toast } from "sonner";

export default function AdminUsersPage() {
  const { profile } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  const fetchUsers = async (p = 1) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users?page=${p}&limit=20`);
      if (!res.ok) throw new Error("Failed to fetch users");
      const data = await res.json();
      setUsers(data.users);
      setTotalPages(data.totalPages);
      setPage(data.page);
    } catch (err: any) {
      toast.error(err.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile?.role === "admin") {
      fetchUsers();
    }
  }, [profile]);



  const handleStatusChange = async (userId: string, currentStatus: boolean) => {
    const newStatus = !currentStatus;
    if (!confirm(`Are you sure you want to ${newStatus ? 'activate' : 'deactivate'} this user?`)) return;

    try {
      const res = await fetch(`/api/admin/users`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: userId, is_active: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update user status");
      
      // Optimistically update UI
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, is_active: newStatus } : u));
      toast.success(`User has been ${newStatus ? 'activated' : 'deactivated'}`);
    } catch (err: any) {
      toast.error(err.message || "Error updating status");
    }
  };

  const handleDeleteUser = async (userId: string, username: string) => {
    if (!confirm(`CRITICAL WARNING: Are you sure you want to permanently delete user @${username}? This action cannot be undone.`)) return;

    try {
      const res = await fetch(`/api/admin/users?id=${userId}`, {
        method: "DELETE",
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete user");
      
      // Optimistically remove from UI immediately
      setUsers(prev => prev.filter(u => u.id !== userId));
      toast.success(`User @${username} deleted successfully`);
      // Refetch to sync with server
      fetchUsers(page);
    } catch (err: any) {
      toast.error(err.message || "Error deleting user");
    }
  };

  const filteredUsers = users.filter(u => 
    u.username?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-background min-h-dvh w-full font-sans text-slate-900 dark:text-foreground">
      <div className="w-full">
        <section className="space-y-6 px-4 sm:px-6 lg:px-8 py-6">
          <header className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-foreground flex items-center gap-3">
                <Users className="w-10 h-10 text-primary" /> Users
              </h1>
              <p className="text-muted-foreground mt-1">Manage user accounts and roles</p>
            </div>
          </header>

          <article className="glass-card rounded-2xl overflow-hidden">
            <div className="p-5 flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-border">
              <div className="relative w-full sm:max-w-xs">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input 
                  type="text" 
                  placeholder="Search users..." 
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
                    <th className="text-left py-4 px-5 font-black uppercase tracking-widest text-[10px]">User</th>
                    <th className="text-left py-4 px-5 font-black uppercase tracking-widest text-[10px]">Email</th>
                    <th className="text-left py-4 px-5 font-black uppercase tracking-widest text-[10px]">Role</th>
                    <th className="text-left py-4 px-5 font-black uppercase tracking-widest text-[10px]">Status</th>
                    <th className="text-right py-4 px-5 font-black uppercase tracking-widest text-[10px]">Coins</th>
                    <th className="text-right py-4 px-5 font-black uppercase tracking-widest text-[10px]">Sales</th>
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
                  ) : filteredUsers.length > 0 ? (
                    filteredUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-secondary/40 transition-colors">
                        <td className="py-3 px-5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs uppercase">
                              {user.username?.substring(0, 2) || "??"}
                            </div>
                            <span className="font-semibold text-foreground">{user.username || "Unknown"}</span>
                          </div>
                        </td>
                        <td className="py-3 px-5 text-muted-foreground">{user.email}</td>
                        <td className="py-3 px-5">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                            user.role === 'admin' ? 'bg-rose-500/10 text-rose-500' : 
                            user.role === 'seller' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-secondary text-muted-foreground'
                          }`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="py-3 px-5">
                          <span className="flex items-center gap-1.5 text-xs font-medium">
                            {user.is_active !== false ? (
                              <><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Active</>
                            ) : (
                              <><XCircle className="w-4 h-4 text-rose-500" /> Inactive</>
                            )}
                          </span>
                        </td>
                        <td className="py-3 px-5 text-right font-semibold text-primary">◈{user.total_coins || 0}</td>
                        <td className="py-3 px-5 text-right text-muted-foreground">{user.total_sales || 0}</td>
                        <td className="py-3 px-5 text-right">
                          <div className="flex items-center justify-end gap-2">

                            <button 
                              onClick={() => handleStatusChange(user.id, user.is_active !== false)}
                              className={`p-2 rounded-lg transition-colors ${
                                user.is_active !== false 
                                  ? "hover:bg-rose-500/10 text-muted-foreground hover:text-rose-500" 
                                  : "hover:bg-emerald-500/10 text-rose-500 hover:text-emerald-500"
                              }`}
                              title={user.is_active !== false ? "Deactivate User" : "Activate User"}
                            >
                              {user.is_active !== false ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                            </button>
                            <button 
                              onClick={() => handleDeleteUser(user.id, user.username)}
                              className="p-2 rounded-lg hover:bg-rose-500/10 text-muted-foreground hover:text-rose-500 transition-colors"
                              title="Delete User"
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
                        No users found.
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
                    onClick={() => fetchUsers(page - 1)}
                    className="px-3 py-1.5 rounded-lg border border-border bg-background disabled:opacity-50 hover:bg-secondary transition-colors font-medium"
                  >
                    Previous
                  </button>
                  <button 
                    disabled={page === totalPages}
                    onClick={() => fetchUsers(page + 1)}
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
