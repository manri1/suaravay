// src/app/(public)/berita/[slug]/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Post } from "@/types/database";
import { formatDateId } from "@/lib/utils";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("posts")
    .select("title, excerpt, seo_title, meta_description, featured_image")
    .eq("slug", slug)
    .eq("type", "article")
    .eq("status", "published")
    .maybeSingle();

  if (!data) return { title: "Berita Tidak Ditemukan" };

  return {
    title: data.seo_title || data.title,
    description: data.meta_description || data.excerpt || undefined,
    openGraph: {
      title: data.seo_title || data.title,
      description: data.meta_description || data.excerpt || undefined,
      images: data.featured_image ? [data.featured_image] : undefined,
    },
  };
}

export default async function BeritaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createServerSupabaseClient();

  const { data } = await supabase
    .from("posts")
    .select(
      "id, title, slug, excerpt, content, featured_image, published_at, category:categories(name, slug)"
    )
    .eq("slug", slug)
    .eq("type", "news")
    .eq("status", "published")
    .maybeSingle();

  if (!data) notFound();

  const post = data as unknown as Post;

  const { data: relatedData } = await supabase
    .from("posts")
    .select("id, title, slug, published_at")
    .eq("type", "news")
    .eq("status", "published")
    .neq("id", post.id)
    .order("published_at", { ascending: false })
    .limit(4);

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <Link
        href="/berita"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#172554] hover:text-[#991B1B]"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Berita
      </Link>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#991B1B]">
          <span>{post.category?.name || "Berita"}</span>
          {post.published_at && (
            <span className="inline-flex items-center gap-1 text-slate-500">
              <Calendar className="h-3.5 w-3.5" />
              {formatDateId(post.published_at)}
            </span>
          )}
        </div>
        <h1 className="text-3xl font-extrabold leading-tight text-[#172554] sm:text-4xl">
          {post.title}
        </h1>
        {post.excerpt && (
          <p className="text-lg leading-relaxed text-slate-600">
            {post.excerpt}
          </p>
        )}
      </header>

      {post.featured_image && (
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-slate-200 bg-[#F3F4F6]">
          <Image
            src={post.featured_image}
            alt={post.title}
            fill
            unoptimized
            className="object-cover"
          />
        </div>
      )}

      <div
        className="editorial-content"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />

      {relatedData && relatedData.length > 0 && (
        <section className="border-t border-slate-200 pt-8 space-y-4">
          <h2 className="text-lg font-bold text-[#172554]">Berita Lainnya</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {relatedData.map((rel) => (
              <Link
                key={rel.id}
                href={`/berita/${rel.slug}`}
                className="rounded-xl border border-slate-200 bg-white p-4 hover:border-[#991B1B]"
              >
                <p className="font-semibold text-[#172554] hover:text-[#991B1B]">
                  {rel.title}
                </p>
                {rel.published_at && (
                  <p className="mt-1 text-xs text-slate-500">
                    {formatDateId(rel.published_at)}
                  </p>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}