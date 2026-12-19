import { randomUUID } from "node:crypto";
import { createWriteStream } from "node:fs";
import { stat, unlink } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

import { NextResponse } from "next/server";

import { requireAdminUser } from "@/lib/admin/data";
import { deliveryQuery } from "@/lib/delivery/db";
import { hasSameOrigin } from "@/lib/security/request-origin";
import { KV_ALLOWED_EXTENSIONS, KV_MAX_VIDEO_BYTES, kvMimeForExtension, kvVideoPath } from "@/lib/kv/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 3600;

/** Tek video yükler: PUT, ham gövde, ?name=dosya.mp4 */
export async function PUT(request: Request) {
  const user = await requireAdminUser(["admin", "field_operator"]);
  if (!hasSameOrigin(request)) return NextResponse.json({ error: "İstek kaynağı doğrulanamadı." }, { status: 403 });

  const name = new URL(request.url).searchParams.get("name") || "video.mp4";
  const ext = path.extname(name).toLowerCase();
  if (!(KV_ALLOWED_EXTENSIONS as readonly string[]).includes(ext)) {
    return NextResponse.json({ error: "Yalnız video dosyaları (mp4, mov, m4v, webm, 3gp) yüklenebilir." }, { status: 400 });
  }
  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > KV_MAX_VIDEO_BYTES) return NextResponse.json({ error: "Video 2 GB'tan büyük olamaz." }, { status: 413 });
  if (!request.body) return NextResponse.json({ error: "Dosya boş." }, { status: 400 });

  const storedName = `${randomUUID()}${ext}`;
  const target = kvVideoPath(storedName);
  try {
    await pipeline(Readable.fromWeb(request.body as never), createWriteStream(target, { flags: "wx" }));
    const size = (await stat(target)).size;
    if (size === 0 || size > KV_MAX_VIDEO_BYTES) throw new Error("Dosya boyutu geçersiz.");
    const row = (
      await deliveryQuery<{ id: string }>(
        `insert into kv_videos (original_name, stored_name, mime_type, size_bytes, uploaded_by)
         values ($1, $2, $3, $4, $5) returning id::text`,
        [name.slice(0, 200), storedName, kvMimeForExtension(ext), size, user.email],
      )
    ).rows[0];
    return NextResponse.json({ id: row.id });
  } catch (error) {
    await unlink(target).catch(() => undefined);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Yükleme başarısız." }, { status: 500 });
  }
}
