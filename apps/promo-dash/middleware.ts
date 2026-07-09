import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { SUPA_URL, SUPA_KEY } from "@/lib/supabase";

const PUBLICAS = [/^\/r\//, /^\/login$/, /^\/auth\//];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (PUBLICAS.some(re => re.test(pathname))) return NextResponse.next();

  let response = NextResponse.next({ request: { headers: request.headers } });

  const supabase = createServerClient(SUPA_URL, SUPA_KEY, {
    cookies: {
      getAll() { return request.cookies.getAll(); },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = { matcher: ["/((?!_next|favicon).*)"] };
