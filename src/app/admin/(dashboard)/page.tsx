import type { Metadata } from "next";
import Link from "next/link";
import {
  Newspaper,
  FileText,
  Images,
  CalendarDays,
  FileClock,
  Plus,
} from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { formatDateId } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Dashboard Administrator",
};

export default async function AdminDashboardPage() {
  const supabase = await createServerSupabaseClient();

  const [
    newsCountRes,
    articleCountRes,
    galleryCountRes,
    eventCountRes,
    draftPostsRes,
    draftGalleriesRes,
    draftEventsRes,
    recentPostsRes,
  ] = await Promise.all([
    supabase
      .from("posts")
      .select("id", { count: "exact", head: true })
      .eq("type", "news"),
    supabase
      .from("posts")
      .select("id", { count: "exact", head: true })
      .eq("type", "article"),
    supabase.from("galleries").select("id", { count: "exact", head: true }),
    supabase.from("events").select("id", { count: "exact", head: true }),
    supabase
      .from("posts")
      .select("id", { count: "exact", head: true })
      .eq("status", "draft"),
    supabase
      .from("galleries")
      .select("id", { count: "exact", head: true })
      .eq("status", "draft"),
    supabase
      .from("events")
      .select("id", { count: "exact", head: true })
      .eq("status", "draft"),
    supabase
      .from("posts")
      .select("id, title, slug, type, status, updated_at")
      .order("updated_at", { ascending: false })
      .limit(8),
  ]);

  const totalDrafts =
    (draftPostsRes.count ?? 0) +
    (draftGalleriesRes.count ?? 0) +
    (draftEventsRes.count ?? 0);

  const stats = [
    {
      label: "Total Berita",
      value: newsCountRes.count ?? 0,
      icon: Newspaper,
      color: "text-[#991B1B] bg-red-50",
    },
    {
      label: "Total Artikel",
      value: articleCountRes.count ?? 0,
      icon: FileText,
      color: "text-[#172554] bg-blue-50",
    },
    {
      label: "Total Galeri",
      value: galleryCountRes.count ?? 0,
      icon: Images,
      color: "text-emerald-700 bg-emerald-50",
    },
    {
      label: "Total Agenda",
      value: eventCountRes.count ?? 0,
      icon: CalendarDays,
      color: "text-amber-700 bg-amber-50",
    },
    {
      label: "Jumlah Draft",
      value: totalDrafts,
      icon: FileClock,
      color: "text-slate-700 bg-slate-100",
    },
  ];

  const recentPosts = recentPostsRes.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#172554]">Ringkasan CMS</h1>
          <p className="text-sm text-slate-600">
            Pantau statistik publikasi dan draft konten SUARA VAY.
          </p>
        </div>
        <Button
          nativeButton={false}
          render={<Link href="/admin/berita/baru" />}
          className="bg-[#991B1B] hover:bg-[#DC2626] text-white"
        >
          <Plus className="mr-2 h-4 w-4" />
          Tulis Berita / Artikel
        </Button>
      </div>

      {/* Cards Statistik */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="border-slate-200 bg-white">
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {item.label}
                  </p>
                  <p className="mt-1 text-2xl font-bold text-[#172554]">
                    {item.value}
                  </p>
                </div>
                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Aktivitas Publikasi Terbaru */}
      <Card className="border-slate-200 bg-white">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base font-bold text-[#172554]">
            Aktivitas Publikasi Terakhir
          </CardTitle>
          <Link
            href="/admin/berita"
            className="text-xs font-semibold text-[#991B1B] hover:underline"
          >
            Kelola semua
          </Link>
        </CardHeader>
        <CardContent>
          {recentPosts.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              Belum ada berita atau artikel yang tercatat.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentPosts.map((post) => (
                <div
                  key={post.id}
                  className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/admin/berita/${post.id}`}
                      className="truncate font-medium text-[#172554] hover:text-[#991B1B]"
                    >
                      {post.title}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {post.type === "news" ? "Berita" : "Artikel"} · Diperbarui{" "}
                      {formatDateId(post.updated_at)}
                    </p>
                  </div>
                  <Badge
                    variant={post.status === "published" ? "default" : "secondary"}
                    className={
                      post.status === "published"
                        ? "bg-emerald-600 text-white hover:bg-emerald-600 w-fit"
                        : "w-fit"
                    }
                  >
                    {post.status === "published" ? "Published" : "Draft"}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}