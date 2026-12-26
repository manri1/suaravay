import Link from "next/link";
import type { SiteSettings } from "@/types/database";

interface PublicFooterProps {
  settings: SiteSettings | null;
}

export function PublicFooter({ settings }: PublicFooterProps) {
  const siteName = settings?.site_name || "SUARA VAY";
  const tagline = settings?.tagline || "Informasi, Inspirasi, dan Aspirasi.";
  const year = new Date().getFullYear();

  const socials = [
    { label: "Facebook", url: settings?.facebook_url },
    { label: "Instagram", url: settings?.instagram_url },
    { label: "X / Twitter", url: settings?.twitter_url },
    { label: "YouTube", url: settings?.youtube_url },
  ].filter((s) => Boolean(s.url));

  return (
    <footer className="bg-[#172554] text-slate-200">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="space-y-3 md:col-span-2">
          <h2 className="text-xl font-extrabold tracking-tight text-white">
            {siteName}
          </h2>
          <p className="max-w-md text-sm text-slate-300">{tagline}</p>
          {settings?.address && (
            <p className="text-xs text-slate-400">{settings.address}</p>
          )}
        </div>

        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-red-200">
            Navigasi
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/profil" className="hover:text-white">
                Profil Organisasi
              </Link>
            </li>
            <li>
              <Link href="/berita" className="hover:text-white">
                Berita Terbaru
              </Link>
            </li>
            <li>
              <Link href="/artikel" className="hover:text-white">
                Artikel &amp; Opini
              </Link>
            </li>
            <li>
              <Link href="/galeri" className="hover:text-white">
                Galeri Media
              </Link>
            </li>
            <li>
              <Link href="/agenda" className="hover:text-white">
                Agenda Kegiatan
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-red-200">
            Kontak &amp; Kanal
          </h3>
          <ul className="space-y-2 text-sm">
            {settings?.email && (
              <li>
                <a
                  href={`mailto:${settings.email}`}
                  className="hover:text-white"
                >
                  {settings.email}
                </a>
              </li>
            )}
            {settings?.phone && (
              <li className="text-slate-300">{settings.phone}</li>
            )}
            {socials.map((soc) => (
              <li key={soc.label}>
                <a
                  href={soc.url!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  {soc.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-400 sm:flex-row sm:px-6 lg:px-8">
          <span>
            © {year} {siteName}. Hak cipta dilindungi.
          </span>
          <Link href="/cari" className="hover:text-white">
            Pencarian Arsip
          </Link>
        </div>
      </div>
    </footer>
  );
}