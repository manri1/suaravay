"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireSuperAdmin } from "@/lib/auth/require-super-admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export interface AccountActionResult {
  success?: boolean;
  error?: string;
}

const profileSchema = z.object({
  full_name: z.string().trim().min(2, "Nama lengkap minimal 2 karakter.").max(120),
  bio: z.string().trim().max(500).optional().nullable(),
  avatar_url: z.string().url().optional().nullable().or(z.literal("")),
});

const passwordSchema = z
  .object({
    password: z.string().min(8, "Kata sandi minimal 8 karakter."),
    confirm_password: z.string().min(8, "Konfirmasi kata sandi minimal 8 karakter."),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Konfirmasi kata sandi tidak cocok.",
    path: ["confirm_password"],
  });

export async function updateAdminProfile(
  formData: FormData
): Promise<AccountActionResult> {
  const { adminProfile } = await requireSuperAdmin();

  const rawAvatar = String(formData.get("avatar_url") || "").trim();
  const parsed = profileSchema.safeParse({
    full_name: formData.get("full_name"),
    bio: String(formData.get("bio") || "").trim() || null,
    avatar_url: rawAvatar === "" ? null : rawAvatar,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || "Data profil tidak valid.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("admin_users")
    .update({
      full_name: parsed.data.full_name,
      bio: parsed.data.bio,
      avatar_url: parsed.data.avatar_url,
    })
    .eq("id", adminProfile.id)
    .eq("role", "super_admin");

  if (error) {
    return { error: `Gagal memperbarui profil: ${error.message}` };
  }

  revalidatePath("/admin", "layout");
  revalidatePath("/admin/akun");

  return { success: true };
}

export async function updateAdminPassword(
  formData: FormData
): Promise<AccountActionResult> {
  await requireSuperAdmin();

  const parsed = passwordSchema.safeParse({
    password: formData.get("password"),
    confirm_password: formData.get("confirm_password"),
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message || "Kata sandi tidak memenuhi syarat.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return { error: `Gagal mengganti kata sandi: ${error.message}` };
  }

  return { success: true };
}