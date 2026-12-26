"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, Search } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/profil", label: "Profil" },
  { href: "/berita", label: "Berita" },
  { href: "/artikel", label: "Artikel" },
  { href: "/galeri", label: "Galeri" },
  { href: "/agenda", label: "Agenda" },
];

interface PublicNavbarProps {
  siteName: string;
  tagline: string;
  logoUrl?: string | null;
}

export function PublicNavbar({
  siteName,
  tagline,
  logoUrl,
}: PublicNavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      {/* Top Bar Identitas */}
      <div className="bg-[#172554] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-xs sm:px-6 lg:px-8">
          <p className="truncate text-slate-200">{tagline}</p>
          <Link
            href="/admin"
            className="shrink-0 font-medium text-red-200 hover:text-white"
          >
            Portal Admin
          </Link>
        </div>
      </div>

      {/* Main Nav */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          {logoUrl ? (
            <div className="relative h-9 w-9 overflow-hidden rounded-lg border border-slate-200">
              <Image
                src={logoUrl}
                alt={siteName}
                fill
                unoptimized
                className="object-contain"
              />
            </div>
          ) : (
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#991B1B] text-sm font-extrabold text-white">
              SV
            </span>
          )}
          <span className="text-lg font-extrabold tracking-tight text-[#172554]">
            {siteName}
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive(item.href)
                  ? "bg-[#991B1B] text-white"
                  : "text-[#172554] hover:bg-slate-100 hover:text-[#991B1B]"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/cari"
            aria-label="Cari konten"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-[#172554] hover:border-[#991B1B] hover:text-[#991B1B]"
          >
            <Search className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Buka menu navigasi"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-[#172554] md:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <nav className="flex flex-col space-y-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-sm font-medium",
                  isActive(item.href)
                    ? "bg-[#991B1B] text-white"
                    : "text-[#172554] hover:bg-slate-100"
                )}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/cari"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#172554] hover:bg-slate-100"
            >
              Pencarian
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}