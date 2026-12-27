import type { Metadata } from "next";
import { EventForm } from "@/components/dashboard/EventForm";

export const metadata: Metadata = {
  title: "Tambah Agenda Kegiatan",
};

export default function AdminAgendaBaruPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#172554]">
          Tambah Agenda Kegiatan
        </h1>
        <p className="text-sm text-slate-600">
          Jadwalkan kegiatan baru untuk portal SUARA VAY.
        </p>
      </div>

      <EventForm />
    </div>
  );
}