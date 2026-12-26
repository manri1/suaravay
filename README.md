# SUARA VAY — Portal Organisasi & CMS

Portal web organisasi dan sistem manajemen konten (CMS) untuk **SUARA VAY**, dibangun menggunakan **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **shadcn/ui**, dan **Supabase** dengan identitas editorial **Marun (`#991B1B`)**, **Merah (`#DC2626`)**, **Navy (`#172554`)**, serta tipografi **Inter / Plus Jakarta Sans**.

## Fitur Utama

- **Portal Publik**:
  - Beranda editorial (`/`) dengan headline unggulan, berita terbaru, artikel & opini, agenda terdekat, dan galeri dokumentasi.
  - Profil Organisasi (`/profil`) untuk bagian *Tentang Organisasi*, *Sejarah*, *Visi*, *Misi*, dan *Informasi Organisasi*.
  - Arsip & detail Berita (`/berita`, `/berita/[slug]`) dan Artikel (`/artikel`, `/artikel/[slug]`) dengan filter kategori.
  - Galeri Media (`/galeri`, `/galeri/[slug]`) dengan dukungan foto dan embed YouTube.
  - Agenda Kegiatan (`/agenda`, `/agenda/[slug]`) dan Pencarian (`/cari`).
  - SEO dinamis via `sitemap.ts` dan `robots.ts` (membatasi indeks `/admin` dan `/api/`).
- **Dashboard CMS (`/admin`)**:
  - Autentikasi ketat berbasis pola singleton **Super Admin** (tanpa registrasi publik) dan guard server-side (`requireSuperAdmin()`).
  - Ringkasan statistik konten dan aktivitas publikasi terakhir.
  - CRUD Berita & Artikel dengan **Tiptap Rich Text Editor**, upload gambar ke Supabase Storage (`/api/upload`), status `draft`/`published`, penanda unggulan, dan SEO metadata.
  - CRUD Kategori, Profil Organisasi, Album & Item Galeri Media, Agenda Kegiatan, Pengaturan Website (`site_settings`), serta Profil Administrator & ganti kata sandi.
- **Keamanan & Data**:
  - Skema 9 tabel (`admin_users`, `posts`, `categories`, `pages`, `media`, `galleries`, `gallery_items`, `events`, `site_settings`) dengan **Row-Level Security (RLS)** aktif.

## Struktur Proyek (Ringkas)

```text
src/
├── app/
│   ├── (public)/          # Beranda, Profil, Berita, Artikel, Galeri, Agenda, Cari
│   ├── admin/             # Login, Dashboard, Berita, Kategori, Profil, Galeri, Agenda, Pengaturan, Akun
│   ├── api/upload/        # Endpoint unggah media ke Supabase Storage
│   ├── robots.ts
│   └── sitemap.ts
├── components/
│   ├── dashboard/         # AdminShell, RichTextEditor, ImageUploadField, form & tabel CMS
│   └── public/            # PublicNavbar, PublicFooter, PostsArchiveView
├── lib/
│   ├── auth/              # requireSuperAdmin & helper autentikasi
│   ├── cms/               # Server Actions (posts, categories, pages, galleries, events, settings, account)
│   ├── supabase/          # Client & server Supabase helpers
│   └── validations/       # Skema validasi Zod
└── types/
    └── database.ts
supabase/
└── migrations/            # Skema SQL, RLS policies, dan trigger pendukung