"use client";

import { useTransition } from "react";
import { Save, KeyRound, ShieldCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  updateAdminPassword,
  updateAdminProfile,
} from "@/lib/cms/account-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ImageUploadField } from "@/components/dashboard/ImageUploadField";

interface AdminAccountFormProps {
  profile: {
    id: string;
    email: string;
    full_name: string;
    avatar_url: string | null;
    bio: string | null;
    role: string;
  };
}

export function AdminAccountForm({ profile }: AdminAccountFormProps) {
  const [isProfilePending, startProfileTransition] = useTransition();
  const [isPasswordPending, startPasswordTransition] = useTransition();

  function handleProfileSubmit(formData: FormData) {
    startProfileTransition(async () => {
      const res = await updateAdminProfile(formData);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success("Profil Super Admin berhasil diperbarui.");
    });
  }

  function handlePasswordSubmit(formData: FormData) {
    startPasswordTransition(async () => {
      const res = await updateAdminPassword(formData);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success("Kata sandi berhasil diperbarui.");
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Profil Super Admin */}
      <Card className="border-slate-200 bg-white lg:col-span-2">
        <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100">
          <CardTitle className="text-base font-bold text-[#172554]">
            Informasi Profil
          </CardTitle>
          <Badge className="bg-[#172554] text-white hover:bg-[#172554] gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-[#DC2626]" />
            Super Admin
          </Badge>
        </CardHeader>
        <CardContent className="pt-5">
          <form action={handleProfileSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="full_name">Nama Lengkap</Label>
                <Input
                  id="full_name"
                  name="full_name"
                  defaultValue={profile.full_name}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email">Email Login</Label>
                <Input
                  id="email"
                  value={profile.email}
                  disabled
                  className="bg-slate-50 text-slate-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bio">Bio Singkat</Label>
              <Textarea
                id="bio"
                name="bio"
                rows={3}
                defaultValue={profile.bio || ""}
                placeholder="Catatan redaksi atau jabatan administrator"
              />
            </div>

            <ImageUploadField
              label="Foto Avatar"
              name="avatar_url"
              defaultValue={profile.avatar_url}
              folder="avatars"
            />

            <div className="flex justify-end pt-2">
              <Button
                type="submit"
                disabled={isProfilePending}
                className="bg-[#991B1B] hover:bg-[#DC2626] text-white"
              >
                {isProfilePending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Simpan Profil
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Ganti Kata Sandi */}
      <Card className="border-slate-200 bg-white h-fit">
        <CardHeader className="border-b border-slate-100">
          <CardTitle className="flex items-center gap-2 text-base font-bold text-[#172554]">
            <KeyRound className="h-4 w-4 text-[#991B1B]" />
            Ganti Kata Sandi
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-5">
          <form action={handlePasswordSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="password">Kata Sandi Baru</Label>
              <Input
                id="password"
                name="password"
                type="password"
                minLength={8}
                required
                placeholder="Minimal 8 karakter"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirm_password">Konfirmasi Kata Sandi</Label>
              <Input
                id="confirm_password"
                name="confirm_password"
                type="password"
                minLength={8}
                required
                placeholder="Ulangi kata sandi baru"
              />
            </div>

            <p className="text-xs text-slate-500">
              Kebijakan singleton Super Admin tetap aktif; penambahan akun admin
              baru tidak tersedia di antarmuka.
            </p>

            <Button
              type="submit"
              disabled={isPasswordPending}
              className="w-full bg-[#172554] hover:bg-[#991B1B] text-white"
            >
              {isPasswordPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Perbarui Kata Sandi
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}