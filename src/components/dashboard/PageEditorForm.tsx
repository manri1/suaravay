"use client";

import { useState, useTransition } from "react";
import { Save, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { PageContent } from "@/types/database";
import { upsertPageContent } from "@/lib/cms/pages-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ImageUploadField } from "@/components/dashboard/ImageUploadField";
import { RichTextEditor } from "@/components/dashboard/RichTextEditor";

interface PageEditorFormProps {
  page: PageContent;
}

export function PageEditorForm({ page }: PageEditorFormProps) {
  const [content, setContent] = useState(page.content || "");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    formData.set("slug", page.slug);
    formData.set("content", content);

    startTransition(async () => {
      const result = await upsertPageContent(formData);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success(`Bagian "${page.title}" berhasil disimpan.`);
    });
  }

  return (
    <Card className="border-slate-200 bg-white">
      <CardHeader className="border-b border-slate-100">
        <CardTitle className="text-lg font-bold text-[#172554]">
          Edit {page.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <form action={handleSubmit} className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor={`title-${page.slug}`} className="text-[#172554]">
                Judul Bagian
              </Label>
              <Input
                id={`title-${page.slug}`}
                name="title"
                defaultValue={page.title}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`seo-${page.slug}`} className="text-[#172554]">
                SEO Title (Opsional)
              </Label>
              <Input
                id={`seo-${page.slug}`}
                name="seo_title"
                defaultValue={page.seo_title || ""}
                placeholder="Maks. 70 karakter"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor={`meta-${page.slug}`} className="text-[#172554]">
              Meta Description (Opsional)
            </Label>
            <Textarea
              id={`meta-${page.slug}`}
              name="meta_description"
              defaultValue={page.meta_description || ""}
              rows={2}
              placeholder="Ringkasan singkat untuk mesin pencari"
            />
          </div>

          <ImageUploadField
            label="Foto Pendukung / Ilustrasi"
            name="featured_image"
            defaultValue={page.featured_image}
            folder={`pages/${page.slug}`}
          />

          <div className="space-y-2">
            <Label className="text-[#172554]">Konten (Rich Text)</Label>
            <RichTextEditor
              name="content"
              value={content}
              onChange={setContent}
              placeholder={`Tulis konten ${page.title.toLowerCase()} organisasi...`}
            />
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={isPending}
              className="bg-[#991B1B] hover:bg-[#DC2626] text-white"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Simpan {page.title}
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}