import type { Metadata } from "next";
import Image from "next/image";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { PageContent } from "@/types/database";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Profil Organisasi",
  description:
    "Tentang organisasi, sejarah, visi, misi, dan informasi resmi SUARA VAY.",
};

const SECTIONS: Array<{ slug: PageContent["slug"]; fallbackTitle: string }> = [
  { slug: "tentang", fallbackTitle: "Tentang Organisasi" },
  { slug: "sejarah", fallbackTitle: "Sejarah" },
  { slug: "visi", fallbackTitle: "Visi" },
  { slug: "misi", fallbackTitle: "Misi" },
  { slug: "informasi", fallbackTitle: "Informasi Organisasi" },
];

export default async function ProfilPage() {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("pages")
    .select("id, slug, title, content, featured_image, seo_title, meta_description");

  const bySlug = new Map(((data ?? []) as PageContent[]).map((p) => [p.slug, p]));

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="border-b-2 border-[#172554] pb-4">
        <span className="text-xs font-bold uppercase tracking-wider text-[#991B1B]">
          Profil Resmi
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-[#172554] sm:text-4xl">
          Profil Organisasi SUARA VAY
        </h1>
      </div>

      {/* Navigasi Anchor Cepat */}
      <nav className="flex flex-wrap gap-2">
        {SECTIONS.map((sec) => (
          <a
            key={sec.slug}
            href={`#${sec.slug}`}
            className="rounded-lg border border-slate-200 bg-[#F3F4F6] px-3.5 py-2 text-sm font-medium text-[#172554] hover:border-[#991B1B] hover:text-[#991B1B]"
          >
            {bySlug.get(sec.slug)?.title || sec.fallbackTitle}
          </a>
        ))}
      </nav>

      <div className="space-y-12">
        {SECTIONS.map((sec) => {
          const page = bySlug.get(sec.slug);
          return (
            <section
              key={sec.slug}
              id={sec.slug}
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5"
            >
              <h2 className="border-l-4 border-[#991B1B] pl-3.5 text-2xl font-bold text-[#172554]">
                {page?.title || sec.fallbackTitle}
              </h2>

              {page?.featured_image && (
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-[#F3F4F6]">
                  <Image
                    src={page.featured_image}
                    alt={page.title}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              )}

              {page?.content ? (
                <div
                  className="editorial-content"
                  dangerouslySetInnerHTML={{ __html: page.content }}
                />
              ) : (
                <p className="text-sm text-slate-500">
                  Konten bagian ini belum diisi di dashboard CMS.
                </p>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}