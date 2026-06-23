"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Users, 
  FileText,
  User,
  Star,
  ScrollText,
  CreditCard,
  Bell,
  Settings,
  ChevronDown,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useAuth } from "@/components/AuthProvider";
import { useState } from "react";

const adminNavGroups = [
  {
    label: "Platform",
    items: [
      { icon: LayoutDashboard, label: "Overview", href: "/admin" },
    ],
  },
  {
    label: "Management",
    items: [
      { icon: Users, label: "Users", href: "/admin/users" },
      { icon: FileText, label: "Content", href: "/admin/content" },
      { icon: Star, label: "Reviews", href: "/admin/reviews" },
    ],
  },
  {
    label: "Finance",
    items: [
      { icon: CreditCard, label: "Billing", href: "/admin/billing" },
    ],
  },
  {
    label: "System",
    items: [
      { icon: ScrollText, label: "Activity Logs", href: "/admin/logs" },
      { icon: Bell, label: "Notifications", href: "/admin/notifications" },
      { icon: Settings, label: "App Settings", href: "/admin/settings" },
    ],
  },
  {
    label: "Account",
    items: [
      { icon: User, label: "Admin Profile", href: "/admin/profile" },
    ],
  },
];

export const AdminSidebar = () => {
  const pathname = usePathname();
  const { profile, user, loading } = useAuth();

  const Navigation = () => {
    return (
      <nav className="grow space-y-5 overflow-y-auto scrollbar-hide">
        {adminNavGroups.map((group) => (
          <div key={group.label}>
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/40 px-4 mb-1">{group.label}</p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== "/admin");
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 group relative overflow-hidden",
                      isActive 
                        ? "bg-primary/10 text-primary" 
                        : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground dark:hover:bg-primary/5 dark:hover:text-primary"
                    )}
                  >
                    {isActive && (
                      <motion.div 
                        layoutId="active-admin-sidebar-nav"
                        className="absolute left-0 w-1 h-5 bg-primary rounded-r-full shadow-lg shadow-primary/40 z-20"
                      />
                    )}
                    <item.icon className={cn(
                      "w-4 h-4 transition-all duration-200 shrink-0",
                      isActive ? "text-primary" : "group-hover:text-primary"
                    )} />
                    <span className="font-semibold text-sm tracking-tight">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    );
  };

  const UserSection = () => {
    if (loading) return <div className="p-4 animate-pulse bg-secondary/20 rounded-2xl h-16" />;
    if (!user) return null;

    const initials = profile?.display_name 
      ? profile.display_name.split(' ').map((n: any) => n[0]).join('').slice(0, 2).toUpperCase()
      : (profile?.email || user.email || "?")[0].toUpperCase();

    const name = profile?.display_name || user.email?.split('@')[0] || "Admin";

    return (
      <div className="pt-6 border-t border-border/40 mt-auto">
        <Link href="/admin/profile" className="p-4 rounded-2xl bg-secondary/30 border border-border/40 flex items-center gap-3 hover:bg-secondary/50 transition-all">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-bold text-xs uppercase">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-foreground truncate max-w-[100px]">{name}</p>
            <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Administrator</p>
          </div>
        </Link>
      </div>
    );
  };

  return (
    <aside className="fixed left-0 top-16 h-[calc(100vh-4rem)] w-60 bg-background border-r border-border/50 z-[100] hidden lg:flex flex-col p-5 overflow-y-auto scrollbar-hide dark:bg-[#0B0B0F]">
      <div className="mb-4 px-4 flex items-center justify-between">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">Admin Panel</p>
      </div>

      <Navigation />

      <UserSection />
    </aside>
  );
};
