import "server-only";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function getSuperAdminSession() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  const { data: adminProfile, error: adminError } = await supabase
    .from("admin_users")
    .select("id, email, full_name, avatar_url, bio, role")
    .eq("id", user.id)
    .eq("role", "super_admin")
    .maybeSingle();

  if (adminError || !adminProfile) {
    return null;
  }

  return { user, adminProfile };
}

export async function requireSuperAdmin() {
  const session = await getSuperAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return session;
}