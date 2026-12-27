import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Gallery, GalleryItem } from "@/types/database";

export const revalidate = 60;

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    let id: string | null = null;
    if (parsed.hostname.includes("youtu.be")) {
      id = parsed.pathname.replace("/", "") || null;
    } else if (parsed.hostname.includes("youtube.com")) {
      id = parsed.searchParams.get("v");
      if (!id) {
        const parts = parsed.pathname.split("/").filter(Boolean);
        const idx = parts.findIndex((p) => p === "embed" || p === "shorts");
        if (idx >= 0 && parts[idx + 1]) id = parts[idx + 1];
      }
    }
    return id ? `https://www.youtube.com/embed/${id}` : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("galleries")
    .select("title, description")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (!data) return { title: "Album Tidak Ditemukan" };
  return { title: data.title, description: data.description || undefined };
}

export default async function GaleriDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createServerSupabaseClient();

  const { data: gallery } = await supabase
    .from("galleries")
    .select("id, title, slug, description")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (!gallery) notFound();

  const { data: itemsData } = await supabase
    .from("gallery_items")
    .select("id, type, title, caption, media_url, thumbnail_url, sort_order")
    .eq("gallery_id", gallery.id)
    .order("sort_order", { ascending: true });

  const items = (itemsData ?? []) as GalleryItem[];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <Link
        href="/galeri"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#172554] hover:text-[#991B1B]"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Galeri
      </Link>

      <div className="border-b-2 border-[#172554] pb-4">
        <h1 className="text-3xl font-extrabold text-[#172554]">
          {(gallery as Gallery).title}
        </h1>
        {gallery.description && (
          <p className="mt-2 text-sm text-slate-600">{gallery.description}</p>
        )}
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const embedUrl =
            item.type === "video" ? getYouTubeEmbedUrl(item.media_url) : null;

          return (
            <figure
              key={item.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              {embedUrl ? (
                <div className="aspect-video w-full bg-black">
                  <iframe
                    src={embedUrl}
                    title={item.title || "Video YouTube"}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full"
                  />
                </div>
              ) : (
                <div className="relative aspect-[4/3] w-full bg-[#F3F4F6]">
                  <Image
                    src={item.media_url}
                    alt={item.title || "Foto galeri"}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              )}
              {(item.title || item.caption) && (
                <figcaption className="p-3.5">
                  {item.title && (
                    <p className="text-sm font-semibold text-[#172554]">
                      {item.title}
                    </p>
                  )}
                  {item.caption && (
                    <p className="mt-0.5 text-xs text-slate-600">
                      {item.caption}
                    </p>
                  )}
                </figcaption>
              )}
            </figure>
          );
        })}
      </div>
    </div>
  );
}