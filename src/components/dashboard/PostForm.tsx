"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Save, Send, ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Category, Post } from "@/types/database";
import { createPost, updatePost } from "@/lib/cms/posts-actions";
import { slugify } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ImageUploadField } from "@/components/dashboard/ImageUploadField";
import { RichTextEditor } from "@/components/dashboard/RichTextEditor";

interface PostFormProps {
  categories: Category[];
  initialPost?: Post | null;
}

export function PostForm({ categories, initialPost }: PostFormProps) {
  const [title, setTitle] = useState(initialPost?.title || "");
  const [slug, setSlug] = useState(initialPost?.slug || "");
  const [slugEdited, setSlugEdited] = useState(Boolean(initialPost?.slug));
  const [type, setType] = useState<"news" | "article">(
    initialPost?.type || "news"
  );
  const [content, setContent] = useState(initialPost?.content || "");
  const [isFeatured, setIsFeatured] = useState(
    Boolean(initialPost?.is_featured)
  );
  const [isPending, startTransition] = useTransition();

  const filteredCategories = categories.filter((c) => c.type === type);

  function handleSubmit(formData: FormData, status: "draft" | "published") {
    formData.set("slug", slugify(slug || title));
    formData.set("content", content);
    formData.set("status", status);
    formData.set("is_featured", String(isFeatured));

    startTransition(async () => {
      const res = initialPost
        ? await updatePost(initialPost.id, formData)
        : await createPost(formData);

      if (res?.error) {
        toast.error(res.error);
      }
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const submitter = (e.nativeEvent as SubmitEvent)
          .submitter as HTMLButtonElement | null;
        const status =
          submitter?.dataset.status === "published" ? "published" : "draft";
        handleSubmit(formData, status);
      }}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          nativeButton={false}
          render={<Link href="/admin/berita" />}
          variant="outline"
          size="sm"
        >
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          Kembali ke Daftar
        </Button>

        <div className="flex items-center gap-2">
          <Button
            type="submit"
            variant="outline"
            data-status="draft"
            disabled={isPending}
          >
            {isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            Simpan Draft
          </Button>
          <Button
            type="submit"
            data-status="published"
            disabled={isPending}
            className="bg-[#991B1B] hover:bg-[#DC2626] text-white"
          >
            {isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Send className="mr-2 h-4 w-4" />
            )}
            Publikasikan
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Kolom Utama */}
        <div className="space-y-6 lg:col-span-2">
          <Card className="border-slate-200 bg-white">
            <CardHeader className="border-b border-slate-100">
              <CardTitle className="text-base font-bold text-[#172554]">
                Konten Utama
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-5">
              <div className="space-y-1.5">
                <Label htmlFor="title">Judul</Label>
                <Input
                  id="title"
                  name="title"
                  value={title}
                  onChange={(e) => {
                    const val = e.target.value;
                    setTitle(val);
                    if (!slugEdited) setSlug(slugify(val));
                  }}
                  placeholder="Masukkan judul berita atau artikel"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="slug">Slug URL</Label>
                <Input
                  id="slug"
                  name="slug"
                  value={slug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    setSlug(slugify(e.target.value));
                  }}
                  placeholder="judul-berita-seo-friendly"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="excerpt">Ringkasan (Excerpt)</Label>
                <Textarea
                  id="excerpt"
                  name="excerpt"
                  defaultValue={initialPost?.excerpt || ""}
                  rows={3}
                  placeholder="Ringkasan singkat yang tampil di kartu daftar berita"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Isi Konten (Rich Text)</Label>
                <RichTextEditor
                  name="content"
                  value={content}
                  onChange={setContent}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 bg-white">
            <CardHeader className="border-b border-slate-100">
              <CardTitle className="text-base font-bold text-[#172554]">
                Optimasi SEO
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-5">
              <div className="space-y-1.5">
                <Label htmlFor="seo_title">SEO Title</Label>
                <Input
                  id="seo_title"
                  name="seo_title"
                  defaultValue={initialPost?.seo_title || ""}
                  placeholder="Maks. 70 karakter"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="meta_description">Meta Description</Label>
                <Textarea
                  id="meta_description"
                  name="meta_description"
                  defaultValue={initialPost?.meta_description || ""}
                  rows={2}
                  placeholder="Deskripsi singkat untuk hasil pencarian"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Pengaturan Post */}
        <div className="space-y-6">
          <Card className="border-slate-200 bg-white">
            <CardHeader className="border-b border-slate-100">
              <CardTitle className="text-base font-bold text-[#172554]">
                Klasifikasi &amp; Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-5">
              <div className="space-y-1.5">
                <Label htmlFor="type">Jenis Publikasi</Label>
                <select
                  id="type"
                  name="type"
                  value={type}
                  onChange={(e) =>
                    setType(e.target.value === "article" ? "article" : "news")
                  }
                  className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option value="news">Berita</option>
                  <option value="article">Artikel</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="category_id">Kategori</Label>
                <select
                  id="category_id"
                  name="category_id"
                  defaultValue={initialPost?.category_id || ""}
                  className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option value="">Tanpa Kategori</option>
                  {filteredCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex items-center gap-2.5 pt-1 text-sm font-medium text-[#172554] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-[#991B1B]"
                />
                <span>Tandai sebagai Berita / Artikel Unggulan</span>
              </label>
            </CardContent>
          </Card>

          <Card className="border-slate-200 bg-white">
            <CardHeader className="border-b border-slate-100">
              <CardTitle className="text-base font-bold text-[#172554]">
                Foto Utama
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-5">
              <ImageUploadField
                label="Thumbnail / Cover"
                name="featured_image"
                defaultValue={initialPost?.featured_image}
                folder="posts"
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}