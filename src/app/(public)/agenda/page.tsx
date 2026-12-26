import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, MapPin } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { EventItem } from "@/types/database";
import { formatDateId } from "@/lib/utils";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Agenda Kegiatan",
  description: "Jadwal kegiatan, seminar, dan agenda resmi SUARA VAY.",
};

export default async function AgendaPage() {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("events")
    .select("id, title, slug, location, start_date, end_date")
    .eq("status", "published")
    .order("start_date", { ascending: false });

  const events = (data ?? []) as EventItem[];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b-2 border-[#172554] pb-4">
        <span className="text-xs font-bold uppercase tracking-wider text-[#991B1B]">
          Kalender Organisasi
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-[#172554] sm:text-4xl">
          Agenda Kegiatan
        </h1>
      </div>

      <div className="space-y-4">
        {events.map((ev) => (
          <Link
            key={ev.id}
            href={`/agenda/${ev.slug}`}
            className="block rounded-xl border border-slate-200 bg-white p-5 hover:border-[#991B1B]"
          >
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#991B1B]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                {formatDateId(ev.start_date)}
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-600">
                <MapPin className="h-3.5 w-3.5" />
                {ev.location}
              </span>
            </div>
            <h2 className="mt-2 text-xl font-bold text-[#172554] hover:text-[#991B1B]">
              {ev.title}
            </h2>
          </Link>
        ))}
      </div>
    </div>
  );
}