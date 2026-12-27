"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/require-super-admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";
import { galleryItemSchema, gallerySchema } from "@/lib/validations/cms";

export interface GalleryActionResult {
  success?: boolean;
  error?: string;
}

function extractYouTubeId(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.replace("/", "") || null;
    }
    if (parsed.hostname.includes("youtube.com")) {
      const v = parsed.searchParams.get("v");
      if (v) return v;
      const parts = parsed.pathname.split("/").filter(Boolean);
      const embedIdx = parts.findIndex((p) => p === "embed" || p === "shorts");
      if (embedIdx >= 0 && parts[embedIdx + 1]) return parts[embedIdx + 1];
    }
    return null;
  } catch {
    return null;
  }
}

export async function createGallery(
  formData: FormData
): Promise<GalleryActionResult> {
  await requireSuperAdmin();

  const rawTitle = String(formData.get("title") || "").trim();
  const rawSlug = String(formData.get("slug") || "").trim();
  const rawCover = String(formData.get("cover_image") || "").trim();

  const parsed = gallerySchema.safeParse({
    title: rawTitle,
    slug: slugify(rawSlug || rawTitle),
    description: String(formData.get("description") || "").trim() || null,
    cover_image: rawCover === "" ? null : rawCover,
    status: formData.get("status") === "published" ? "published" : "draft",
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || "Data album tidak valid.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("galleries").insert({
    title: parsed.data.title,
    slug: parsed.data.slug,
    description: parsed.data.description,
    cover_image: parsed.data.cover_image,
    status: parsed.data.status,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "Slug album sudah digunakan." };
    }
    return { error: `Gagal membuat album: ${error.message}` };
  }

  revalidatePath("/admin/galeri");
  revalidatePath("/galeri");
  revalidatePath("/");

  return { success: true };
}

export async function updateGallery(
  id: string,
  formData: FormData
): Promise<GalleryActionResult> {
  await requireSuperAdmin();

  const rawTitle = String(formData.get("title") || "").trim();
  const rawSlug = String(formData.get("slug") || "").trim();
  const rawCover = String(formData.get("cover_image") || "").trim();

  const parsed = gallerySchema.safeParse({
    title: rawTitle,
    slug: slugify(rawSlug || rawTitle),
    description: String(formData.get("description") || "").trim() || null,
    cover_image: rawCover === "" ? null : rawCover,
    status: formData.get("status") === "published" ? "published" : "draft",
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || "Data album tidak valid.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const { data: existing } = await supabase
    .from("galleries")
    .select("slug")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase
    .from("galleries")
    .update({
      title: parsed.data.title,
      slug: parsed.data.slug,
      description: parsed.data.description,
      cover_image: parsed.data.cover_image,
      status: parsed.data.status,
    })
    .eq("id", id);

  if (error) {
    if (error.code === "23505") {
      return { error: "Slug album sudah digunakan." };
    }
    return { error: `Gagal memperbarui album: ${error.message}` };
  }

  revalidatePath("/admin/galeri");
  revalidatePath(`/admin/galeri/${id}`);
  revalidatePath("/galeri");
  if (existing?.slug) revalidatePath(`/galeri/${existing.slug}`);
  revalidatePath(`/galeri/${parsed.data.slug}`);

  return { success: true };
}

export async function deleteGallery(id: string): Promise<GalleryActionResult> {
  await requireSuperAdmin();

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("galleries").delete().eq("id", id);

  if (error) {
    return { error: `Gagal menghapus album: ${error.message}` };
  }

  revalidatePath("/admin/galeri");
  revalidatePath("/galeri");
  revalidatePath("/");

  return { success: true };
}

export async function addGalleryItem(
  formData: FormData
): Promise<GalleryActionResult> {
  await requireSuperAdmin();

  const type = formData.get("type") === "video" ? "video" : "image";
  const mediaUrl = String(formData.get("media_url") || "").trim();
  const rawThumb = String(formData.get("thumbnail_url") || "").trim();

  let thumbnailUrl: string | null = rawThumb === "" ? null : rawThumb;
  if (type === "video" && !thumbnailUrl) {
    const ytId = extractYouTubeId(mediaUrl);
    if (ytId) {
      thumbnailUrl = `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
    }
  }

  const parsed = galleryItemSchema.safeParse({
    gallery_id: formData.get("gallery_id"),
    type,
    title: String(formData.get("title") || "").trim() || null,
    caption: String(formData.get("caption") || "").trim() || null,
    media_url: mediaUrl,
    thumbnail_url: thumbnailUrl,
    sort_order: formData.get("sort_order") ?? 0,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || "Data item media tidak valid.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("gallery_items").insert({
    gallery_id: parsed.data.gallery_id,
    type: parsed.data.type,
    title: parsed.data.title,
    caption: parsed.data.caption,
    media_url: parsed.data.media_url,
    thumbnail_url: parsed.data.thumbnail_url,
    sort_order: parsed.data.sort_order,
  });

  if (error) {
    return { error: `Gagal menambah item media: ${error.message}` };
  }

  revalidatePath(`/admin/galeri/${parsed.data.gallery_id}`);
  revalidatePath("/galeri");

  return { success: true };
}

export async function deleteGalleryItem(
  itemId: string,
  galleryId: string
): Promise<GalleryActionResult> {
  await requireSuperAdmin();

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("gallery_items")
    .delete()
    .eq("id", itemId);

  if (error) {
    return { error: `Gagal menghapus item media: ${error.message}` };
  }

  revalidatePath(`/admin/galeri/${galleryId}`);
  revalidatePath("/galeri");

  return { success: true };
}