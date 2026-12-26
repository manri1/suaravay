// src/app/sitemap.ts
import type { MetadataRoute } from "next";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://suaravay.org";

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/profil",
    "/berita",
    "/artikel",
    "/galeri",
    "/agenda",
    "/cari",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));

  try {
    const supabase = await createServerSupabaseClient();
    const [postsRes, galleriesRes, eventsRes] = await Promise.all([
      supabase
        .from("posts")
        .select("slug, type, updated_at")
        .eq("status", "published"),
      supabase
        .from("galleries")
        .select("slug, updated_at")
        .eq("status", "published"),
      supabase
        .from("events")
        .select("slug, updated_at")
        .eq("status", "published"),
    ]);

    const postEntries: MetadataRoute.Sitemap = (postsRes.data ?? []).map(
      (p) => ({
        url: `${baseUrl}/${p.type === "article" ? "artikel" : "berita"}/${p.slug}`,
        lastModified: new Date(p.updated_at),
      })
    );

    const galleryEntries: MetadataRoute.Sitemap = (galleriesRes.data ?? []).map(
      (g) => ({
        url: `${baseUrl}/galeri/${g.slug}`,
        lastModified: new Date(g.updated_at),
      })
    );

    const eventEntries: MetadataRoute.Sitemap = (eventsRes.data ?? []).map(
      (e) => ({
        url: `${baseUrl}/agenda/${e.slug}`,
        lastModified: new Date(e.updated_at),
      })
    );

    return [...staticRoutes, ...postEntries, ...galleryEntries, ...eventEntries];
  } catch {
    return staticRoutes;
  }
}