"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/require-super-admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { pageContentSchema } from "@/lib/validations/cms";

export interface ActionResult {
  success?: boolean;
  error?: string;
}

export async function upsertPageContent(
  formData: FormData
): Promise<ActionResult> {
  await requireSuperAdmin();

  const rawFeatured = String(formData.get("featured_image") || "").trim();
  const parsed = pageContentSchema.safeParse({
    slug: formData.get("slug"),
    title: formData.get("title"),
    content: formData.get("content"),
    featured_image: rawFeatured === "" ? null : rawFeatured,
    seo_title: String(formData.get("seo_title") || "").trim() || null,
    meta_description:
      String(formData.get("meta_description") || "").trim() || null,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || "Data profil tidak valid.",
    };
  }

  const supabase = await createServerSupabaseClient();

  const { error } = await supabase.from("pages").upsert(
    {
      slug: parsed.data.slug,
      title: parsed.data.title,
      content: parsed.data.content,
      featured_image: parsed.data.featured_image,
      seo_title: parsed.data.seo_title,
      meta_description: parsed.data.meta_description,
    },
    { onConflict: "slug" }
  );

  if (error) {
    return { error: `Gagal menyimpan profil: ${error.message}` };
  }

  revalidatePath("/profil");
  revalidatePath("/admin/profil");

  return { success: true };
}