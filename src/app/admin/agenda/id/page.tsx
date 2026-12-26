import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { EventItem } from "@/types/database";
import { EventForm } from "@/components/dashboard/EventForm";

export const metadata: Metadata = {
  title: "Edit Agenda Kegiatan",
};

export default async function AdminEditAgendaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("events")
    .select(
      "id, title, slug, description, location, start_date, end_date, featured_image, status, created_at, updated_at"
    )
    .eq("id", id)
    .maybeSingle();

  if (!data) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#172554]">
          Edit Agenda Kegiatan
        </h1>
        <p className="text-sm text-slate-600">
          Perbarui jadwal, lokasi, deskripsi, atau status publikasi agenda.
        </p>
      </div>

      <EventForm initialEvent={data as EventItem} />
    </div>
  );
}