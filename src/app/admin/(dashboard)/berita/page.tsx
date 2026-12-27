import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Post } from "@/types/database";
import { PostsTable } from "@/components/dashboard/PostsTable";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Berita dan Artikel",
};

interface AdminBeritaPageProps {
  searchParams: Promise<{ type?: string; status?: string }>;
}

export default async function AdminBeritaPage({
  searchParams,
}: AdminBeritaPageProps) {
  const { type, status } = await searchParams;
  const supabase = await createServerSupabaseClient();

  let query = supabase
    .from("posts")
    .select(
      "id, title, slug, type, status, is_featured, published_at, updated_at, category:categories(id, name, slug)"
    )
    .order("updated_at", { ascending: false });

  if (type === "news" || type === "article") {
    query = query.eq("type", type);
  }
  if (status === "draft" || status === "published") {
    query = query.eq("status", status);
  }

  const { data } = await query;
  const posts = (data ?? []) as unknown as Post[];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#172554]">
            Berita dan Artikel
          </h1>
          <p className="text-sm text-slate-600">
            Kelola publikasi berita, artikel opini, status draft, dan unggulan.
          </p>
        </div>
        <Button
          nativeButton={false}
          render={<Link href="/admin/berita/baru" />}
          className="bg-[#991B1B] hover:bg-[#DC2626] text-white"
        >
          <Plus className="mr-2 h-4 w-4" />
          Tambah Konten
        </Button>
      </div>

      {/* Filter Cepat */}
      <div className="flex flex-wrap gap-2">
        {[
          { label: "Semua", href: "/admin/berita" },
          { label: "Berita", href: "/admin/berita?type=news" },
          { label: "Artikel", href: "/admin/berita?type=article" },
          { label: "Draft", href: "/admin/berita?status=draft" },
          { label: "Published", href: "/admin/berita?status=published" },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#172554] hover:border-[#991B1B] hover:text-[#991B1B]"
          >
            {item.label}
          </Link>
        ))}
      </div>

      <PostsTable posts={posts} />
    </div>
  );
}