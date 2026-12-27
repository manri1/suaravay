"use client";

import { useTransition } from "react";
import Link from "next/link";
import { Pencil, Trash2, MapPin, Calendar } from "lucide-react";
import { toast } from "sonner";
import type { EventItem } from "@/types/database";
import { deleteEvent } from "@/lib/cms/events-actions";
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

interface EventsTableProps {
  events: EventItem[];
}

export function EventsTable({ events }: EventsTableProps) {
  const [isPending, startTransition] = useTransition();

  function handleDelete(id: string) {
    startTransition(async () => {
      const res = await deleteEvent(id);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success("Agenda berhasil dihapus.");
    });
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Agenda</TableHead>
            <TableHead>Lokasi</TableHead>
            <TableHead>Jadwal</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {events.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={5}
                className="py-10 text-center text-sm text-slate-500"
              >
                Belum ada agenda kegiatan yang tercatat.
              </TableCell>
            </TableRow>
          ) : (
            events.map((ev) => (
              <TableRow key={ev.id}>
                <TableCell>
                  <Link
                    href={`/admin/agenda/${ev.id}`}
                    className="font-semibold text-[#172554] hover:text-[#991B1B]"
                  >
                    {ev.title}
                  </Link>
                  <p className="text-xs text-slate-400">/{ev.slug}</p>
                </TableCell>
                <TableCell className="text-sm text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {ev.location}
                  </span>
                </TableCell>
                <TableCell className="text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    {formatDateId(ev.start_date)}
                  </span>
                </TableCell>
                <TableCell>
                  <Badge
                    className={
                      ev.status === "published"
                        ? "bg-emerald-600 text-white hover:bg-emerald-600"
                        : "bg-slate-200 text-slate-700 hover:bg-slate-200"
                    }
                  >
                    {ev.status === "published" ? "Published" : "Draft"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex items-center gap-1">
                    <Button
                      nativeButton={false}
                      render={<Link href={`/admin/agenda/${ev.id}`} />}
                      variant="ghost"
                      size="sm"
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
                            disabled={isPending}
                            className="text-red-600 hover:text-red-700"
                          />
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Hapus agenda &ldquo;{ev.title}&rdquo;?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            Agenda akan dihapus permanen dari database.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Batal</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(ev.id)}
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