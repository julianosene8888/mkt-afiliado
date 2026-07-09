import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

// Import de CSV de conversões (Amazon Associates / Mercado Livre)
// Espera colunas mapeadas pelo client: pedido_externo, valor_venda, comissao, status, data_pedido
export async function POST(req: NextRequest) {
  const admin = supabaseAdmin();
  if (!admin) {
    return NextResponse.json(
      { erro: "SUPABASE_SERVICE_ROLE_KEY não configurada na Vercel. Adicione em Settings → Environment Variables." },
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
