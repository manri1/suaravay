"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/require-super-admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { siteSettingsSchema } from "@/lib/validations/cms";

export interface SettingsActionResult {
  success?: boolean;
  error?: string;
}

function emptyToNull(value: FormDataEntryValue | null): string | null {
  const trimmed = String(value || "").trim();
  return trimmed === "" ? null : trimmed;
}

export async function updateSiteSettings(
  formData: FormData
): Promise<SettingsActionResult> {
  await requireSuperAdmin();

  const parsed = siteSettingsSchema.safeParse({
    site_name: formData.get("site_name"),
    tagline: formData.get("tagline"),
    logo_url: emptyToNull(formData.get("logo_url")),
    favicon_url: emptyToNull(formData.get("favicon_url")),
    email: emptyToNull(formData.get("email")),
    phone: emptyToNull(formData.get("phone")),
    address: emptyToNull(formData.get("address")),
    facebook_url: emptyToNull(formData.get("facebook_url")),
    instagram_url: emptyToNull(formData.get("instagram_url")),
    twitter_url: emptyToNull(formData.get("twitter_url")),
    youtube_url: emptyToNull(formData.get("youtube_url")),
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message || "Data pengaturan situs tidak valid.",
    };
  }

  const supabase = await createServerSupabaseClient();

  const { data: existing, error: fetchError } = await supabase
    .from("site_settings")
    .select("id")
    .limit(1)
    .maybeSingle();

  if (fetchError) {
    return { error: `Gagal memeriksa pengaturan situs: ${fetchError.message}` };
  }

  const payload = {
    site_name: parsed.data.site_name,
    tagline: parsed.data.tagline,
    logo_url: parsed.data.logo_url,
    favicon_url: parsed.data.favicon_url,
    email: parsed.data.email,
    phone: parsed.data.phone,
    address: parsed.data.address,
    facebook_url: parsed.data.facebook_url,
    instagram_url: parsed.data.instagram_url,
    twitter_url: parsed.data.twitter_url,
    youtube_url: parsed.data.youtube_url,
  };

  const mutation = existing?.id
    ? supabase.from("site_settings").update(payload).eq("id", existing.id)
    : supabase.from("site_settings").insert(payload);

  const { error: saveError } = await mutation;

  if (saveError) {
    return { error: `Gagal menyimpan pengaturan situs: ${saveError.message}` };
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
  revalidatePath("/admin/pengaturan");

  return { success: true };
}