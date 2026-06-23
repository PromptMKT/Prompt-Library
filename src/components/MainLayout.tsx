"use client";

import { usePathname, useRouter } from "next/navigation";
import { Navbar } from "./Navbar";
import { Sidebar } from "./Sidebar";
import { AdminSidebar } from "./AdminSidebar";
import { AuthGate } from "./AuthGate";
import { cn } from "@/lib/utils";
import { useAuth } from "./AuthProvider";
import { useEffect } from "react";

export function MainLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, loading } = useAuth();

  const isAuthPage =
    pathname === "/sign-in" ||
    pathname === "/sign_in" ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/get-started");

  const isAdminPage = pathname.startsWith("/admin");

  useEffect(() => {
    if (!loading && isAdminPage && profile?.role !== "admin") {
      router.replace("/");
    }
  }, [loading, isAdminPage, profile, router]);

  const usernameParam = pathname.startsWith("/u/") ? pathname.split("/")[2] : null;
  const isOwnerProfile = usernameParam === "profile" || usernameParam === "me" || usernameParam === profile?.username;

  const showNormalSidebar =
    pathname === "/profile" ||
    pathname === "/dashboard" ||
    pathname === "/wallet" ||
    pathname === "/wishlist" ||
    pathname === "/purchased" ||
    pathname === "/settings" ||
    (pathname.startsWith("/u/") && isOwnerProfile);

  const showSidebar = showNormalSidebar || isAdminPage;

  if (isAdminPage && profile?.role !== "admin" && !loading) {
    return null; // or a loading spinner while redirecting
  }

  return (
    <div className={cn("flex min-h-screen", isAuthPage && "bg-[#0a0a0f]")}>
      {showNormalSidebar && <Sidebar />}
      {isAdminPage && <AdminSidebar />}
      <div className={cn(
        "flex-1 flex flex-col min-h-screen transition-all duration-300",
        isAuthPage && "min-h-dvh bg-[#0a0a0f]",
        showSidebar && "lg:ml-60"
      )}>
        {!isAuthPage && <Navbar />}
        <main className={cn("grow", !isAuthPage && "pt-16", isAuthPage && "bg-[#0a0a0f]")}>
          <AuthGate>{children}</AuthGate>
        </main>
      </div>
    </div>
  );
}

