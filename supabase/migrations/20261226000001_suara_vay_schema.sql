-- ============================================================================
-- SUARA VAY — Supabase PostgreSQL Schema, Triggers, Indexes, Storage & RLS
-- ============================================================================

-- 1. Ekstensi yang dibutuhkan
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Enum / Domain Check Types
DO $$ BEGIN
  CREATE TYPE public.post_type AS ENUM ('news', 'article');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.content_status AS ENUM ('draft', 'published');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.media_item_type AS ENUM ('image', 'video');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- 3. Fungsi Helper updated_at otomatis
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ============================================================================
-- 4. TABEL-TABEL (9 Tabel Sesuai Spesifikasi)
-- ============================================================================

-- 4.1 admin_users (HANYA SATU akun Super Admin yang diizinkan)
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  bio TEXT,
  role TEXT NOT NULL DEFAULT 'super_admin' CHECK (role = 'super_admin'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trigger penegak singleton: menolak INSERT akun admin kedua di level database
CREATE OR REPLACE FUNCTION public.enforce_single_super_admin()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  existing_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO existing_count
  FROM public.admin_users
  WHERE id <> COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid);

  IF TG_OP = 'INSERT' AND existing_count >= 1 THEN
    RAISE EXCEPTION 'Hanya satu akun Super Admin yang diizinkan pada sistem SUARA VAY.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_single_super_admin ON public.admin_users;
CREATE TRIGGER trg_enforce_single_super_admin
  BEFORE INSERT ON public.admin_users
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_single_super_admin();

-- 4.2 categories
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  type public.post_type NOT NULL DEFAULT 'news',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4.3 posts (Berita & Artikel)
CREATE TABLE IF NOT EXISTS public.posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  excerpt TEXT,
  content TEXT NOT NULL DEFAULT '',
  featured_image TEXT,
  type public.post_type NOT NULL DEFAULT 'news',
  status public.content_status NOT NULL DEFAULT 'draft',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  author_id UUID NOT NULL REFERENCES public.admin_users(id) ON DELETE RESTRICT,
  seo_title TEXT,
  meta_description TEXT,
  views_count BIGINT NOT NULL DEFAULT 0,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4.4 pages (Profil Organisasi: tentang, sejarah, visi, misi, informasi)
CREATE TABLE IF NOT EXISTS public.pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  featured_image TEXT,
  seo_title TEXT,
  meta_description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4.5 media (Arsip upload file di Supabase Storage)
CREATE TABLE IF NOT EXISTS public.media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL UNIQUE,
  public_url TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size BIGINT NOT NULL CHECK (file_size > 0),
  alt_text TEXT,
  uploaded_by UUID NOT NULL REFERENCES public.admin_users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4.6 galleries (Album dokumentasi)
CREATE TABLE IF NOT EXISTS public.galleries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  cover_image TEXT,
  status public.content_status NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4.7 gallery_items (Foto & Video YouTube dalam album)
CREATE TABLE IF NOT EXISTS public.gallery_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gallery_id UUID NOT NULL REFERENCES public.galleries(id) ON DELETE CASCADE,
  type public.media_item_type NOT NULL DEFAULT 'image',
  title TEXT,
  caption TEXT,
  media_url TEXT NOT NULL,
  thumbnail_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4.8 events (Agenda kegiatan)
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL,
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ,
  featured_image TEXT,
  status public.content_status NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4.9 site_settings (Singleton pengaturan situs)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_name TEXT NOT NULL DEFAULT 'SUARA VAY',
  tagline TEXT NOT NULL DEFAULT 'Informasi, Inspirasi, dan Aspirasi.',
  logo_url TEXT,
  favicon_url TEXT,
  email TEXT,
  phone TEXT,
  address TEXT,
  facebook_url TEXT,
  instagram_url TEXT,
  twitter_url TEXT,
  youtube_url TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 5. TRIGGER updated_at UNTUK SEMUA TABEL YANG MEMILIKI KOLOM TERSEBUT
-- ============================================================================
DROP TRIGGER IF EXISTS trg_admin_users_updated_at ON public.admin_users;
CREATE TRIGGER trg_admin_users_updated_at BEFORE UPDATE ON public.admin_users
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_categories_updated_at ON public.categories;
CREATE TRIGGER trg_categories_updated_at BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_posts_updated_at ON public.posts;
CREATE TRIGGER trg_posts_updated_at BEFORE UPDATE ON public.posts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_pages_updated_at ON public.pages;
CREATE TRIGGER trg_pages_updated_at BEFORE UPDATE ON public.pages
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_galleries_updated_at ON public.galleries;
CREATE TRIGGER trg_galleries_updated_at BEFORE UPDATE ON public.galleries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_gallery_items_updated_at ON public.gallery_items;
CREATE TRIGGER trg_gallery_items_updated_at BEFORE UPDATE ON public.gallery_items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_events_updated_at ON public.events;
CREATE TRIGGER trg_events_updated_at BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 6. INDEKS RELASI & PENCARIAN
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_categories_type ON public.categories(type);
CREATE INDEX IF NOT EXISTS idx_posts_type_status_published ON public.posts(type, status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_category_id ON public.posts(category_id);
CREATE INDEX IF NOT EXISTS idx_posts_author_id ON public.posts(author_id);
CREATE INDEX IF NOT EXISTS idx_posts_featured ON public.posts(is_featured) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_posts_search_gin ON public.posts
  USING GIN (to_tsvector('indonesian', coalesce(title, '') || ' ' || coalesce(excerpt, '') || ' ' || coalesce(content, '')));

CREATE INDEX IF NOT EXISTS idx_media_uploaded_by ON public.media(uploaded_by);
CREATE INDEX IF NOT EXISTS idx_galleries_status_created ON public.galleries(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_gallery_items_gallery_sort ON public.gallery_items(gallery_id, sort_order ASC);
CREATE INDEX IF NOT EXISTS idx_events_status_start_date ON public.events(status, start_date ASC);

-- ============================================================================
-- 7. FUNGSI HELPER OTORISASI SUPER ADMIN DI SERVER / RLS
-- ============================================================================
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE id = auth.uid()
      AND role = 'super_admin'
  );
$$;

-- ============================================================================
-- 8. ROW LEVEL SECURITY (RLS)
-- ============================================================================
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.galleries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- admin_users: hanya Super Admin yang boleh membaca/mengubah profilnya sendiri
CREATE POLICY "admin_users_select_own" ON public.admin_users
  FOR SELECT USING (id = auth.uid() AND public.is_super_admin());

CREATE POLICY "admin_users_update_own" ON public.admin_users
  FOR UPDATE USING (id = auth.uid() AND public.is_super_admin())
  WITH CHECK (id = auth.uid() AND role = 'super_admin');

-- categories: publik baca, Super Admin kelola penuh
CREATE POLICY "categories_public_read" ON public.categories
  FOR SELECT USING (TRUE);

CREATE POLICY "categories_admin_all" ON public.categories
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- posts: publik hanya baca yang published, Super Admin kelola semua
CREATE POLICY "posts_public_read_published" ON public.posts
  FOR SELECT USING (status = 'published' OR public.is_super_admin());

CREATE POLICY "posts_admin_insert" ON public.posts
  FOR INSERT WITH CHECK (public.is_super_admin());

CREATE POLICY "posts_admin_update" ON public.posts
  FOR UPDATE USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "posts_admin_delete" ON public.posts
  FOR DELETE USING (public.is_super_admin());

-- pages: publik baca, Super Admin kelola penuh
CREATE POLICY "pages_public_read" ON public.pages
  FOR SELECT USING (TRUE);

CREATE POLICY "pages_admin_all" ON public.pages
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- media: hanya Super Admin (upload/kelola lewat server)
CREATE POLICY "media_admin_all" ON public.media
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- galleries: publik hanya baca yang published, Super Admin kelola semua
CREATE POLICY "galleries_public_read_published" ON public.galleries
  FOR SELECT USING (status = 'published' OR public.is_super_admin());

CREATE POLICY "galleries_admin_all" ON public.galleries
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- gallery_items: publik hanya baca item dari album published, Super Admin kelola semua
CREATE POLICY "gallery_items_public_read" ON public.gallery_items
  FOR SELECT USING (
    public.is_super_admin() OR EXISTS (
      SELECT 1 FROM public.galleries g
      WHERE g.id = gallery_items.gallery_id
        AND g.status = 'published'
    )
  );

CREATE POLICY "gallery_items_admin_all" ON public.gallery_items
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- events: publik hanya baca yang published, Super Admin kelola semua
CREATE POLICY "events_public_read_published" ON public.events
  FOR SELECT USING (status = 'published' OR public.is_super_admin());

CREATE POLICY "events_admin_all" ON public.events
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- site_settings: publik baca, Super Admin ubah
CREATE POLICY "site_settings_public_read" ON public.site_settings
  FOR SELECT USING (TRUE);

CREATE POLICY "site_settings_admin_all" ON public.site_settings
  FOR ALL USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- ============================================================================
-- 9. SEED AWAL (Halaman Profil & Pengaturan Situs)
-- ============================================================================
INSERT INTO public.site_settings (site_name, tagline, email)
SELECT 'SUARA VAY', 'Informasi, Inspirasi, dan Aspirasi.', 'redaksi@suaravay.org'
WHERE NOT EXISTS (SELECT 1 FROM public.site_settings);

INSERT INTO public.pages (slug, title, content)
VALUES
  ('tentang', 'Tentang Organisasi', '<p>SUARA VAY adalah portal informasi, publikasi, dan dokumentasi resmi organisasi.</p>'),
  ('sejarah', 'Sejarah', '<p>Perjalanan dan tonggak penting organisasi SUARA VAY.</p>'),
  ('visi', 'Visi', '<p>Menjadi wadah informasi, inspirasi, dan aspirasi yang kredibel dan berdampak.</p>'),
  ('misi', 'Misi', '<ul><li>Menyajikan berita dan kajian yang akurat.</li><li>Mendokumentasikan agenda dan kegiatan organisasi.</li></ul>'),
  ('informasi', 'Informasi Organisasi', '<p>Kontak resmi, struktur sekretariat, dan kanal komunikasi SUARA VAY.</p>')
ON CONFLICT (slug) DO NOTHING;

-- ============================================================================
-- 10. SUPABASE STORAGE BUCKET & KEBIJAKAN
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'suara-vay-media',
  'suara-vay-media',
  TRUE,
  5242880, -- 5 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/x-icon', 'image/vnd.microsoft.icon']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "storage_public_read_suara_vay" ON storage.objects;
CREATE POLICY "storage_public_read_suara_vay" ON storage.objects
  FOR SELECT USING (bucket_id = 'suara-vay-media');

DROP POLICY IF EXISTS "storage_admin_insert_suara_vay" ON storage.objects;
CREATE POLICY "storage_admin_insert_suara_vay" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'suara-vay-media' AND public.is_super_admin());

DROP POLICY IF EXISTS "storage_admin_update_suara_vay" ON storage.objects;
CREATE POLICY "storage_admin_update_suara_vay" ON storage.objects
  FOR UPDATE USING (bucket_id = 'suara-vay-media' AND public.is_super_admin())
  WITH CHECK (bucket_id = 'suara-vay-media' AND public.is_super_admin());

DROP POLICY IF EXISTS "storage_admin_delete_suara_vay" ON storage.objects;
CREATE POLICY "storage_admin_delete_suara_vay" ON storage.objects
  FOR DELETE USING (bucket_id = 'suara-vay-media' AND public.is_super_admin());