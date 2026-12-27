"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireSuperAdmin } from "@/lib/auth/require-super-admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";
import { eventSchema } from "@/lib/validations/cms";

export interface EventActionResult {
  success?: boolean;
  error?: string;
}

function revalidateEventRoutes(slug?: string) {
  revalidatePath("/");
  revalidatePath("/agenda");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin");
  revalidatePath("/admin/agenda");
  if (slug) {
    revalidatePath(`/agenda/${slug}`);
  }
}

export async function createEvent(
  formData: FormData
): Promise<EventActionResult> {
  await requireSuperAdmin();

  const rawTitle = String(formData.get("title") || "").trim();
  const rawSlug = String(formData.get("slug") || "").trim();
  const rawFeatured = String(formData.get("featured_image") || "").trim();
  const rawEndDate = String(formData.get("end_date") || "").trim();

  const parsed = eventSchema.safeParse({
    title: rawTitle,
    slug: slugify(rawSlug || rawTitle),
    description: String(formData.get("description") || ""),
    location: String(formData.get("location") || "").trim(),
    start_date: String(formData.get("start_date") || "").trim(),
    end_date: rawEndDate === "" ? null : rawEndDate,
    featured_image: rawFeatured === "" ? null : rawFeatured,
    status: formData.get("status") === "published" ? "published" : "draft",
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || "Data agenda tidak valid.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("events").insert({
    title: parsed.data.title,
    slug: parsed.data.slug,
    description: parsed.data.description,
    location: parsed.data.location,
    start_date: new Date(parsed.data.start_date).toISOString(),
    end_date: parsed.data.end_date
      ? new Date(parsed.data.end_date).toISOString()
      : null,
    featured_image: parsed.data.featured_image,
    status: parsed.data.status,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "Slug agenda sudah digunakan. Ubah judul atau slug URL." };
    }
    return { error: `Gagal membuat agenda: ${error.message}` };
  }

  revalidateEventRoutes(parsed.data.slug);
  redirect("/admin/agenda");
}

export async function updateEvent(
  id: string,
  formData: FormData
): Promise<EventActionResult> {
  await requireSuperAdmin();

  const rawTitle = String(formData.get("title") || "").trim();
  const rawSlug = String(formData.get("slug") || "").trim();
  const rawFeatured = String(formData.get("featured_image") || "").trim();
  const rawEndDate = String(formData.get("end_date") || "").trim();

  const parsed = eventSchema.safeParse({
    title: rawTitle,
    slug: slugify(rawSlug || rawTitle),
    description: String(formData.get("description") || ""),
    location: String(formData.get("location") || "").trim(),
    start_date: String(formData.get("start_date") || "").trim(),
    end_date: rawEndDate === "" ? null : rawEndDate,
    featured_image: rawFeatured === "" ? null : rawFeatured,
    status: formData.get("status") === "published" ? "published" : "draft",
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || "Data agenda tidak valid.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const { data: existing } = await supabase
    .from("events")
    .select("slug")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase
    .from("events")
    .update({
      title: parsed.data.title,
      slug: parsed.data.slug,
      description: parsed.data.description,
      location: parsed.data.location,
      start_date: new Date(parsed.data.start_date).toISOString(),
      end_date: parsed.data.end_date
        ? new Date(parsed.data.end_date).toISOString()
        : null,
      featured_image: parsed.data.featured_image,
      status: parsed.data.status,
    })
    .eq("id", id);

  if (error) {
    if (error.code === "23505") {
      return { error: "Slug agenda sudah digunakan. Ubah judul atau slug URL." };
    }
    return { error: `Gagal memperbarui agenda: ${error.message}` };
  }

  revalidateEventRoutes(existing?.slug);
  revalidateEventRoutes(parsed.data.slug);
  redirect("/admin/agenda");
}

export async function deleteEvent(id: string): Promise<EventActionResult> {
  await requireSuperAdmin();

  const supabase = await createServerSupabaseClient();
  const { data: existing } = await supabase
    .from("events")
    .select("slug")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("events").delete().eq("id", id);

  if (error) {
    return { error: `Gagal menghapus agenda: ${error.message}` };
  }

  revalidateEventRoutes(existing?.slug);
  return { success: true };
}