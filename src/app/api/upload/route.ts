import { NextResponse, type NextRequest } from "next/server";
import { getSuperAdminSession } from "@/lib/auth/require-super-admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_UPLOAD_SIZE_BYTES,
} from "@/lib/validations/cms";

export async function POST(request: NextRequest) {
  const session = await getSuperAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const folder = String(formData.get("folder") || "general").replace(
    /[^a-zA-Z0-9-_]/g,
    ""
  );

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "File tidak ditemukan dalam permintaan." },
      { status: 400 }
    );
  }

  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    )
  ) {
    return NextResponse.json(
      { error: "Format file tidak diizinkan (gunakan JPG, PNG, WebP, atau ICO)." },
      { status: 400 }
    );
  }

  if (file.size <= 0 || file.size > MAX_UPLOAD_SIZE_BYTES) {
    return NextResponse.json(
      { error: "Ukuran file maksimal 5 MB." },
      { status: 400 }
    );
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
  const safeName = `${Date.now()}-${crypto.randomUUID()}.${ext}`;
  const filePath = `${folder}/${safeName}`;

  const supabase = await createServerSupabaseClient();
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await supabase.storage
    .from("suara-vay-media")
    .upload(filePath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json(
      { error: `Gagal mengunggah file: ${uploadError.message}` },
      { status: 500 }
    );
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("suara-vay-media").getPublicUrl(filePath);

  const { data: mediaRecord, error: dbError } = await supabase
    .from("media")
    .insert({
      file_name: file.name,
      file_path: filePath,
      public_url: publicUrl,
      mime_type: file.type,
      file_size: file.size,
      uploaded_by: session.adminProfile.id,
    })
    .select("id, public_url, file_path")
    .single();

  if (dbError) {
    return NextResponse.json(
      { error: `Gagal mencatat metadata media: ${dbError.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({
    id: mediaRecord.id,
    url: mediaRecord.public_url,
    path: mediaRecord.file_path,
  });
}