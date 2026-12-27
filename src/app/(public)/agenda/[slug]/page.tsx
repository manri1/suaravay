import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, MapPin } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { EventItem } from "@/types/database";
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
    .from("events")
    .select("title, location")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (!data) return { title: "Agenda Tidak Ditemukan" };
  return {
    title: data.title,
    description: `Agenda kegiatan SUARA VAY di ${data.location}.`,
  };
}

export default async function AgendaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("events")
    .select("id, title, slug, description, location, start_date, end_date, featured_image")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (!data) notFound();
  const ev = data as EventItem;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
      <Link
        href="/agenda"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#172554] hover:text-[#991B1B]"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Agenda
      </Link>

      <h1 className="text-3xl font-extrabold text-[#172554] sm:text-4xl">
        {ev.title}
      </h1>

      <div className="flex flex-wrap gap-4 rounded-xl border border-slate-200 bg-[#F3F4F6] p-4 text-sm text-[#172554]">
        <span className="inline-flex items-center gap-2 font-medium">
          <Calendar className="h-4 w-4 text-[#991B1B]" />
          {formatDateId(ev.start_date)}
          {ev.end_date ? ` – ${formatDateId(ev.end_date)}` : ""}
        </span>
        <span className="inline-flex items-center gap-2 font-medium">
          <MapPin className="h-4 w-4 text-[#991B1B]" />
          {ev.location}
        </span>
      </div>

      {ev.featured_image && (
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-slate-200">
          <Image
            src={ev.featured_image}
            alt={ev.title}
            fill
            unoptimized
            className="object-cover"
          />
        </div>
      )}

      <div
        className="editorial-content"
        dangerouslySetInnerHTML={{ __html: ev.description }}
      />
    </div>
  );
}