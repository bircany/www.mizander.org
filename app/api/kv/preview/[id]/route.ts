import { requireAdminUser } from "@/lib/admin/data";
import { deliveryQuery } from "@/lib/delivery/db";
import { kvPresignDownload } from "@/lib/kv/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Panel içi önizleme: yalnızca giriş yapmış panel kullanıcıları için kısa ömürlü depo bağlantısına yönlendirir. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireAdminUser(["admin", "field_operator"]);
  const { id } = await params;
  if (!/^\d+$/.test(id)) return new Response("Geçersiz.", { status: 400 });
  const row = (await deliveryQuery<{ stored_name: string; mime_type: string; storage: string }>("select stored_name, mime_type, storage from kv_videos where id = $1", [id])).rows[0];
  if (!row || row.storage !== "s3") return new Response("Video bulunamadı.", { status: 404 });
  return Response.redirect(await kvPresignDownload(row.stored_name, row.mime_type, 900), 302);
}
