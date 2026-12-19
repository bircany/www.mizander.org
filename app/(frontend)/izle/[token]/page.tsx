import type { Metadata } from "next";

import { deliveryQuery } from "@/lib/delivery/db";
import { verifyDeliveryToken } from "@/lib/delivery/tokens";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Kurban Videonuz | Mizan Derneği", robots: { index: false, follow: false } };

export default async function WatchPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const raw = decodeURIComponent(token);
  const claims = verifyDeliveryToken(raw, "donor");
  const row = claims
    ? (await deliveryQuery<{ full_name: string; code: string; animal_type: string }>(
        `select d.full_name, d.code, d.animal_type from kv_sends s join kv_donors d on d.id = s.donor_id
         where s.id = $1 and s.video_id = $2 and s.status = 'sent'`,
        [claims.messageId, claims.videoId],
      )).rows[0]
    : null;
  if (claims && row) await deliveryQuery("update kv_sends set viewed_at = coalesce(viewed_at, now()) where id = $1", [claims.messageId]);

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-6 bg-[#f7f3ea] p-5 text-center">
      {row ? (
        <>
          <h1 className="text-2xl font-semibold text-[#1f3f2e]">Kurban Videonuz</h1>
          <p className="text-[#3d4a41]">{row.full_name} · {row.animal_type} kurbanı · Kod: {row.code}</p>
          <video className="w-full rounded-2xl bg-black shadow-xl" controls playsInline preload="metadata" src={`/api/kv/stream/${encodeURIComponent(raw)}`} />
          <p className="text-sm text-[#5b665e]">Allah kabul etsin. — Mizan Derneği</p>
        </>
      ) : (
        <p className="rounded-2xl bg-white p-8 text-[#3d4a41]">Bağlantı geçersiz veya süresi dolmuş. Lütfen derneğimizle iletişime geçin.</p>
      )}
    </main>
  );
}
