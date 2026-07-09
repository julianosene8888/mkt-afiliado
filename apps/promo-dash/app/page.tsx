import { brl, num } from "@/lib/supabase";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";

export const dynamic = "force-dynamic";

export default async function VisaoGeral() {
  const cookieStore = await cookies();
  const db = createClient(cookieStore);
  const desde7 = new Date(Date.now() - 7 * 864e5).toISOString();
  const desde30 = new Date(Date.now() - 30 * 864e5).toISOString();
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);

  const [cliquesHoje, cliques7, cliques30, convs, topOfertas] = await Promise.all([
    db.from("clicks").select("id", { count: "exact", head: true }).gte("ts", hoje.toISOString()),
    db.from("clicks").select("id", { count: "exact", head: true }).gte("ts", desde7),
    db.from("clicks").select("id", { count: "exact", head: true }).gte("ts", desde30),
    db.from("conversions").select("valor_venda, comissao, status").gte("data_pedido", desde30),
    db.from("v_performance_oferta").select("*").order("comissao_total", { ascending: false }).limit(10),
  ]);

  const cs = convs.data ?? [];
  const vendas30 = cs.length;
  const receita30 = cs.reduce((s, c) => s + (c.valor_venda ?? 0), 0);
  const comissaoPend = cs.filter(c => c.status === "pendente").reduce((s, c) => s + (c.comissao ?? 0), 0);
  const comissaoOk = cs.filter(c => ["aprovada", "paga"].includes(c.status)).reduce((s, c) => s + (c.comissao ?? 0), 0);

  return (
    <>
      <div className="titulo-secao">Cliques</div>
      <div className="kpis">
        <div className="kpi"><div className="rotulo">Hoje</div><div className="valor tarja">{num(cliquesHoje.count)}</div></div>
        <div className="kpi"><div className="rotulo">7 dias</div><div className="valor">{num(cliques7.count)}</div></div>
        <div className="kpi"><div className="rotulo">30 dias</div><div className="valor">{num(cliques30.count)}</div></div>
      </div>

      <div className="titulo-secao">Vendas · últimos 30 dias</div>
      <div className="kpis">
        <div className="kpi"><div className="rotulo">Pedidos</div><div className="valor">{num(vendas30)}</div></div>
        <div className="kpi"><div className="rotulo">Receita gerada</div><div className="valor dinheiro">{brl(receita30)}</div></div>
        <div className="kpi"><div className="rotulo">Comissão pendente</div><div className="valor tarja">{brl(comissaoPend)}</div></div>
        <div className="kpi"><div className="rotulo">Comissão aprovada</div><div className="valor ok">{brl(comissaoOk)}</div><div className="sub">aprovada + paga</div></div>
      </div>

      <div className="titulo-secao">Top ofertas por comissão</div>
      {topOfertas.data?.length ? (
        <table>
          <thead><tr><th>Oferta</th><th>Plataforma</th><th className="num">Cliques</th><th className="num">Vendas</th><th className="num">Comissão</th></tr></thead>
          <tbody>
            {topOfertas.data.map((o: any) => (
              <tr key={o.id}>
                <td>{o.titulo}</td>
                <td><span className="pill cinza">{o.platform_id}</span></td>
                <td className="num">{num(o.cliques)}</td>
                <td className="num">{num(o.vendas)}</td>
                <td className="num"><strong>{brl(o.comissao_total)}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="vazio">Nenhuma oferta divulgada ainda. Quando o n8n começar a alimentar o Supabase, os resultados aparecem aqui.</div>
      )}
    </>
  );
}
