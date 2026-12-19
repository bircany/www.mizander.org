# Canlıya geçiş (Coolify)

Uygulama Coolify'da **Dockerfile** ile çalışır (Vercel'de değil). Sırlar kod deposuna yazılmaz; Coolify → uygulama → Environment Variables bölümüne girilir.

## 1. Veritabanı (Supabase)
- `PAYLOAD_DATABASE_URI` = **Session pooler** adresi (VPS IPv4 olduğu için doğrudan `db.<ref>.supabase.co` çalışmaz):
  `postgresql://postgres.<PROJE_REF>:<ŞİFRE>@aws-1-eu-central-2.pooler.supabase.com:5432/postgres?sslmode=require`
  Şifreyi Supabase panelinden alın; yalnız Coolify'a girin.
- Yeni tablolar için 3 migration (`supabase/migrations/20261219*.sql`) 19 Aralık 2026'da canlı veritabanına uygulandı (yedek alındı). Yalnız yeni tablo ekler: `kv_donors`, `kv_groups`, `kv_videos`, `kv_sends`, `site_texts`.

## 2. Ortam değişkenleri
| Değişken | Nereden |
|---|---|
| `PAYLOAD_SECRET` | Rastgele uzun metin (`openssl rand -hex 48`). Mevcut canlı değerle aynı kalmalı, yoksa oturumlar düşer |
| `PAYLOAD_DATABASE_URI` | Yukarıda |
| `NEXT_PUBLIC_SITE_URL` | Sitenin son adresi (izleme linkleri bununla üretilir) |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API |
| `EVOLUTION_API_URL` | `https://evolution.softartstudios.com` |
| `EVOLUTION_API_KEY` | Evolution Manager → MizanDernegi örneği → anahtar (göz simgesi) |
| `EVOLUTION_INSTANCE_NAME` | `MizanDernegi` |
| `KV_S3_ENDPOINT`, `KV_S3_BUCKET`, `KV_S3_ACCESS_KEY_ID`, `KV_S3_SECRET_ACCESS_KEY` | Cloudflare R2 (aşağıda) |
| `KV_S3_REGION` | `auto` |

## 3. Cloudflare R2 (video deposu)
1. Cloudflare → R2 → **Create bucket** (örn. `mizan-kurban-video`, **özel** kalsın).
2. R2 → **Manage API tokens** → "Object Read & Write" izniyle token oluştur → Access Key ID ve Secret Access Key'i kaydet.
3. Endpoint: `https://<HESAP_ID>.r2.cloudflarestorage.com`.
4. Bucket → Settings → **CORS policy**:
```json
[{"AllowedOrigins":["https://www.mizander.org"],"AllowedMethods":["PUT"],"AllowedHeaders":["*"],"MaxAgeSeconds":3600}]
```

## 4. Coolify
- Yeni uygulama → depo `bircany/www.mizander.org`, Build Pack: **Dockerfile**, port **3000**, alan adı atanır (Traefik HTTPS verir).
- Yukarıdaki değişkenleri girin, Deploy.
- Deploy sonrası ilk giriş: Payload'da yönetici hesabı mevcut canlı veritabanında zaten varsa onunla girilir.

## 5. WhatsApp
Panel → WhatsApp Bağlantısı sayfasından MizanDernegi örneğinin bağlı olduğunu doğrulayın (Evolution Manager'da şu an `MizanDernegi` kartı var).

## Güvenlik notu
Sohbette paylaşılan anahtarlar (Supabase service_role) ifşa sayılır. Canlıya geçtikten sonra Supabase → Project Settings → API'den yenileyin.
