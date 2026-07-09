import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { supabaseAdmin } from "@/lib/supabase";

// Import de CSV de conversões (Amazon / Mercado Livre)
export async function POST(req: NextRequest) {
  // 1. Autenticação + permissão
  const cookieStore = await cookies();
  const auth = createClient(cookieStore);
  const { data: { user } } = await auth.auth.getUser();
  if (!user) return NextResponse.json({ erro: "Não autenticado." }, { status: 401 });

  const { data: pode } = await auth.rpc("has_permission", { perm: "importar_csv" });
  if (!pode) return NextResponse.json({ erro: "Seu perfil não tem permissão para importar conversões." }, { status: 403 });

  // 2. Escrita com service role
  const admin = supabaseAdmin();
  if (!admin) {
    return NextResponse.json(
      { erro: "SUPABASE_SERVICE_ROLE_KEY não configurada na Vercel." },
      { status: 500 }
    );
  }

  const { plataforma, linhas } = await req.json();
  if (!plataforma || !Array.isArray(linhas) || linhas.length === 0) {
    return NextResponse.json({ erro: "Payload inválido." }, { status: 400 });
  }

  const registros = linhas.map((l: any) => ({
    platform_id: plataforma,
    pedido_externo: String(l.pedido_externo ?? "").trim(),
    valor_venda: Number(l.valor_venda) || 0,
    comissao: Number(l.comissao) || 0,
    status: ["pendente", "aprovada", "paga", "cancelada"].includes(l.status) ? l.status : "pendente",
    data_pedido: l.data_pedido || new Date().toISOString(),
    fonte: "csv",
  })).filter(r => r.pedido_externo);

  const { error, count } = await admin
    .from("conversions")
    .upsert(registros, { onConflict: "platform_id,pedido_externo", ignoreDuplicates: false, count: "exact" });

  if (error) return NextResponse.json({ erro: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, importados: count ?? registros.length });
}
