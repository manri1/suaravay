"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Trash2, FolderOpen, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Gallery } from "@/types/database";
import { createGallery, deleteGallery } from "@/lib/cms/galleries-actions";
import { slugify } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ImageUploadField } from "@/components/dashboard/ImageUploadField";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface GalleriesManagerProps {
  initialGalleries: Gallery[];
}

export function GalleriesManager({ initialGalleries }: GalleriesManagerProps) {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleCreate(formData: FormData) {
    formData.set("slug", slugify(slug || title));
    startTransition(async () => {
      const res = await createGallery(formData);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success("Album galeri berhasil dibuat.");
      setTitle("");
      setSlug("");
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      const res = await deleteGallery(id);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success("Album galeri berhasil dihapus.");
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Form Buat Album */}
      <Card className="border-slate-200 bg-white lg:col-span-1 h-fit">
        <CardHeader className="border-b border-slate-100">
          <CardTitle className="text-base font-bold text-[#172554]">
            Buat Album Baru
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-5">
          <form action={handleCreate} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="gal-title">Judul Album</Label>
              <Input
                id="gal-title"
                name="title"
                value={title}
                onChange={(e) => {
                  const v = e.target.value;
                  setTitle(v);
                  setSlug(slugify(v));
                }}
                placeholder="Dokumentasi Rakerda 2026"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="gal-slug">Slug URL</Label>
              <Input
                id="gal-slug"
                name="slug"
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                placeholder="dokumentasi-rakerda-2026"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="gal-status">Status</Label>
              <select
                id="gal-status"
                name="status"
                defaultValue="draft"
                className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="gal-desc">Deskripsi</Label>
              <Textarea
                id="gal-desc"
                name="description"
                rows={2}
                placeholder="Ringkasan album dokumentasi"
              />
            </div>

            <ImageUploadField
              label="Cover Album"
              name="cover_image"
              folder="galleries"
            />

            <Button
              type="submit"
              disabled={isPending}
              className="w-full bg-[#991B1B] hover:bg-[#DC2626] text-white"
            >
              {isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Plus className="mr-2 h-4 w-4" />
              )}
              Simpan Album
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Daftar Album */}
      <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2 h-fit">
        {initialGalleries.length === 0 ? (
          <Card className="border-slate-200 bg-white sm:col-span-2">
            <CardContent className="py-10 text-center text-sm text-slate-500">
              Belum ada album galeri. Buat album baru di panel kiri.
            </CardContent>
          </Card>
        ) : (
          initialGalleries.map((gal) => (
            <Card
              key={gal.id}
              className="overflow-hidden border-slate-200 bg-white flex flex-col"
            >
              <div className="relative h-40 w-full bg-[#F3F4F6]">
                {gal.cover_image ? (
                  <Image
                    src={gal.cover_image}
                    alt={gal.title}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-slate-400">
                    Tanpa Cover
                  </div>
                )}
              </div>

              <CardContent className="flex flex-1 flex-col justify-between p-4 space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      className={
                        gal.status === "published"
                          ? "bg-emerald-600 text-white hover:bg-emerald-600"
                          : "bg-slate-200 text-slate-700 hover:bg-slate-200"
                      }
                    >
                      {gal.status === "published" ? "Published" : "Draft"}
                    </Badge>
                    <span className="text-xs text-slate-400">/{gal.slug}</span>
                  </div>
                  <h3 className="font-bold text-[#172554] line-clamp-1">
                    {gal.title}
                  </h3>
                  {gal.description && (
                    <p className="text-xs text-slate-600 line-clamp-2">
                      {gal.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <Button
                    nativeButton={false}
                    render={<Link href={`/admin/galeri/${gal.id}`} />}
                    variant="outline"
                    size="sm"
                  >
                    <FolderOpen className="mr-1.5 h-3.5 w-3.5" />
                    Kelola Item
                  </Button>

                  <AlertDialog>
                    <AlertDialogTrigger
                      render={
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-700"
                        />
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>
                          Hapus album &ldquo;{gal.title}&rdquo;?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                          Semua foto dan video di dalam album ini juga akan
                          terhapus.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(gal.id)}
                          className="bg-[#DC2626] hover:bg-[#991B1B]"
                        >
                          Hapus
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}