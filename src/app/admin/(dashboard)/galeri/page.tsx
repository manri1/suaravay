import type { Metadata } from "next";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Gallery } from "@/types/database";
import { GalleriesManager } from "@/components/dashboard/GalleriesManager";

export const metadata: Metadata = {
  title: "Galeri Media",
};

export default async function AdminGaleriPage() {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("galleries")
    .select("id, title, slug, description, cover_image, status, created_at, updated_at")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#172554]">Galeri Media</h1>
        <p className="text-sm text-slate-600">
          Kelola album dokumentasi foto dan video YouTube SUARA VAY.
        </p>
      </div>

      <GalleriesManager initialGalleries={(data ?? []) as Gallery[]} />
    </div>
  );
}