import type { Metadata } from "next";
import { requireSuperAdmin } from "@/lib/auth/require-super-admin";
import { AdminAccountForm } from "@/components/dashboard/AdminAccountForm";

export const metadata: Metadata = {
  title: "Profil Administrator",
};

export default async function AdminAkunPage() {
  const { adminProfile } = await requireSuperAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#172554]">
          Profil Administrator
        </h1>
        <p className="text-sm text-slate-600">
          Kelola identitas akun dan keamanan kata sandi Super Admin SUARA VAY.
        </p>
      </div>

      <AdminAccountForm profile={adminProfile} />
    </div>
  );
}