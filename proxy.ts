import { NextResponse, type NextRequest } from "next/server";
import { hasSameOrigin, requiresSameOrigin } from "@/lib/security/request-origin";

const PANEL_LOGIN_PATH = "/panel/giris";
const PAYLOAD_AUTH_COOKIE = "payload-token";

function panelLoginRedirect(request: NextRequest) {
  const url = new URL(PANEL_LOGIN_PATH, request.url);
  const returnTo = `${request.nextUrl.pathname}${request.nextUrl.search}`;

  if (request.nextUrl.pathname !== PANEL_LOGIN_PATH) {
    url.searchParams.set("returnTo", returnTo);
  }

  return NextResponse.redirect(url);
}

/**
 * Proxy yalnızca oturum çerezinin varlığını kontrol eder. Kullanıcının aktifliği ve
 * sayfa bazındaki rolü, her istekte server component/API katmanında doğrulanır.
 */
const CANONICAL_ORIGIN = "https://mizander.org";
const REDIRECT_HOSTS = new Set(["yeni.mizander.org", "www.mizander.org", "mizander.com.tr", "www.mizander.com.tr"]);

export function proxy(request: NextRequest) {
  const host = (request.headers.get("host") ?? "").split(":")[0].toLowerCase();
  if (REDIRECT_HOSTS.has(host)) {
    return NextResponse.redirect(`${CANONICAL_ORIGIN}${request.nextUrl.pathname}${request.nextUrl.search}`, 308);
  }

  const { pathname } = request.nextUrl;
  if (!pathname.startsWith("/panel") && !pathname.startsWith("/yonetim") && !pathname.startsWith("/api/")) {
    return NextResponse.next();
  }
  if (pathname.startsWith("/api/")) {
    if (requiresSameOrigin(pathname, request.method) && !hasSameOrigin(request)) {
      return NextResponse.json({ error: "İstek kaynağı doğrulanamadı." }, { status: 403 });
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/yonetim")) {
    return request.cookies.has(PAYLOAD_AUTH_COOKIE)
      ? NextResponse.redirect(new URL("/panel", request.url))
      : panelLoginRedirect(request);
  }

  if (pathname !== PANEL_LOGIN_PATH && !request.cookies.has(PAYLOAD_AUTH_COOKIE)) {
    return panelLoginRedirect(request);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp|ico|mp4|txt|xml)$).*)"],
};
