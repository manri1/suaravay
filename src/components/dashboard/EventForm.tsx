"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { EventItem } from "@/types/database";
import { createEvent, updateEvent } from "@/lib/cms/events-actions";
import { slugify } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ImageUploadField } from "@/components/dashboard/ImageUploadField";
import { RichTextEditor } from "@/components/dashboard/RichTextEditor";

function toDatetimeLocalValue(iso?: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

interface EventFormProps {
  initialEvent?: EventItem | null;
}

export function EventForm({ initialEvent }: EventFormProps) {
  const [title, setTitle] = useState(initialEvent?.title || "");
  const [slug, setSlug] = useState(initialEvent?.slug || "");
  const [slugEdited, setSlugEdited] = useState(Boolean(initialEvent?.slug));
  const [description, setDescription] = useState(
    initialEvent?.description || ""
  );
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    formData.set("slug", slugify(slug || title));
    formData.set("description", description);

    startTransition(async () => {
      const res = initialEvent
        ? await updateEvent(initialEvent.id, formData)
        : await createEvent(formData);

      if (res?.error) {
        toast.error(res.error);
      }
    });
  }

  return (
    <form action={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          nativeButton={false}
          render={<Link href="/admin/agenda" />}
          variant="outline"
          size="sm"
        >
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          Kembali ke Daftar Agenda
        </Button>

        <Button
          type="submit"
          disabled={isPending}
          className="bg-[#991B1B] hover:bg-[#DC2626] text-white"
        >
          {isPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          {initialEvent ? "Simpan Perubahan" : "Simpan Agenda"}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="border-slate-200 bg-white">
            <CardHeader className="border-b border-slate-100">
              <CardTitle className="text-base font-bold text-[#172554]">
                Informasi Kegiatan
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-5">
              <div className="space-y-1.5">
                <Label htmlFor="title">Nama / Judul Agenda</Label>
                <Input
                  id="title"
                  name="title"
                  value={title}
                  onChange={(e) => {
                    const val = e.target.value;
                    setTitle(val);
                    if (!slugEdited) setSlug(slugify(val));
                  }}
                  placeholder="Seminar Publik SUARA VAY 2026"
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
                  placeholder="seminar-publik-suara-vay-2026"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="location">Lokasi / Tempat</Label>
                <Input
                  id="location"
                  name="location"
                  defaultValue={initialEvent?.location || ""}
                  placeholder="Aula Utama / Zoom Meeting"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label>Deskripsi Kegiatan</Label>
                <RichTextEditor
                  name="description"
                  value={description}
                  onChange={setDescription}
                  placeholder="Tuliskan susunan acara, narasumber, dan informasi pendaftaran..."
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-slate-200 bg-white">
            <CardHeader className="border-b border-slate-100">
              <CardTitle className="text-base font-bold text-[#172554]">
                Jadwal &amp; Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-5">
              <div className="space-y-1.5">
                <Label htmlFor="start_date">Tanggal &amp; Jam Mulai</Label>
                <Input
                  id="start_date"
                  name="start_date"
                  type="datetime-local"
                  defaultValue={toDatetimeLocalValue(initialEvent?.start_date)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="end_date">Tanggal &amp; Jam Selesai</Label>
                <Input
                  id="end_date"
                  name="end_date"
                  type="datetime-local"
                  defaultValue={toDatetimeLocalValue(initialEvent?.end_date)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="status">Status Publikasi</Label>
                <select
                  id="status"
                  name="status"
                  defaultValue={initialEvent?.status || "draft"}
                  className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 bg-white">
            <CardHeader className="border-b border-slate-100">
              <CardTitle className="text-base font-bold text-[#172554]">
                Poster / Banner
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-5">
              <ImageUploadField
                label="Gambar Agenda"
                name="featured_image"
                defaultValue={initialEvent?.featured_image}
                folder="events"
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}