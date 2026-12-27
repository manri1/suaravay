import type { Metadata } from "next";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Category } from "@/types/database";
import { PostForm } from "@/components/dashboard/PostForm";

export const metadata: Metadata = {
  title: "Tambah Berita / Artikel",
};

export default async function AdminBeritaBaruPage() {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("categories")
    .select("id, name, slug, description, type, created_at, updated_at")
    .order("name", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#172554]">
          Tambah Berita / Artikel
        </h1>
        <p className="text-sm text-slate-600">
          Tulis publikasi baru atau simpan sebagai draft.
        </p>
      </div>

      <PostForm categories={(data ?? []) as Category[]} />
    </div>
  );
}