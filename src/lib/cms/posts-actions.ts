"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireSuperAdmin } from "@/lib/auth/require-super-admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";
import { postSchema } from "@/lib/validations/cms";

export interface PostActionResult {
  success?: boolean;
  error?: string;
}

function revalidatePostRoutes(slug?: string) {
  revalidatePath("/");
  revalidatePath("/berita");
  revalidatePath("/artikel");
  revalidatePath("/cari");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin");
  revalidatePath("/admin/berita");
  if (slug) {
    revalidatePath(`/berita/${slug}`);
    revalidatePath(`/artikel/${slug}`);
  }
}

export async function createPost(formData: FormData): Promise<PostActionResult> {
  const { adminProfile } = await requireSuperAdmin();

  const rawTitle = String(formData.get("title") || "").trim();
  const rawSlug = String(formData.get("slug") || "").trim();
  const rawFeatured = String(formData.get("featured_image") || "").trim();
  const rawCategoryId = String(formData.get("category_id") || "").trim();
  const status = formData.get("status") === "published" ? "published" : "draft";

  const parsed = postSchema.safeParse({
    title: rawTitle,
    slug: slugify(rawSlug || rawTitle),
    excerpt: String(formData.get("excerpt") || "").trim() || null,
    content: String(formData.get("content") || ""),
    featured_image: rawFeatured === "" ? null : rawFeatured,
    type: formData.get("type") === "article" ? "article" : "news",
    status,
    is_featured: formData.get("is_featured") === "true",
    category_id: rawCategoryId === "" ? null : rawCategoryId,
    seo_title: String(formData.get("seo_title") || "").trim() || null,
    meta_description:
      String(formData.get("meta_description") || "").trim() || null,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || "Data berita/artikel tidak valid.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("posts").insert({
    title: parsed.data.title,
    slug: parsed.data.slug,
    excerpt: parsed.data.excerpt,
    content: parsed.data.content,
    featured_image: parsed.data.featured_image,
    type: parsed.data.type,
    status: parsed.data.status,
    is_featured: parsed.data.is_featured,
    category_id: parsed.data.category_id,
    author_id: adminProfile.id,
    seo_title: parsed.data.seo_title,
    meta_description: parsed.data.meta_description,
    published_at:
      parsed.data.status === "published" ? new Date().toISOString() : null,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "Slug sudah digunakan. Ubah judul atau slug URL." };
    }
    return { error: `Gagal menyimpan konten: ${error.message}` };
  }

  revalidatePostRoutes(parsed.data.slug);
  redirect("/admin/berita");
}

export async function updatePost(
  id: string,
  formData: FormData
): Promise<PostActionResult> {
  await requireSuperAdmin();

  const rawTitle = String(formData.get("title") || "").trim();
  const rawSlug = String(formData.get("slug") || "").trim();
  const rawFeatured = String(formData.get("featured_image") || "").trim();
  const rawCategoryId = String(formData.get("category_id") || "").trim();
  const status = formData.get("status") === "published" ? "published" : "draft";

  const parsed = postSchema.safeParse({
    title: rawTitle,
    slug: slugify(rawSlug || rawTitle),
    excerpt: String(formData.get("excerpt") || "").trim() || null,
    content: String(formData.get("content") || ""),
    featured_image: rawFeatured === "" ? null : rawFeatured,
    type: formData.get("type") === "article" ? "article" : "news",
    status,
    is_featured: formData.get("is_featured") === "true",
    category_id: rawCategoryId === "" ? null : rawCategoryId,
    seo_title: String(formData.get("seo_title") || "").trim() || null,
    meta_description:
      String(formData.get("meta_description") || "").trim() || null,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || "Data berita/artikel tidak valid.",
    };
  }

  const supabase = await createServerSupabaseClient();

  const { data: existing } = await supabase
    .from("posts")
    .select("slug, published_at")
    .eq("id", id)
    .maybeSingle();

  const publishedAt =
    parsed.data.status === "published"
      ? existing?.published_at || new Date().toISOString()
      : null;

  const { error } = await supabase
    .from("posts")
    .update({
      title: parsed.data.title,
      slug: parsed.data.slug,
      excerpt: parsed.data.excerpt,
      content: parsed.data.content,
      featured_image: parsed.data.featured_image,
      type: parsed.data.type,
      status: parsed.data.status,
      is_featured: parsed.data.is_featured,
      category_id: parsed.data.category_id,
      seo_title: parsed.data.seo_title,
      meta_description: parsed.data.meta_description,
      published_at: publishedAt,
    })
    .eq("id", id);

  if (error) {
    if (error.code === "23505") {
      return { error: "Slug sudah digunakan. Ubah judul atau slug URL." };
    }
    return { error: `Gagal memperbarui konten: ${error.message}` };
  }

  revalidatePostRoutes(existing?.slug);
  revalidatePostRoutes(parsed.data.slug);
  redirect("/admin/berita");
}

export async function togglePostStatus(
  id: string,
  nextStatus: "draft" | "published"
): Promise<PostActionResult> {
  await requireSuperAdmin();

  const supabase = await createServerSupabaseClient();
  const { data: existing } = await supabase
    .from("posts")
    .select("slug, published_at")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase
    .from("posts")
    .update({
      status: nextStatus,
      published_at:
        nextStatus === "published"
          ? existing?.published_at || new Date().toISOString()
          : null,
    })
    .eq("id", id);

  if (error) {
    return { error: `Gagal mengubah status: ${error.message}` };
  }

  revalidatePostRoutes(existing?.slug);
  return { success: true };
}

export async function deletePost(id: string): Promise<PostActionResult> {
  await requireSuperAdmin();

  const supabase = await createServerSupabaseClient();
  const { data: existing } = await supabase
    .from("posts")
    .select("slug")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("posts").delete().eq("id", id);

  if (error) {
    return { error: `Gagal menghapus konten: ${error.message}` };
  }

  revalidatePostRoutes(existing?.slug);
  return { success: true };
}