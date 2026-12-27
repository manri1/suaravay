import type { Metadata } from "next";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Category } from "@/types/database";
import { CategoriesManager } from "@/components/dashboard/CategoriesManager";

export const metadata: Metadata = {
  title: "Kategori Berita & Artikel",
};

export default async function AdminKategoriPage() {
  const supabase = await createServerSupabaseClient();

  const { data } = await supabase
    .from("categories")
    .select("id, name, slug, description, type, created_at, updated_at")
    .order("name", { ascending: true });

  const categories = (data ?? []) as Category[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#172554]">
          Kategori Berita &amp; Artikel
        </h1>
        <p className="text-sm text-slate-600">
          Atur kategori klasifikasi untuk berita dan artikel SUARA VAY.
        </p>
      </div>

      <CategoriesManager initialCategories={categories} />
    </div>
  );
}