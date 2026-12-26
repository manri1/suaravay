import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { SiteSettings } from "@/types/database";
import { PublicNavbar } from "@/components/public/PublicNavbar";
import { PublicFooter } from "@/components/public/PublicFooter";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("site_settings")
    .select(
      "id, site_name, tagline, logo_url, favicon_url, email, phone, address, facebook_url, instagram_url, twitter_url, youtube_url, updated_at"
    )
    .limit(1)
    .maybeSingle();

  const settings = (data as SiteSettings | null) ?? null;

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#111827]">
      <PublicNavbar
        siteName={settings?.site_name || "SUARA VAY"}
        tagline={settings?.tagline || "Informasi, Inspirasi, dan Aspirasi."}
        logoUrl={settings?.logo_url}
      />
      <main className="flex-1">{children}</main>
      <PublicFooter settings={settings} />
    </div>
  );
}