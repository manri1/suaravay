"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/require-super-admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";
import { categorySchema } from "@/lib/validations/cms";

export interface CategoryActionResult {
  success?: boolean;
  error?: string;
}

export async function createCategory(
  formData: FormData
): Promise<CategoryActionResult> {
  await requireSuperAdmin();

  const rawName = String(formData.get("name") || "").trim();
  const rawSlug = String(formData.get("slug") || "").trim();
  const parsed = categorySchema.safeParse({
    name: rawName,
    slug: slugify(rawSlug || rawName),
    description: String(formData.get("description") || "").trim() || null,
    type: formData.get("type"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || "Data kategori tidak valid.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("categories").insert({
    name: parsed.data.name,
    slug: parsed.data.slug,
    description: parsed.data.description,
    type: parsed.data.type,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "Slug kategori sudah digunakan." };
    }
    return { error: `Gagal menambah kategori: ${error.message}` };
  }

  revalidatePath("/admin/kategori");
  revalidatePath("/berita");
  revalidatePath("/artikel");
  revalidatePath("/");

  return { success: true };
}

export async function updateCategory(
  id: string,
  formData: FormData
): Promise<CategoryActionResult> {
  await requireSuperAdmin();

  const rawName = String(formData.get("name") || "").trim();
  const rawSlug = String(formData.get("slug") || "").trim();
  const parsed = categorySchema.safeParse({
    name: rawName,
    slug: slugify(rawSlug || rawName),
    description: String(formData.get("description") || "").trim() || null,
    type: formData.get("type"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || "Data kategori tidak valid.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("categories")
    .update({
      name: parsed.data.name,
      slug: parsed.data.slug,
      description: parsed.data.description,
      type: parsed.data.type,
    })
    .eq("id", id);

  if (error) {
    if (error.code === "23505") {
      return { error: "Slug kategori sudah digunakan." };
    }
    return { error: `Gagal memperbarui kategori: ${error.message}` };
  }

  revalidatePath("/admin/kategori");
  revalidatePath("/berita");
  revalidatePath("/artikel");
  revalidatePath("/");

  return { success: true };
}

export async function deleteCategory(id: string): Promise<CategoryActionResult> {
  await requireSuperAdmin();

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("categories").delete().eq("id", id);

  if (error) {
    return { error: `Gagal menghapus kategori: ${error.message}` };
  }

  revalidatePath("/admin/kategori");
  revalidatePath("/berita");
  revalidatePath("/artikel");
  revalidatePath("/");

  return { success: true };
}