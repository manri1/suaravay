import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Category, Post } from "@/types/database";
import { PostForm } from "@/components/dashboard/PostForm";

export const metadata: Metadata = {
  title: "Edit Berita / Artikel",
};

export default async function AdminEditBeritaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();

  const [postRes, categoriesRes] = await Promise.all([
    supabase
      .from("posts")
      .select(
        "id, title, slug, excerpt, content, featured_image, type, status, is_featured, category_id, author_id, seo_title, meta_description, views_count, published_at, created_at, updated_at"
      )
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("categories")
      .select("id, name, slug, description, type, created_at, updated_at")
      .order("name", { ascending: true }),
  ]);

  if (!postRes.data) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#172554]">
          Edit Berita / Artikel
        </h1>
        <p className="text-sm text-slate-600">
          Perbarui isi, kategori, foto utama, atau status publikasi.
        </p>
      </div>

      <PostForm
        categories={(categoriesRes.data ?? []) as Category[]}
        initialPost={postRes.data as Post}
      />
    </div>
  );
}