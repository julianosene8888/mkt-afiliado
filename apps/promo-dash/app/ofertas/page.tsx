import { brl, num } from "@/lib/supabase";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";

export const dynamic = "force-dynamic";

const pillStatus: Record<string, string> = {
  nova: "cinza", aprovada: "amarelo", divulgada: "verde", expirada: "cinza", descartada: "vermelho",
};

export default async function Ofertas() {
  const cookieStore = await cookies();
  const db = createClient(cookieStore);
  const { data } = await db.from("v_performance_oferta").select("*").order("comissao_total", { ascending: false }).limit(200);

  return (
    <>
      <div className="titulo-secao">Performance por oferta</div>
      {data?.length ? (
        <table>
          <thead><tr><th>Oferta</th><th>Plataforma</th><th>Status</th><th className="num">Cliques</th><th className="num">Vendas</th><th className="num">Conv.</th><th className="num">Comissão</th></tr></thead>
          <tbody>
            {data.map((o: any) => (
              <tr key={o.id}>
                <td>{o.titulo}</td>
                <td><span className="pill cinza">{o.platform_id}</span></td>
                <td><span className={`pill ${pillStatus[o.status] ?? "cinza"}`}>{o.status}</span></td>
                <td className="num">{num(o.cliques)}</td>
                <td className="num">{num(o.vendas)}</td>
                <td className="num">{o.cliques > 0 ? ((o.vendas / o.cliques) * 100).toFixed(1) + "%" : "—"}</td>
                <td className="num"><strong>{brl(o.comissao_total)}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="vazio">Sem ofertas cadastradas ainda.</div>
      )}
    </>
  );
}
