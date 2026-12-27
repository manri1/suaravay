import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { EventItem } from "@/types/database";
import { EventsTable } from "@/components/dashboard/EventsTable";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Agenda Kegiatan",
};

export default async function AdminAgendaPage() {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("events")
    .select(
      "id, title, slug, description, location, start_date, end_date, featured_image, status, created_at, updated_at"
    )
    .order("start_date", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#172554]">Agenda Kegiatan</h1>
          <p className="text-sm text-slate-600">
            Kelola jadwal kegiatan, lokasi, poster, dan status publikasi.
          </p>
        </div>
        <Button
          nativeButton={false}
          render={<Link href="/admin/agenda/baru" />}
          className="bg-[#991B1B] hover:bg-[#DC2626] text-white"
        >
          <Plus className="mr-2 h-4 w-4" />
          Tambah Agenda
        </Button>
      </div>

      <EventsTable events={(data ?? []) as EventItem[]} />
    </div>
  );
}