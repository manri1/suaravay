import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck, ArrowLeft } from "lucide-react";
import { getSuperAdminSession } from "@/lib/auth/require-super-admin";
import { LoginForm } from "@/components/dashboard/LoginForm";

export const metadata: Metadata = {
  title: "Login Administrator",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const session = await getSuperAdminSession();
  if (session) {
    redirect("/admin");
  }

  return (
    <div className="min-h-screen bg-[#F3F4F6] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {/* Header identitas SUARA VAY */}
        <div className="bg-[#172554] px-7 py-6 text-white">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-red-100 mb-3">
            <ShieldCheck className="h-3.5 w-3.5 text-[#DC2626]" />
            Akses Terbatas — Super Admin
          </div>
          <h1 className="text-2xl font-bold tracking-tight">SUARA VAY</h1>
          <p className="mt-1 text-sm text-slate-300">
            Informasi, Inspirasi, dan Aspirasi — Panel Manajemen Konten
          </p>
        </div>

        {/* Form Login */}
        <div className="p-7">
          <LoginForm />

          <div className="mt-6 border-t border-slate-100 pt-4 flex items-center justify-between text-xs text-slate-500">
            <span>Registrasi publik dinonaktifkan.</span>
            <Link
              href="/"
              className="inline-flex items-center gap-1 font-medium text-[#172554] hover:text-[#991B1B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Situs
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}