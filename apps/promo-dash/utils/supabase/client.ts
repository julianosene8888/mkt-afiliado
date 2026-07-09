import { createBrowserClient } from "@supabase/ssr";
import { SUPA_URL, SUPA_KEY } from "@/lib/supabase";

export const createClient = () => createBrowserClient(SUPA_URL, SUPA_KEY);
