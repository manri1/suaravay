// src/app/(public)/berita/page.tsx
import type { Metadata } from "next";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Category, Post } from "@/types/database";
import { PostsArchiveView } from "@/components/public/PostsArchiveView";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Berita Terbaru",
  description: "Kumpulan berita resmi dan laporan terkini dari SUARA VAY.",
};

export default async function BeritaPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string }>;
}) {
  const { kategori } = await searchParams;
  const supabase = await createServerSupabaseClient();

  const [catRes, postsRes] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, slug, type")
      .eq("type", "news")
      .order("name"),
    supabase
      .from("posts")
      .select(
        "id, title, slug, excerpt, featured_image, type, published_at, category:categories!inner(id, name, slug)"
      )
      .eq("status", "published")
      .eq("type", "news")
      .order("published_at", { ascending: false }),
  ]);

  const categories = (catRes.data ?? []) as Category[];
  let posts = (postsRes.data ?? []) as unknown as Post[];

  if (kategori) {
    posts = posts.filter((p) => p.category?.slug === kategori);
  }

  return (
    <PostsArchiveView
      type="article"
      title="Artikel"
      description="Informasi aktual, pernyataan sikap, dan liputan kegiatan SUARA VAY."
      categories={categories}
      posts={posts}
      activeCategorySlug={kategori}
    />
  );
}