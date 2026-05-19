"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Sun,
  LayoutDashboard,
  FolderOpen,
  Settings,
  LogOut,
  BookOpen,
  MessageCircle,
  CreditCard,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/dashboard/projets", label: "Projets", icon: FolderOpen },
  { href: "/dashboard/materiel", label: "Bibliothèque matériel", icon: BookOpen },
  { href: "/dashboard/parametres", label: "Paramètres", icon: Settings },
  { href: "/dashboard/abonnement", label: "Abonnement", icon: CreditCard },
];

const bottomNavItems = [
  { href: "/dashboard/feedback", label: "Donner mon avis", icon: MessageCircle },
];

export default function DashboardSidebar({ user }: { user: User }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("sidebar-collapsed");
    if (stored === "true") setCollapsed(true);
  }, []);

  // Ferme le drawer mobile à chaque changement de route
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("sidebar-collapsed", String(next));
      return next;
    });
  }

  const initials =
    (user.user_metadata?.full_name as string)
      ?.split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase() ||
    user.email?.[0]?.toUpperCase() ||
    "U";

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/connexion");
  }

  function isActive(href: string) {
    return pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
  }

  return (
    <>
      {/* ── Barre top mobile (< lg) ──────────────────────────────────────────── */}
      <header className="lg:hidden fixed top-0 inset-x-0 z-40 h-14 bg-white border-b border-gray-200 flex items-center px-4 gap-3">
        <button
          onClick={() => setMobileOpen(true)}
          aria-label="Ouvrir le menu"
          className="p-2 -ml-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
        >
          <Menu className="h-5 w-5" />
        </button>
        <Link href="/dashboard" className="flex items-center gap-2 text-[#145523]">
          <Sun className="h-6 w-6 fill-[#D4A017] text-[#D4A017]" />
          <span className="font-bold text-lg">SolarFlow</span>
        </Link>
      </header>

      {/* ── Overlay mobile ───────────────────────────────────────────────────── */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/40"
          aria-hidden
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── Drawer mobile ────────────────────────────────────────────────────── */}
      <div
        className={cn(
          "lg:hidden fixed top-0 left-0 z-50 h-full w-72 bg-white border-r border-gray-200 flex flex-col transition-transform duration-300 ease-in-out",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Header drawer */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <Link href="/dashboard" className="flex items-center gap-2 text-[#145523]">
            <Sun className="h-7 w-7 fill-[#D4A017] text-[#D4A017]" />
            <span className="text-xl font-bold">SolarFlow</span>
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            aria-label="Fermer le menu"
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors",
                isActive(href)
                  ? "bg-[#145523] text-white"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          ))}
        </nav>

        {/* Bottom */}
        <div className="px-4 pb-2">
          {bottomNavItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors",
                isActive(href)
                  ? "bg-[#145523] text-white"
                  : "text-gray-500 hover:bg-gray-100 hover:text-gray-700"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
              <span className="ml-auto text-[10px] font-semibold bg-[#D4A017] text-white px-1.5 py-0.5 rounded">
                BÊTA
              </span>
            </Link>
          ))}
        </div>

        {/* Profil */}
        <div className="border-t border-gray-100 p-4 space-y-1">
          <div className="flex items-center gap-3 px-3 py-2">
            <Avatar className="h-8 w-8 shrink-0">
              <AvatarFallback className="bg-[#145523] text-white text-xs">{initials}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {(user.user_metadata?.full_name as string) || user.email}
              </p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            Déconnexion
          </button>
        </div>
      </div>

      {/* ── Sidebar desktop (≥ lg) ────────────────────────────────────────────── */}
      <aside
        className={cn(
          "hidden lg:flex bg-white border-r border-gray-200 flex-col shrink-0 transition-all duration-200",
          collapsed ? "w-16" : "w-64"
        )}
      >
        {/* Logo + toggle */}
        <div
          className={cn(
            "border-b border-gray-100 flex items-center",
            collapsed ? "flex-col gap-2 py-4 px-2" : "flex-row justify-between px-5 py-[18px]"
          )}
        >
          <Link
            href="/dashboard"
            title="SolarFlow"
            className={cn("flex items-center gap-2 text-[#145523]", collapsed && "justify-center")}
          >
            <Sun className="h-7 w-7 fill-[#D4A017] text-[#D4A017] shrink-0" />
            {!collapsed && <span className="text-xl font-bold whitespace-nowrap">SolarFlow</span>}
          </Link>
          <button
            onClick={toggleCollapsed}
            title={collapsed ? "Développer le menu" : "Réduire le menu"}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>

        {/* Navigation */}
        <nav className={cn("flex-1 space-y-1", collapsed ? "p-2" : "p-4")}>
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              title={collapsed ? label : undefined}
              className={cn(
                "flex items-center rounded-lg text-sm font-medium transition-colors",
                collapsed ? "justify-center h-10 w-10 mx-auto" : "gap-3 px-3 py-2.5",
                isActive(href)
                  ? "bg-[#145523] text-white"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && label}
            </Link>
          ))}
        </nav>

        {/* Feedback */}
        <div className={cn("pb-2", collapsed ? "px-2" : "px-4")}>
          {bottomNavItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              title={collapsed ? label : undefined}
              className={cn(
                "flex items-center rounded-lg text-sm font-medium transition-colors",
                collapsed ? "justify-center h-10 w-10 mx-auto" : "gap-3 px-3 py-2.5",
                isActive(href)
                  ? "bg-[#145523] text-white"
                  : "text-gray-500 hover:bg-gray-100 hover:text-gray-700"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && (
                <>
                  {label}
                  <span className="ml-auto text-[10px] font-semibold bg-[#D4A017] text-white px-1.5 py-0.5 rounded">
                    BÊTA
                  </span>
                </>
              )}
            </Link>
          ))}
        </div>

        {/* Profil + déconnexion */}
        <div className={cn("border-t border-gray-100 space-y-1", collapsed ? "p-2" : "p-4")}>
          {collapsed ? (
            <div
              className="flex justify-center py-1"
              title={(user.user_metadata?.full_name as string) || user.email}
            >
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-[#145523] text-white text-xs">{initials}</AvatarFallback>
              </Avatar>
            </div>
          ) : (
            <div className="flex items-center gap-3 px-3 py-2">
              <Avatar className="h-8 w-8 shrink-0">
                <AvatarFallback className="bg-[#145523] text-white text-xs">{initials}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {(user.user_metadata?.full_name as string) || user.email}
                </p>
                <p className="text-xs text-gray-500 truncate">{user.email}</p>
              </div>
            </div>
          )}
          <button
            onClick={handleSignOut}
            title={collapsed ? "Déconnexion" : undefined}
            className={cn(
              "flex items-center w-full rounded-lg text-sm text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors",
              collapsed ? "justify-center h-10 w-10 mx-auto" : "gap-3 px-3 py-2"
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && "Déconnexion"}
          </button>
        </div>
      </aside>
    </>
  );
}
