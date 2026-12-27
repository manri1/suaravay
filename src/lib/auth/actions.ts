"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid."),
  password: z.string().min(6, "Password minimal 6 karakter."),
});

export interface AuthActionResult {
  error?: string;
}

export async function loginSuperAdmin(
  formData: FormData
): Promise<AuthActionResult> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || "Data login tidak valid.",
    };
  }

  const supabase = await createServerSupabaseClient();

  const { data: authData, error: authError } =
    await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

  if (authError || !authData.user) {
    return { error: "Email atau password salah." };
  }

  // Verifikasi wajib di server: akun harus terdaftar sebagai super_admin di admin_users
  const { data: adminRow, error: adminError } = await supabase
    .from("admin_users")
    .select("id, role")
    .eq("id", authData.user.id)
    .eq("role", "super_admin")
    .maybeSingle();

  if (adminError || !adminRow) {
    await supabase.auth.signOut();
    return {
      error:
        "Akun ini tidak memiliki hak akses Super Admin untuk masuk ke dashboard.",
    };
  }

  revalidatePath("/admin", "layout");
  redirect("/admin");
}

export async function logoutSuperAdmin(): Promise<void> {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  revalidatePath("/admin", "layout");
  redirect("/admin/login");
}