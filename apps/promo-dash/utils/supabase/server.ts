import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { SUPA_URL, SUPA_KEY } from "@/lib/supabase";

export const createClient = (cookieStore: Awaited<ReturnType<typeof cookies>>) => {
  return createServerClient(SUPA_URL, SUPA_KEY, {
    cookies: {
      getAll() { return cookieStore.getAll(); },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // chamado de Server Component — ok, o middleware renova a sessão
        }
      },
    },
  });
};
