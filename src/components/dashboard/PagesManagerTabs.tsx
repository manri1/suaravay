"use client";

import { useState } from "react";
import type { PageContent } from "@/types/database";
import { PageEditorForm } from "@/components/dashboard/PageEditorForm";
import { cn } from "@/lib/utils";

const ORDER: Array<{ slug: PageContent["slug"]; label: string }> = [
  { slug: "tentang", label: "Tentang Organisasi" },
  { slug: "sejarah", label: "Sejarah" },
  { slug: "visi", label: "Visi" },
  { slug: "misi", label: "Misi" },
  { slug: "informasi", label: "Informasi Organisasi" },
];

interface PagesManagerTabsProps {
  pages: PageContent[];
}

export function PagesManagerTabs({ pages }: PagesManagerTabsProps) {
  const [activeSlug, setActiveSlug] = useState<PageContent["slug"]>("tentang");

  const bySlug = new Map(pages.map((p) => [p.slug, p]));
  const currentPage: PageContent = bySlug.get(activeSlug) || {
    id: activeSlug,
    slug: activeSlug,
    title: ORDER.find((o) => o.slug === activeSlug)?.label || "Profil",
    content: "",
    featured_image: null,
    seo_title: null,
    meta_description: null,
    created_at: "",
    updated_at: "",
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {ORDER.map((tab) => {
          const isActive = tab.slug === activeSlug;
          return (
            <button
              key={tab.slug}
              type="button"
              onClick={() => setActiveSlug(tab.slug)}
              className={cn(
                "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-[#172554] text-white"
                  : "bg-white text-slate-700 border border-slate-200 hover:border-[#991B1B] hover:text-[#991B1B]"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <PageEditorForm key={currentPage.slug} page={currentPage} />
    </div>
  );
}