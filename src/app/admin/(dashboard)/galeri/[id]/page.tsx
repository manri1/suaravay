import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Gallery, GalleryItem } from "@/types/database";
import { GalleryDetailManager } from "@/components/dashboard/GalleryDetailManager";

export const metadata: Metadata = {
  title: "Kelola Album Galeri",
};

export default async function AdminGaleriDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();

  const [galleryRes, itemsRes] = await Promise.all([
    supabase
      .from("galleries")
      .select("id, title, slug, description, cover_image, status, created_at, updated_at")
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("gallery_items")
      .select("id, gallery_id, type, title, caption, media_url, thumbnail_url, sort_order, created_at, updated_at")
      .eq("gallery_id", id)
      .order("sort_order", { ascending: true }),
  ]);

  if (!galleryRes.data) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#172554]">
          {galleryRes.data.title}
        </h1>
        <p className="text-sm text-slate-600">
          Atur metadata album serta daftar foto dan video di dalamnya.
        </p>
      </div>

      <GalleryDetailManager
        gallery={galleryRes.data as Gallery}
        initialItems={(itemsRes.data ?? []) as GalleryItem[]}
      />
    </div>
  );
}