import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Gallery } from "@/types/database";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Galeri Media",
  description: "Album foto dan dokumentasi video resmi SUARA VAY.",
};

export default async function GaleriPage() {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("galleries")
    .select("id, title, slug, description, cover_image")
    .eq("status", "published")
    .order("created_at", { ascending: false });

  const galleries = (data ?? []) as Gallery[];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b-2 border-[#172554] pb-4">
        <span className="text-xs font-bold uppercase tracking-wider text-[#991B1B]">
          Dokumentasi
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-[#172554] sm:text-4xl">
          Galeri Media
        </h1>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {galleries.map((gal) => (
          <Link
            key={gal.id}
            href={`/galeri/${gal.slug}`}
            className="group overflow-hidden rounded-xl border border-slate-200 bg-white"
          >
            <div className="relative aspect-[16/10] w-full bg-[#F3F4F6]">
              {gal.cover_image && (
                <Image
                  src={gal.cover_image}
                  alt={gal.title}
                  fill
                  unoptimized
                  className="object-cover transition duration-300 group-hover:scale-105"
                />
              )}
            </div>
            <div className="p-4">
              <h2 className="font-bold text-[#172554] group-hover:text-[#991B1B]">
                {gal.title}
              </h2>
              {gal.description && (
                <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                  {gal.description}
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}