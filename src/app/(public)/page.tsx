import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar, MapPin, Images } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { EventItem, Gallery, Post } from "@/types/database";
import { formatDateId } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Beranda",
  description:
    "Portal informasi, inspirasi, berita, artikel, galeri media, dan agenda resmi SUARA VAY.",
};

export default async function HomePage() {
  const supabase = await createServerSupabaseClient();

  const [featuredRes, newsRes, articlesRes, eventsRes, galleriesRes] =
    await Promise.all([
      supabase
        .from("posts")
        .select(
          "id, title, slug, excerpt, featured_image, type, published_at, category:categories(name, slug)"
        )
        .eq("status", "published")
        .eq("is_featured", true)
        .order("published_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("posts")
        .select(
          "id, title, slug, excerpt, featured_image, type, published_at, category:categories(name, slug)"
        )
        .eq("status", "published")
        .eq("type", "news")
        .order("published_at", { ascending: false })
        .limit(6),
      supabase
        .from("posts")
        .select(
          "id, title, slug, excerpt, featured_image, type, published_at, category:categories(name, slug)"
        )
        .eq("status", "published")
        .eq("type", "article")
        .order("published_at", { ascending: false })
        .limit(4),
      supabase
        .from("events")
        .select("id, title, slug, location, start_date, featured_image")
        .eq("status", "published")
        .order("start_date", { ascending: true })
        .limit(3),
      supabase
        .from("galleries")
        .select("id, title, slug, description, cover_image")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(3),
    ]);

  const headline = (featuredRes.data as unknown as Post | null) ?? null;
  const news = (newsRes.data ?? []) as unknown as Post[];
  const articles = (articlesRes.data ?? []) as unknown as Post[];
  const events = (eventsRes.data ?? []) as EventItem[];
  const galleries = (galleriesRes.data ?? []) as Gallery[];

  const heroPost = headline || news[0] || null;

  return (
    <div className="space-y-14 pb-16">
      {/* Hero Headline */}
      <section className="border-b border-slate-200 bg-[#F3F4F6]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          {heroPost ? (
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-6">
                <div className="flex items-center gap-2">
                  <Badge className="bg-[#991B1B] text-white hover:bg-[#991B1B]">
                    Utama
                  </Badge>
                  {heroPost.category?.name && (
                    <Badge variant="outline" className="border-[#172554] text-[#172554]">
                      {heroPost.category.name}
                    </Badge>
                  )}
                </div>
                <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-[#172554] sm:text-4xl lg:text-5xl">
                  <Link
                    href={`/${heroPost.type === "article" ? "artikel" : "berita"}/${heroPost.slug}`}
                    className="hover:text-[#991B1B]"
                  >
                    {heroPost.title}
                  </Link>
                </h1>
                {heroPost.excerpt && (
                  <p className="text-base leading-relaxed text-slate-600">
                    {heroPost.excerpt}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    href={`/${heroPost.type === "article" ? "artikel" : "berita"}/${heroPost.slug}`}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#991B1B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#DC2626]"
                  >
                    Baca Selengkapnya
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  {heroPost.published_at && (
                    <span className="text-xs text-slate-500">
                      {formatDateId(heroPost.published_at)}
                    </span>
                  )}
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  {heroPost.featured_image ? (
                    <Image
                      src={heroPost.featured_image}
                      alt={heroPost.title}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-[#172554] text-lg font-bold text-white">
                      SUARA VAY
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center">
              <h1 className="text-3xl font-extrabold text-[#172554]">
                SUARA VAY
              </h1>
              <p className="mt-2 text-slate-600">
                Informasi, Inspirasi, dan Aspirasi. Publikasi perdana akan
                segera tayang.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Berita Terbaru */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between border-b-2 border-[#172554] pb-2">
          <h2 className="text-xl font-extrabold text-[#172554] sm:text-2xl">
            Berita Terbaru
          </h2>
          <Link
            href="/berita"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#991B1B] hover:underline"
          >
            Semua Berita <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {news.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:shadow-md"
            >
              <Link
                href={`/berita/${item.slug}`}
                className="relative aspect-[16/10] w-full overflow-hidden bg-[#F3F4F6]"
              >
                {item.featured_image ? (
                  <Image
                    src={item.featured_image}
                    alt={item.title}
                    fill
                    unoptimized
                    className="object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs font-semibold text-slate-400">
                    SUARA VAY
                  </div>
                )}
              </Link>
              <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-[#991B1B]">
                      {item.category?.name || "Berita"}
                    </span>
                    <span>
                      {item.published_at ? formatDateId(item.published_at) : ""}
                    </span>
                  </div>
                  <h3 className="text-base font-bold leading-snug text-[#172554] group-hover:text-[#991B1B]">
                    <Link href={`/berita/${item.slug}`}>{item.title}</Link>
                  </h3>
                  {item.excerpt && (
                    <p className="line-clamp-2 text-sm text-slate-600">
                      {item.excerpt}
                    </p>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Artikel & Opini + Agenda Terdekat */}
      <section className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-8">
          <div className="mb-6 flex items-center justify-between border-b-2 border-[#991B1B] pb-2">
            <h2 className="text-xl font-extrabold text-[#172554] sm:text-2xl">
              Artikel &amp; Opini
            </h2>
            <Link
              href="/artikel"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#991B1B] hover:underline"
            >
              Semua Artikel <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {articles.map((art) => (
              <article
                key={art.id}
                className="rounded-xl border border-slate-200 bg-white p-5 space-y-2 hover:border-[#991B1B]"
              >
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-[#172554]">
                    {art.category?.name || "Artikel"}
                  </span>
                  <span>
                    {art.published_at ? formatDateId(art.published_at) : ""}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#172554] hover:text-[#991B1B]">
                  <Link href={`/artikel/${art.slug}`}>{art.title}</Link>
                </h3>
                {art.excerpt && (
                  <p className="line-clamp-2 text-sm text-slate-600">
                    {art.excerpt}
                  </p>
                )}
              </article>
            ))}
          </div>
        </div>

        <aside className="lg:col-span-4">
          <div className="mb-6 flex items-center justify-between border-b-2 border-[#172554] pb-2">
            <h2 className="text-xl font-extrabold text-[#172554]">
              Agenda Terdekat
            </h2>
            <Link
              href="/agenda"
              className="text-xs font-semibold text-[#991B1B] hover:underline"
            >
              Lihat semua
            </Link>
          </div>

          <div className="space-y-4">
            {events.length === 0 ? (
              <p className="rounded-xl border border-slate-200 bg-[#F3F4F6] p-4 text-sm text-slate-500">
                Belum ada agenda terjadwal.
              </p>
            ) : (
              events.map((ev) => (
                <Link
                  key={ev.id}
                  href={`/agenda/${ev.slug}`}
                  className="block rounded-xl border border-slate-200 bg-white p-4 hover:border-[#991B1B]"
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#991B1B]">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{formatDateId(ev.start_date)}</span>
                  </div>
                  <h3 className="mt-1 font-bold text-[#172554]">{ev.title}</h3>
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5" />
                    {ev.location}
                  </p>
                </Link>
              ))
            )}
          </div>
        </aside>
      </section>

      {/* Galeri Terbaru */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between border-b-2 border-[#172554] pb-2">
          <h2 className="text-xl font-extrabold text-[#172554] sm:text-2xl">
            Galeri Dokumentasi
          </h2>
          <Link
            href="/galeri"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#991B1B] hover:underline"
          >
            Semua Galeri <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {galleries.map((gal) => (
            <Link
              key={gal.id}
              href={`/galeri/${gal.slug}`}
              className="group overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <div className="relative aspect-[16/10] w-full bg-[#F3F4F6]">
                {gal.cover_image ? (
                  <Image
                    src={gal.cover_image}
                    alt={gal.title}
                    fill
                    unoptimized
                    className="object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-slate-400">
                    <Images className="h-8 w-8" />
                  </div>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-bold text-[#172554] group-hover:text-[#991B1B]">
                  {gal.title}
                </h3>
                {gal.description && (
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                    {gal.description}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}