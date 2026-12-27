"use client";

import { useState, useTransition } from "react";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Category } from "@/types/database";
import {
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/lib/cms/categories-actions";
import { slugify } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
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

interface CategoriesManagerProps {
  initialCategories: Category[];
}

export function CategoriesManager({ initialCategories }: CategoriesManagerProps) {
  const [isPending, startTransition] = useTransition();
  const [editing, setEditing] = useState<Category | null>(null);
  const [createName, setCreateName] = useState("");
  const [createSlug, setCreateSlug] = useState("");
  const [editSlug, setEditSlug] = useState("");

  function handleCreate(formData: FormData) {
    startTransition(async () => {
      const res = await createCategory(formData);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success("Kategori berhasil ditambahkan.");
      setCreateName("");
      setCreateSlug("");
    });
  }

  function openEdit(cat: Category) {
    setEditing(cat);
    setEditSlug(cat.slug);
  }

  function handleUpdate(formData: FormData) {
    if (!editing) return;
    startTransition(async () => {
      const res = await updateCategory(editing.id, formData);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success("Kategori berhasil diperbarui.");
      setEditing(null);
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      const res = await deleteCategory(id);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success("Kategori berhasil dihapus.");
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Form Tambah Kategori */}
      <Card className="border-slate-200 bg-white lg:col-span-1 h-fit">
        <CardHeader className="border-b border-slate-100">
          <CardTitle className="text-base font-bold text-[#172554]">
            Tambah Kategori
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-5">
          <form action={handleCreate} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="cat-name" className="text-[#172554]">
                Nama Kategori
              </Label>
              <Input
                id="cat-name"
                name="name"
                value={createName}
                onChange={(e) => {
                  const val = e.target.value;
                  setCreateName(val);
                  setCreateSlug(slugify(val));
                }}
                placeholder="Contoh: Politik & Kebijakan"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cat-slug" className="text-[#172554]">
                Slug URL
              </Label>
              <Input
                id="cat-slug"
                name="slug"
                value={createSlug}
                onChange={(e) => setCreateSlug(slugify(e.target.value))}
                placeholder="politik-kebijakan"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cat-type" className="text-[#172554]">
                Jenis Konten
              </Label>
              <select
                id="cat-type"
                name="type"
                defaultValue="news"
                className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#991B1B] focus:outline-none"
              >
                <option value="news">Berita</option>
                <option value="article">Artikel</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cat-desc" className="text-[#172554]">
                Deskripsi (Opsional)
              </Label>
              <Textarea
                id="cat-desc"
                name="description"
                rows={2}
                placeholder="Keterangan singkat kategori"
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
              Simpan Kategori
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Tabel Kategori */}
      <Card className="border-slate-200 bg-white lg:col-span-2">
        <CardHeader className="border-b border-slate-100">
          <CardTitle className="text-base font-bold text-[#172554]">
            Daftar Kategori ({initialCategories.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Jenis</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {initialCategories.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="py-8 text-center text-sm text-slate-500"
                    >
                      Belum ada kategori. Tambahkan di panel sebelah kiri.
                    </TableCell>
                  </TableRow>
                ) : (
                  initialCategories.map((cat) => (
                    <TableRow key={cat.id}>
                      <TableCell className="font-medium text-[#172554]">
                        {cat.name}
                      </TableCell>
                      <TableCell className="text-xs text-slate-500">
                        {cat.slug}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={cat.type === "news" ? "default" : "secondary"}
                          className={
                            cat.type === "news"
                              ? "bg-[#991B1B] text-white hover:bg-[#991B1B]"
                              : ""
                          }
                        >
                          {cat.type === "news" ? "Berita" : "Artikel"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => openEdit(cat)}
                            aria-label={`Edit ${cat.name}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>

                          <AlertDialog>
                            <AlertDialogTrigger
                              render={
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="text-red-600 hover:text-red-700"
                                  aria-label={`Hapus ${cat.name}`}
                                />
                              }
                            >
                              <Trash2 className="h-4 w-4" />
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  Hapus kategori &ldquo;{cat.name}&rdquo;?
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  Postingan terkait tidak akan terhapus, tetapi
                                  relasi kategorinya akan dikosongkan.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Batal</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(cat.id)}
                                  className="bg-[#DC2626] hover:bg-[#991B1B]"
                                >
                                  Hapus
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Dialog Edit Kategori */}
      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-[#172554]">Edit Kategori</DialogTitle>
          </DialogHeader>
          {editing && (
            <form action={handleUpdate} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="edit-cat-name">Nama Kategori</Label>
                <Input
                  id="edit-cat-name"
                  name="name"
                  defaultValue={editing.name}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-cat-slug">Slug URL</Label>
                <Input
                  id="edit-cat-slug"
                  name="slug"
                  value={editSlug}
                  onChange={(e) => setEditSlug(slugify(e.target.value))}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-cat-type">Jenis Konten</Label>
                <select
                  id="edit-cat-type"
                  name="type"
                  defaultValue={editing.type}
                  className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option value="news">Berita</option>
                  <option value="article">Artikel</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-cat-desc">Deskripsi</Label>
                <Textarea
                  id="edit-cat-desc"
                  name="description"
                  defaultValue={editing.description || ""}
                  rows={2}
                />
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditing(null)}
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={isPending}
                  className="bg-[#991B1B] hover:bg-[#DC2626] text-white"
                >
                  Simpan Perubahan
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}