import { z } from "zod";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/x-icon",
  "image/vnd.microsoft.icon",
] as const;

export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Nama kategori minimal 2 karakter").max(80),
  slug: z.string().trim().min(2).max(100),
  description: z.string().trim().max(300).optional().nullable(),
  type: z.enum(["news", "article"]),
});

export const postSchema = z.object({
  title: z.string().trim().min(3, "Judul minimal 3 karakter").max(200),
  slug: z.string().trim().min(3).max(220),
  excerpt: z.string().trim().max(400).optional().nullable(),
  content: z.string().min(1, "Konten tidak boleh kosong"),
  featured_image: z.string().url().optional().nullable().or(z.literal("")),
  type: z.enum(["news", "article"]),
  status: z.enum(["draft", "published"]),
  is_featured: z.boolean().default(false),
  category_id: z.string().uuid().optional().nullable().or(z.literal("")),
  seo_title: z.string().trim().max(70).optional().nullable(),
  meta_description: z.string().trim().max(165).optional().nullable(),
});

export const pageContentSchema = z.object({
  slug: z.enum(["tentang", "sejarah", "visi", "misi", "informasi"]),
  title: z.string().trim().min(2).max(120),
  content: z.string().min(1),
  featured_image: z.string().url().optional().nullable().or(z.literal("")),
  seo_title: z.string().trim().max(70).optional().nullable(),
  meta_description: z.string().trim().max(165).optional().nullable(),
});

export const gallerySchema = z.object({
  title: z.string().trim().min(2).max(150),
  slug: z.string().trim().min(2).max(180),
  description: z.string().trim().max(500).optional().nullable(),
  cover_image: z.string().url().optional().nullable().or(z.literal("")),
  status: z.enum(["draft", "published"]),
});

export const galleryItemSchema = z.object({
  gallery_id: z.string().uuid(),
  type: z.enum(["image", "video"]),
  title: z.string().trim().max(150).optional().nullable(),
  caption: z.string().trim().max(300).optional().nullable(),
  media_url: z.string().trim().url("URL media tidak valid"),
  thumbnail_url: z.string().url().optional().nullable().or(z.literal("")),
  sort_order: z.coerce.number().int().min(0).default(0),
});

export const eventSchema = z.object({
  title: z.string().trim().min(3).max(200),
  slug: z.string().trim().min(3).max(220),
  description: z.string().min(1),
  location: z.string().trim().min(2).max(200),
  start_date: z.string().min(1, "Tanggal mulai wajib diisi"),
  end_date: z.string().optional().nullable().or(z.literal("")),
  featured_image: z.string().url().optional().nullable().or(z.literal("")),
  status: z.enum(["draft", "published"]),
});

export const siteSettingsSchema = z.object({
  site_name: z.string().trim().min(2).max(100),
  tagline: z.string().trim().min(2).max(200),
  logo_url: z.string().url().optional().nullable().or(z.literal("")),
  favicon_url: z.string().url().optional().nullable().or(z.literal("")),
  email: z.string().email().optional().nullable().or(z.literal("")),
  phone: z.string().trim().max(40).optional().nullable(),
  address: z.string().trim().max(300).optional().nullable(),
  facebook_url: z.string().url().optional().nullable().or(z.literal("")),
  instagram_url: z.string().url().optional().nullable().or(z.literal("")),
  twitter_url: z.string().url().optional().nullable().or(z.literal("")),
  youtube_url: z.string().url().optional().nullable().or(z.literal("")),
});