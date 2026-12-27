"use client";

import { useTransition } from "react";
import Link from "next/link";
import { Pencil, Trash2, Star, Globe, FileClock } from "lucide-react";
import { toast } from "sonner";
import type { Post } from "@/types/database";
import { deletePost, togglePostStatus } from "@/lib/cms/posts-actions";
import { formatDateId } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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

interface PostsTableProps {
  posts: Post[];
}

export function PostsTable({ posts }: PostsTableProps) {
  const [isPending, startTransition] = useTransition();

  function handleToggleStatus(post: Post) {
    const next = post.status === "published" ? "draft" : "published";
    startTransition(async () => {
      const res = await togglePostStatus(post.id, next);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success(
        next === "published"
          ? "Konten berhasil dipublikasikan."
          : "Konten dikembalikan ke draft."
      );
    });
  }

  function handleDelete(post: Post) {
    startTransition(async () => {
      const res = await deletePost(post.id);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success("Konten berhasil dihapus.");
    });
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Judul</TableHead>
            <TableHead>Jenis</TableHead>
            <TableHead>Kategori</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Tanggal</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {posts.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={6}
                className="py-10 text-center text-sm text-slate-500"
              >
                Belum ada berita atau artikel yang sesuai filter.
              </TableCell>
            </TableRow>
          ) : (
            posts.map((post) => (
              <TableRow key={post.id}>
                <TableCell className="max-w-md">
                  <div className="flex items-center gap-2">
                    {post.is_featured && (
                      <Star className="h-4 w-4 shrink-0 fill-amber-400 text-amber-500" />
                    )}
                    <Link
                      href={`/admin/berita/${post.id}`}
                      className="truncate font-semibold text-[#172554] hover:text-[#991B1B]"
                    >
                      {post.title}
                    </Link>
                  </div>
                  <p className="truncate text-xs text-slate-400">/{post.slug}</p>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {post.type === "news" ? "Berita" : "Artikel"}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-slate-600">
                  {post.category?.name || "-"}
                </TableCell>
                <TableCell>
                  <Badge
                    className={
                      post.status === "published"
                        ? "bg-emerald-600 text-white hover:bg-emerald-600"
                        : "bg-slate-200 text-slate-700 hover:bg-slate-200"
                    }
                  >
                    {post.status === "published" ? "Published" : "Draft"}
                  </Badge>
                </TableCell>
                <TableCell className="text-xs text-slate-500">
                  {formatDateId(post.published_at || post.updated_at)}
                </TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isPending}
                      onClick={() => handleToggleStatus(post)}
                      title={
                        post.status === "published"
                          ? "Jadikan Draft"
                          : "Publikasikan"
                      }
                    >
                      {post.status === "published" ? (
                        <FileClock className="h-4 w-4 text-slate-600" />
                      ) : (
                        <Globe className="h-4 w-4 text-emerald-600" />
                      )}
                    </Button>

                    <Button
                      nativeButton={false}
                      render={<Link href={`/admin/berita/${post.id}`} />}
                      variant="ghost"
                      size="sm"
                      aria-label={`Edit ${post.title}`}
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
                            aria-label={`Hapus ${post.title}`}
                          />
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Hapus &ldquo;{post.title}&rdquo;?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            Tindakan ini akan menghapus konten secara permanen
                            dari database.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Batal</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(post)}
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
  );
}