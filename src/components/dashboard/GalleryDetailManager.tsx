"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Plus, Trash2, Video, Image as ImageIcon, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Gallery, GalleryItem } from "@/types/database";
import {
  addGalleryItem,
  deleteGalleryItem,
  updateGallery,
} from "@/lib/cms/galleries-actions";
import { slugify } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ImageUploadField } from "@/components/dashboard/ImageUploadField";

interface GalleryDetailManagerProps {
  gallery: Gallery;
  initialItems: GalleryItem[];
}

export function GalleryDetailManager({
  gallery,
  initialItems,
}: GalleryDetailManagerProps) {
  const [itemType, setItemType] = useState<"image" | "video">("image");
  const [isPending, startTransition] = useTransition();

  function handleUpdateGallery(formData: FormData) {
    formData.set("slug", slugify(String(formData.get("slug") || gallery.slug)));
    startTransition(async () => {
      const res = await updateGallery(gallery.id, formData);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success("Informasi album diperbarui.");
    });
  }

  function handleAddItem(formData: FormData) {
    formData.set("gallery_id", gallery.id);
    formData.set("type", itemType);
    startTransition(async () => {
      const res = await addGalleryItem(formData);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success("Item media ditambahkan ke album.");
    });
  }

  function handleDeleteItem(itemId: string) {
    startTransition(async () => {
      const res = await deleteGalleryItem(itemId, gallery.id);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success("Item media dihapus.");
    });
  }

  return (
    <div className="space-y-6">
      <Button
        nativeButton={false}
        render={<Link href="/admin/galeri" />}
        variant="outline"
        size="sm"
      >
        <ArrowLeft className="mr-1.5 h-4 w-4" />
        Kembali ke Daftar Album
      </Button>

      {/* Edit Meta Album */}
      <Card className="border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-100">
          <CardTitle className="text-base font-bold text-[#172554]">
            Pengaturan Album
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-5">
          <form action={handleUpdateGallery} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="edit-gal-title">Judul</Label>
                <Input
                  id="edit-gal-title"
                  name="title"
                  defaultValue={gallery.title}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-gal-slug">Slug</Label>
                <Input
                  id="edit-gal-slug"
                  name="slug"
                  defaultValue={gallery.slug}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-gal-status">Status</Label>
                <select
                  id="edit-gal-status"
                  name="status"
                  defaultValue={gallery.status}
                  className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-gal-desc">Deskripsi</Label>
              <Textarea
                id="edit-gal-desc"
                name="description"
                defaultValue={gallery.description || ""}
                rows={2}
              />
            </div>

            <ImageUploadField
              label="Cover Album"
              name="cover_image"
              defaultValue={gallery.cover_image}
              folder="galleries"
            />

            <Button
              type="submit"
              disabled={isPending}
              className="bg-[#172554] hover:bg-[#991B1B] text-white"
            >
              Simpan Perubahan Album
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Tambah Item & Daftar Item */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border-slate-200 bg-white lg:col-span-1 h-fit">
          <CardHeader className="border-b border-slate-100">
            <CardTitle className="text-base font-bold text-[#172554]">
              Tambah Foto / Video YouTube
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-5">
            <form action={handleAddItem} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="item-type">Tipe Media</Label>
                <select
                  id="item-type"
                  value={itemType}
                  onChange={(e) =>
                    setItemType(e.target.value === "video" ? "video" : "image")
                  }
                  className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="image">Foto (Upload / URL)</option>
                  <option value="video">Video YouTube</option>
                </select>
              </div>

              {itemType === "image" ? (
                <ImageUploadField
                  label="File Foto"
                  name="media_url"
                  folder={`galleries/${gallery.slug}`}
                />
              ) : (
                <div className="space-y-1.5">
                  <Label htmlFor="yt-url">URL Video YouTube</Label>
                  <Input
                    id="yt-url"
                    name="media_url"
                    placeholder="https://www.youtube.com/watch?v=..."
                    required
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="item-title">Judul (Opsional)</Label>
                <Input id="item-title" name="title" />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="item-caption">Keterangan (Opsional)</Label>
                <Input id="item-caption" name="caption" />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="item-order">Urutan (Sort Order)</Label>
                <Input
                  id="item-order"
                  name="sort_order"
                  type="number"
                  min={0}
                  defaultValue={initialItems.length}
                />
              </div>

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
                Tambahkan ke Album
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2 h-fit">
          {initialItems.length === 0 ? (
            <Card className="border-slate-200 bg-white sm:col-span-2">
              <CardContent className="py-10 text-center text-sm text-slate-500">
                Album ini belum memiliki foto atau video.
              </CardContent>
            </Card>
          ) : (
            initialItems.map((item) => (
              <Card
                key={item.id}
                className="overflow-hidden border-slate-200 bg-white"
              >
                <div className="relative h-40 w-full bg-[#F3F4F6]">
                  <Image
                    src={item.thumbnail_url || item.media_url}
                    alt={item.title || "Item galeri"}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
                <CardContent className="p-3.5 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-[#991B1B]">
                      {item.type === "video" ? (
                        <Video className="h-3.5 w-3.5" />
                      ) : (
                        <ImageIcon className="h-3.5 w-3.5" />
                      )}
                      <span>{item.type === "video" ? "YouTube" : "Foto"}</span>
                      <span className="text-slate-400">#{item.sort_order}</span>
                    </div>
                    <p className="truncate text-sm font-semibold text-[#172554]">
                      {item.title || item.caption || "Tanpa judul"}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isPending}
                    onClick={() => handleDeleteItem(item.id)}
                    className="text-red-600 hover:text-red-700 shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}