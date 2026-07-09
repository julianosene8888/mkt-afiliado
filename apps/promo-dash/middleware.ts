import { NextRequest, NextResponse } from "next/server";

// Basic auth simples pro dashboard. Redirects /r/* ficam públicos.
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/r/")) return NextResponse.next();

  const pass = process.env.DASH_PASSWORD;
  if (!pass) return NextResponse.next(); // sem senha configurada, libera (primeiro deploy)

  const auth = req.headers.get("authorization");
  if (auth) {
    const [user, pwd] = atob(auth.split(" ")[1] ?? "").split(":");
    if (pwd === pass) return NextResponse.next();
  }
  return new NextResponse("Autenticação necessária", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="promo-dash"' },
  });
}

export const config = { matcher: ["/((?!_next|favicon).*)"] };
