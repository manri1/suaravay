import type { Metadata } from "next";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { SiteSettings } from "@/types/database";
import { SiteSettingsForm } from "@/components/dashboard/SiteSettingsForm";

export const metadata: Metadata = {
  title: "Pengaturan Website",
};

export default async function AdminPengaturanPage() {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("site_settings")
    .select(
      "id, site_name, tagline, logo_url, favicon_url, email, phone, address, facebook_url, instagram_url, twitter_url, youtube_url, updated_at"
    )
    .limit(1)
    .maybeSingle();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#172554]">
          Pengaturan Website
        </h1>
        <p className="text-sm text-slate-600">
          Kelola identitas merek, logo, kontak resmi, dan kanal media sosial
          SUARA VAY.
        </p>
      </div>

      <SiteSettingsForm settings={(data as SiteSettings | null) ?? null} />
    </div>
  );
}