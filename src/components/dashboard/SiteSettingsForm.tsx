"use client";

import { useTransition } from "react";
import { Save, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { SiteSettings } from "@/types/database";
import { updateSiteSettings } from "@/lib/cms/settings-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ImageUploadField } from "@/components/dashboard/ImageUploadField";

interface SiteSettingsFormProps {
  settings: SiteSettings | null;
}

export function SiteSettingsForm({ settings }: SiteSettingsFormProps) {
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const result = await updateSiteSettings(formData);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Pengaturan website berhasil disimpan.");
    });
  }

  return (
    <form action={handleSubmit} className="space-y-6">
      {/* Identitas Situs */}
      <Card className="border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-100">
          <CardTitle className="text-base font-bold text-[#172554]">
            Identitas Organisasi &amp; Portal
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 pt-5 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="site_name">Nama Website</Label>
            <Input
              id="site_name"
              name="site_name"
              defaultValue={settings?.site_name || "SUARA VAY"}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tagline">Tagline / Slogan</Label>
            <Input
              id="tagline"
              name="tagline"
              defaultValue={
                settings?.tagline || "Informasi, Inspirasi, dan Aspirasi."
              }
              required
            />
          </div>

          <div className="pt-1">
            <ImageUploadField
              label="Logo Organisasi"
              name="logo_url"
              defaultValue={settings?.logo_url}
              folder="branding"
            />
          </div>

          <div className="pt-1">
            <ImageUploadField
              label="Favicon (ICO / PNG / WebP)"
              name="favicon_url"
              defaultValue={settings?.favicon_url}
              folder="branding"
            />
          </div>
        </CardContent>
      </Card>

      {/* Kontak Resmi */}
      <Card className="border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-100">
          <CardTitle className="text-base font-bold text-[#172554]">
            Kontak &amp; Sekretariat
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 pt-5 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email Resmi</Label>
            <Input
              id="email"
              name="email"
              type="email"
              defaultValue={settings?.email || ""}
              placeholder="redaksi@suaravay.org"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phone">Nomor Telepon / WhatsApp</Label>
            <Input
              id="phone"
              name="phone"
              defaultValue={settings?.phone || ""}
              placeholder="+62 812-xxxx-xxxx"
            />
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="address">Alamat Sekretariat</Label>
            <Textarea
              id="address"
              name="address"
              rows={2}
              defaultValue={settings?.address || ""}
              placeholder="Alamat lengkap kantor atau sekretariat SUARA VAY"
            />
          </div>
        </CardContent>
      </Card>

      {/* Media Sosial */}
      <Card className="border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-100">
          <CardTitle className="text-base font-bold text-[#172554]">
            Tautan Media Sosial
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 pt-5 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="facebook_url">Facebook</Label>
            <Input
              id="facebook_url"
              name="facebook_url"
              type="url"
              defaultValue={settings?.facebook_url || ""}
              placeholder="https://facebook.com/..."
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="instagram_url">Instagram</Label>
            <Input
              id="instagram_url"
              name="instagram_url"
              type="url"
              defaultValue={settings?.instagram_url || ""}
              placeholder="https://instagram.com/..."
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="twitter_url">X / Twitter</Label>
            <Input
              id="twitter_url"
              name="twitter_url"
              type="url"
              defaultValue={settings?.twitter_url || ""}
              placeholder="https://x.com/..."
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="youtube_url">YouTube</Label>
            <Input
              id="youtube_url"
              name="youtube_url"
              type="url"
              defaultValue={settings?.youtube_url || ""}
              placeholder="https://youtube.com/@..."
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={isPending}
          className="bg-[#991B1B] hover:bg-[#DC2626] text-white"
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Menyimpan...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Simpan Pengaturan
            </>
          )}
        </Button>
      </div>
    </form>
  );
}