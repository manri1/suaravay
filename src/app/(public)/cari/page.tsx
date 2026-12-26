import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { formatDateId } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pencarian",
};

export default async function CariPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const keyword = (q || "").trim();
  const supabase = await createServerSupabaseClient();

  let posts: Array<{
    id: string;
    title: string;
    slug: string;
    type: "news" | "article";
    excerpt: string | null;
    published_at: string | null;
  }> = [];

  let events: Array<{
    id: string;
    title: string;
    slug: string;
    location: string;
    start_date: string;
  }> = [];

  if (keyword.length >= 2) {
    const pattern = `%${keyword}%`;
    const [postsRes, eventsRes] = await Promise.all([
      supabase
        .from("posts")
        .select("id, title, slug, type, excerpt, published_at")
        .eq("status", "published")
        .or(`title.ilike.${pattern},excerpt.ilike.${pattern}`)
        .limit(20),
      supabase
        .from("events")
        .select("id, title, slug, location, start_date")
        .eq("status", "published")
        .or(`title.ilike.${pattern},location.ilike.${pattern}`)
        .limit(10),
    ]);

    posts = (postsRes.data ?? []) as typeof posts;
    events = (eventsRes.data ?? []) as typeof events;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b-2 border-[#172554] pb-4">
        <h1 className="text-3xl font-extrabold text-[#172554]">
          Pencarian Portal SUARA VAY
        </h1>
      </div>

      <form action="/cari" method="GET" className="flex gap-2">
        <input
          type="search"
          name="q"
          defaultValue={keyword}
          placeholder="Cari berita, artikel, atau agenda..."
          className="h-11 flex-1 rounded-lg border border-slate-300 px-4 text-sm focus:border-[#991B1B] focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#991B1B] px-5 text-sm font-semibold text-white hover:bg-[#DC2626]"
        >
          <Search className="h-4 w-4" />
          Cari
        </button>
      </form>

      {keyword.length < 2 ? (
        <p className="text-sm text-slate-500">
          Masukkan minimal 2 karakter untuk mencari konten.
        </p>
      ) : (
        <div className="space-y-8">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#172554]">
              Berita &amp; Artikel ({posts.length})
            </h2>
            {posts.map((p) => (
              <Link
                key={p.id}
                href={`/${p.type === "article" ? "artikel" : "berita"}/${p.slug}`}
                className="block rounded-xl border border-slate-200 bg-white p-4 hover:border-[#991B1B]"
              >
                <p className="font-bold text-[#172554]">{p.title}</p>
                {p.excerpt && (
                  <p className="mt-1 text-sm text-slate-600">{p.excerpt}</p>
                )}
                {p.published_at && (
                  <p className="mt-1 text-xs text-slate-400">
                    {formatDateId(p.published_at)}
                  </p>
                )}
              </Link>
            ))}
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#172554]">
              Agenda ({events.length})
            </h2>
            {events.map((ev) => (
              <Link
                key={ev.id}
                href={`/agenda/${ev.slug}`}
                className="block rounded-xl border border-slate-200 bg-white p-4 hover:border-[#991B1B]"
              >
                <p className="font-bold text-[#172554]">{ev.title}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {ev.location} · {formatDateId(ev.start_date)}
                </p>
              </Link>
            ))}
          </section>
        </div>
      )}
    </div>
  );
}