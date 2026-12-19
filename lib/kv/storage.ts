import "server-only";

import { DeleteObjectCommand, GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { mkdirSync } from "node:fs";
import path from "node:path";

import { ensureLocalEnvLoaded } from "@/lib/env";

export const KV_MAX_VIDEO_BYTES = 2 * 1024 ** 3;
export const KV_ALLOWED_EXTENSIONS = [".mp4", ".mov", ".m4v", ".webm", ".3gp"] as const;

export function kvStorageRoot() {
  ensureLocalEnvLoaded();
  const root = process.env.KV_STORAGE_ROOT?.trim() || path.join(process.cwd(), "var", "kurban-video");
  mkdirSync(root, { recursive: true });
  return root;
}

export function kvVideoPath(storedName: string) {
  if (!/^[a-f0-9-]{36}\.[a-z0-9]{2,4}$/.test(storedName)) throw new Error("Geçersiz dosya adı.");
  return path.join(kvStorageRoot(), storedName);
}

export function kvMimeForExtension(ext: string) {
  switch (ext) {
    case ".mov": return "video/quicktime";
    case ".webm": return "video/webm";
    case ".3gp": return "video/3gpp";
    default: return "video/mp4";
  }
}

/* ---------- Harici (S3 uyumlu) depolama: Cloudflare R2, Backblaze B2, Hetzner, MinIO ... ---------- */

type S3Config = { client: S3Client; bucket: string };
let s3Cache: S3Config | null | undefined;

export function kvS3(): S3Config | null {
  if (s3Cache !== undefined) return s3Cache;
  ensureLocalEnvLoaded();
  const bucket = process.env.KV_S3_BUCKET?.trim();
  const accessKeyId = process.env.KV_S3_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.KV_S3_SECRET_ACCESS_KEY?.trim();
  if (!bucket || !accessKeyId || !secretAccessKey) return (s3Cache = null);
  s3Cache = {
    bucket,
    client: new S3Client({
      region: process.env.KV_S3_REGION?.trim() || "auto",
      endpoint: process.env.KV_S3_ENDPOINT?.trim() || undefined,
      forcePathStyle: process.env.KV_S3_FORCE_PATH_STYLE === "1",
      credentials: { accessKeyId, secretAccessKey },
      requestChecksumCalculation: "WHEN_REQUIRED",
      responseChecksumValidation: "WHEN_REQUIRED",
    }),
  };
  return s3Cache;
}

export function kvStorageMode() {
  return kvS3() ? ("s3" as const) : ("local" as const);
}

export async function kvPresignUpload(key: string, contentType: string) {
  const s3 = kvS3()!;
  return getSignedUrl(s3.client, new PutObjectCommand({ Bucket: s3.bucket, Key: key, ContentType: contentType }), { expiresIn: 6 * 3600 });
}

export async function kvPresignDownload(key: string, contentType: string, ttl = 3600) {
  const s3 = kvS3()!;
  return getSignedUrl(
    s3.client,
    new GetObjectCommand({ Bucket: s3.bucket, Key: key, ResponseContentType: contentType, ResponseCacheControl: "private, no-store" }),
    { expiresIn: ttl },
  );
}

export async function kvHeadObject(key: string) {
  const s3 = kvS3()!;
  const head = await s3.client.send(new HeadObjectCommand({ Bucket: s3.bucket, Key: key }));
  return { size: Number(head.ContentLength ?? 0) };
}

export async function kvDeleteObject(key: string) {
  const s3 = kvS3()!;
  await s3.client.send(new DeleteObjectCommand({ Bucket: s3.bucket, Key: key }));
}
