import { randomUUID } from "node:crypto";
import path from "node:path";

import { NextResponse } from "next/server";

import { requireAdminUser } from "@/lib/admin/data";
import { hasSameOrigin } from "@/lib/security/request-origin";
import { KV_ALLOWED_EXTENSIONS, KV_MAX_VIDEO_BYTES, kvMimeForExtension, kvPresignUpload, kvStorageMode } from "@/lib/kv/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Yükleme başlatır. S3 modunda tarayıcı dosyayı doğrudan depoya gönderir (sunucumuz yüklenmez). */
export async function POST(request: Request) {
  await requireAdminUser(["admin", "field_operator"]);
  if (!hasSameOrigin(request)) return NextResponse.json({ error: "İstek kaynağı doğrulanamadı." }, { status: 403 });

  const body = (await request.json().catch(() => null)) as { name?: string; size?: number } | null;
  const name = String(body?.name || "video.mp4");
  const size = Number(body?.size || 0);
  const ext = path.extname(name).toLowerCase();
  if (!(KV_ALLOWED_EXTENSIONS as readonly string[]).includes(ext)) {
    return NextResponse.json({ error: "Yalnız video dosyaları (mp4, mov, m4v, webm, 3gp) yüklenebilir." }, { status: 400 });
  }
  if (size <= 0 || size > KV_MAX_VIDEO_BYTES) return NextResponse.json({ error: "Video boyutu geçersiz (en fazla 2 GB)." }, { status: 400 });

  if (kvStorageMode() === "local") return NextResponse.json({ mode: "local" });

  const key = `videos/${new Date().toISOString().slice(0, 10)}/${randomUUID()}${ext}`;
  const contentType = kvMimeForExtension(ext);
  return NextResponse.json({ mode: "s3", key, contentType, uploadUrl: await kvPresignUpload(key, contentType) });
}
