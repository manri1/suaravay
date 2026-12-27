import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { PageContent } from "@/types/database";
import { PagesManagerTabs } from "@/components/dashboard/PagesManagerTabs";

export const metadata: Metadata = {
  title: "Profil Organisasi",
};

export default async function AdminProfilPage() {
  const supabase = await createServerSupabaseClient();

  const { data } = await supabase
    .from("pages")
    .select(
      "id, slug, title, content, featured_image, seo_title, meta_description, created_at, updated_at"
    );

  const pages = (data ?? []) as PageContent[];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#172554]">
            Profil Organisasi
          </h1>
          <p className="text-sm text-slate-600">
            Kelola konten Tentang Organisasi, Sejarah, Visi, Misi, dan
            Informasi Organisasi.
          </p>
        </div>

        <Link
          href="/profil"
          target="_blank"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-[#172554] hover:border-[#991B1B] hover:text-[#991B1B] w-fit"
        >
          <span>Pratinjau /profil</span>
          <ExternalLink className="h-4 w-4" />
        </Link>
      </div>

      <PagesManagerTabs pages={pages} />
    </div>
  );
}