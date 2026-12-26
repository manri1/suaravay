export type PostType = "news" | "article";
export type PostStatus = "draft" | "published";
export type MediaType = "image" | "video";

export interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  bio: string | null;
  role: "super_admin";
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  type: PostType;
  created_at: string;
  updated_at: string;
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  featured_image: string | null;
  type: PostType;
  status: PostStatus;
  is_featured: boolean;
  category_id: string | null;
  author_id: string;
  seo_title: string | null;
  meta_description: string | null;
  views_count: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  // Relasi opsional saat di-join
  category?: Category | null;
  author?: Pick<AdminUser, "id" | "full_name" | "avatar_url"> | null;
}

export interface PageContent {
  id: string;
  slug: string; // e.g., 'tentang', 'sejarah', 'visi', 'misi', 'informasi'
  title: string;
  content: string;
  featured_image: string | null;
  seo_title: string | null;
  meta_description: string | null;
  updated_at: string;
  created_at: string;
}

export interface MediaAsset {
  id: string;
  file_name: string;
  file_path: string;
  public_url: string;
  mime_type: string;
  file_size: number;
  alt_text: string | null;
  uploaded_by: string;
  created_at: string;
}

export interface Gallery {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  cover_image: string | null;
  status: PostStatus;
  created_at: string;
  updated_at: string;
  items?: GalleryItem[];
}

export interface GalleryItem {
  id: string;
  gallery_id: string;
  type: MediaType;
  title: string | null;
  caption: string | null;
  media_url: string; // URL Supabase Storage atau URL YouTube
  thumbnail_url: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface EventItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  location: string;
  start_date: string;
  end_date: string | null;
  featured_image: string | null;
  status: PostStatus;
  created_at: string;
  updated_at: string;
}

export interface SiteSettings {
  id: string;
  site_name: string;
  tagline: string;
  logo_url: string | null;
  favicon_url: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  facebook_url: string | null;
  instagram_url: string | null;
  twitter_url: string | null;
  youtube_url: string | null;
  updated_at: string;
}