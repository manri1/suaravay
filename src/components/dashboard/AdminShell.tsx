"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Newspaper,
  Tags,
  Building2,
  Images,
  CalendarDays,
  Settings,
  UserCog,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import { LogoutButton } from "@/components/dashboard/LogoutButton";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/berita", label: "Berita dan Artikel", icon: Newspaper },
  { href: "/admin/kategori", label: "Kategori Berita", icon: Tags },
  { href: "/admin/profil", label: "Profil Organisasi", icon: Building2 },
  { href: "/admin/galeri", label: "Galeri Media", icon: Images },
  { href: "/admin/agenda", label: "Agenda Kegiatan", icon: CalendarDays },
  { href: "/admin/pengaturan", label: "Pengaturan Website", icon: Settings },
  { href: "/admin/akun", label: "Profil Administrator", icon: UserCog },
];

interface AdminShellProps {
  adminName: string;
  adminEmail: string;
  siteName: string;
  children: React.ReactNode;
}

export function AdminShell({
  adminName,
  adminEmail,
  siteName,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#172554] text-white">
      {/* Brand */}
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div>
          <span className="block text-base font-bold tracking-tight">
            {siteName}
          </span>
          <span className="block text-[11px] uppercase tracking-wider text-red-200">
            Super Admin CMS
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-md p-1.5 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Tutup menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Menu Navigasi */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href, item.exact);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-[#991B1B] text-white shadow-sm"
                  : "text-slate-200 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer Sidebar: Profil & Logout */}
      <div className="border-t border-white/10 p-4 space-y-3">
        <div className="rounded-lg bg-white/5 px-3 py-2.5">
          <p className="truncate text-sm font-semibold text-white">{adminName}</p>
          <p className="truncate text-xs text-slate-300">{adminEmail}</p>
        </div>
        <LogoutButton
          variant="ghost"
          className="w-full text-red-100 hover:bg-[#DC2626] hover:text-white"
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F3F4F6] lg:flex">
      {/* Sidebar Desktop */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Drawer Mobile */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Area Konten Utama */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-[#172554] hover:bg-slate-50 lg:hidden"
              aria-label="Buka menu navigasi"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h2 className="text-sm font-semibold text-[#172554] sm:text-base">
              Panel Administrasi {siteName}
            </h2>
          </div>

          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-[#172554] hover:border-[#991B1B] hover:text-[#991B1B]"
          >
            <span>Lihat Website</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}