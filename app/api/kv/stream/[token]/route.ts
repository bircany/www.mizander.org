import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";

import { deliveryQuery } from "@/lib/delivery/db";
import { verifyDeliveryToken } from "@/lib/delivery/tokens";
import { kvPresignDownload, kvVideoPath } from "@/lib/kv/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const claims = verifyDeliveryToken(decodeURIComponent(token), "donor");
  if (!claims) return new Response("Bağlantı geçersiz veya süresi dolmuş.", { status: 403 });

  const row = (
    await deliveryQuery<{ stored_name: string; mime_type: string; storage: string }>(
      `select v.stored_name, v.mime_type, v.storage from kv_sends s join kv_videos v on v.id = s.video_id
       where s.id = $1 and v.id = $2 and s.status = 'sent'`,
      [claims.messageId, claims.videoId],
    )
  ).rows[0];
  if (!row) return new Response("Video bulunamadı.", { status: 404 });

  if (row.storage === "s3") {
    return Response.redirect(await kvPresignDownload(row.stored_name, row.mime_type), 302);
  }
  const file = kvVideoPath(row.stored_name);
  const size = (await stat(file)).size;
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") || "");
  let start = 0;
  let end = size - 1;
  if (range) {
    if (range[1]) start = Number(range[1]);
    if (range[2]) end = Math.min(Number(range[2]), size - 1);
    if (!range[1] && range[2]) { start = Math.max(0, size - Number(range[2])); end = size - 1; }
    if (start > end || start >= size) return new Response(null, { status: 416, headers: { "content-range": `bytes */${size}` } });
  }
  const headers: Record<string, string> = {
    "content-type": row.mime_type,
    "accept-ranges": "bytes",
    "content-length": String(end - start + 1),
    "cache-control": "private, no-store",
    "x-content-type-options": "nosniff",
  };
  if (range) headers["content-range"] = `bytes ${start}-${end}/${size}`;
  return new Response(Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream, { status: range ? 206 : 200, headers });
}
