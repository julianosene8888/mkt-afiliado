import { createClient } from "@supabase/supabase-js";

// URL e publishable key são valores públicos por design (RLS protege a escrita).
export const SUPA_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://mbmysbiygkcxyuqpdjnc.supabase.co";
export const SUPA_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_QzXqmSc238VDL4Gj7NzneQ_-Cq1agLD";

// Leituras do dashboard (RLS: select liberado)
export const supabase = () => createClient(SUPA_URL, SUPA_KEY, { auth: { persistSession: false } });

// Escritas server-side (import CSV) — exige service role configurada na Vercel
export const supabaseAdmin = () => {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) return null;
  return createClient(SUPA_URL, serviceKey, { auth: { persistSession: false } });
};

export const brl = (v: number | null | undefined) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v ?? 0);

export const num = (v: number | null | undefined) =>
  new Intl.NumberFormat("pt-BR").format(v ?? 0);
