"use client";

import { useEffect, useState } from "react";
import { User, Mail, ShieldCheck, Save, Image as ImageIcon } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

export default function AdminProfilePage() {
  const { profile, user, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    display_name: "",
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        username: profile.username || "",
        display_name: profile.display_name || "",
      });
    }
  }, [profile]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);

    try {
      const { error } = await supabase
        .from('users')
        .update({
          username: formData.username,
          display_name: formData.display_name,
        })
        .eq('auth_user_id', user.id);

      if (error) throw error;
      
      toast.success("Profile updated successfully");
      await refreshProfile();
    } catch (err: any) {
      toast.error(err.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const initials = formData.display_name 
    ? formData.display_name.substring(0, 2).toUpperCase()
    : formData.username?.substring(0, 2).toUpperCase() || "AD";

  return (
    <div className="bg-background min-h-dvh w-full font-sans text-slate-900 dark:text-foreground">
      <div className="w-full">
        <section className="space-y-6 px-4 sm:px-6 lg:px-8 py-6 max-w-4xl">
          <header className="flex flex-col gap-2">
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-foreground flex items-center gap-3">
              <User className="w-10 h-10 text-primary" /> Admin Profile
            </h1>
            <p className="text-muted-foreground">Manage your personal admin account settings</p>
          </header>

          <div className="grid md:grid-cols-[280px_1fr] gap-6">
            {/* Avatar Section */}
            <article className="glass-card rounded-2xl p-6 flex flex-col items-center text-center gap-4 h-fit">
              <div className="relative group cursor-pointer">
                <div className="w-32 h-32 rounded-full bg-primary/10 flex items-center justify-center text-primary font-black text-4xl uppercase border-4 border-background shadow-xl">
                  {initials}
                </div>
                <div className="absolute inset-0 bg-black/60 text-white rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <ImageIcon className="w-6 h-6 mb-1" />
                  <span className="text-xs font-bold">Change</span>
                </div>
              </div>
              <div>
                <p className="font-bold text-lg text-foreground">{formData.display_name || formData.username}</p>
                <div className="flex items-center justify-center gap-1.5 mt-1 text-emerald-500 font-bold text-xs uppercase tracking-widest bg-emerald-500/10 w-fit mx-auto px-3 py-1 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5" /> Administrator
                </div>
              </div>
            </article>

            {/* Form Section */}
            <article className="glass-card rounded-2xl overflow-hidden">
              <form onSubmit={handleSubmit} className="flex flex-col h-full">
                <div className="p-6 space-y-5 flex-1">
                  <div>
                    <label className="block text-sm font-bold text-foreground mb-1.5">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input 
                        type="email" 
                        disabled
                        value={user?.email || ""}
                        className="w-full h-11 pl-10 pr-4 rounded-xl border border-border bg-secondary/50 text-muted-foreground text-sm cursor-not-allowed"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1.5 ml-1">Email cannot be changed directly.</p>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-bold text-foreground mb-1.5">Username</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-bold text-sm">@</span>
                        <input 
                          type="text" 
                          name="username"
                          value={formData.username}
                          onChange={handleChange}
                          className="w-full h-11 pl-8 pr-4 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                          placeholder="admin123"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-foreground mb-1.5">Display Name</label>
                      <input 
                        type="text" 
                        name="display_name"
                        value={formData.display_name}
                        onChange={handleChange}
                        className="w-full h-11 px-4 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                        placeholder="Super Admin"
                      />
                    </div>
                  </div>
                </div>


                <div className="p-6 border-t border-border bg-secondary/20 flex justify-end">
                  <button 
                    type="submit" 
                    disabled={loading}
                    className="h-11 px-6 rounded-xl bg-primary text-white text-sm font-black inline-flex items-center gap-2 hover:bg-primary/90 disabled:opacity-50 transition-colors shadow-lg shadow-primary/20"
                  >
                    {loading ? (
                      <div className="w-4 h-4 border-2 border-white border-r-transparent rounded-full animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    Save Changes
                  </button>
                </div>
              </form>
            </article>
          </div>
        </section>
      </div>
    </div>
  );
}
