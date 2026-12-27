import { requireSuperAdmin } from "@/lib/auth/require-super-admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/dashboard/AdminShell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { adminProfile } = await requireSuperAdmin();
  const supabase = await createServerSupabaseClient();

  const { data: settings } = await supabase
    .from("site_settings")
    .select("site_name")
    .limit(1)
    .maybeSingle();

  return (
    <AdminShell
      adminName={adminProfile.full_name}
      adminEmail={adminProfile.email}
      siteName={settings?.site_name || "SUARA VAY"}
    >
      {children}
    </AdminShell>
  );
}