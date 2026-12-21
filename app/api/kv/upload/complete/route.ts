import path from "node:path";

import { NextResponse } from "next/server";

import { requireAdminUser } from "@/lib/admin/data";
import { deliveryQuery } from "@/lib/delivery/db";
import { ensureKvSchema } from "@/lib/kv/schema";
import { hasSameOrigin } from "@/lib/security/request-origin";
import { KV_MAX_VIDEO_BYTES, kvHeadObject, kvMimeForExtension, kvStorageMode } from "@/lib/kv/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** S3 yüklemesi bittikten sonra kaydı oluşturur; dosyanın gerçekten depoda olduğunu doğrular. */
export async function POST(request: Request) {
  const user = await requireAdminUser(["admin", "field_operator"]);
  if (!hasSameOrigin(request)) return NextResponse.json({ error: "İstek kaynağı doğrulanamadı." }, { status: 403 });
  if (kvStorageMode() !== "s3") return NextResponse.json({ error: "Harici depolama kapalı." }, { status: 400 });

  const body = (await request.json().catch(() => null)) as { key?: string; name?: string; title?: string } | null;
  const key = String(body?.key || "");
  if (!/^videos\/\d{4}-\d{2}-\d{2}\/[a-f0-9-]{36}\.[a-z0-9]{2,4}$/.test(key)) return NextResponse.json({ error: "Geçersiz anahtar." }, { status: 400 });
  try {
    await ensureKvSchema();
    const { size } = await kvHeadObject(key);
    if (size <= 0 || size > KV_MAX_VIDEO_BYTES) return NextResponse.json({ error: "Dosya boyutu geçersiz." }, { status: 400 });
    const row = (
      await deliveryQuery<{ id: string }>(
        `insert into kv_videos (original_name, stored_name, mime_type, size_bytes, uploaded_by, storage, title)
         values ($1, $2, $3, $4, $5, 's3', $6) on conflict (stored_name) do update set stored_name = excluded.stored_name returning id::text`,
        [String(body?.name || "video").slice(0, 200), key, kvMimeForExtension(path.extname(key)), size, user.email, String(body?.title || "").trim().slice(0, 120) || null],
      )
    ).rows[0];
    return NextResponse.json({ id: row.id });
  } catch {
    return NextResponse.json({ error: "Dosya depoda bulunamadı. Yükleme tamamlanmamış olabilir." }, { status: 400 });
  }
}
