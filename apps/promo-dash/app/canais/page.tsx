import { brl, num } from "@/lib/supabase";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";

export const dynamic = "force-dynamic";

const icones: Record<string, string> = { whatsapp: "WhatsApp", tiktok: "TikTok", instagram: "Instagram", outro: "Outro" };

export default async function Canais() {
  const cookieStore = await cookies();
  const db = createClient(cookieStore);
  const { data } = await db.from("v_performance_canal").select("*").order("comissao_total", { ascending: false });

  return (
    <>
      <div className="titulo-secao">Performance por canal</div>
      {data?.length ? (
        <table>
          <thead><tr><th>Canal</th><th>Tipo</th><th className="num">Cliques</th><th className="num">Vendas</th><th className="num">Conv.</th><th className="num">Comissão</th></tr></thead>
          <tbody>
            {data.map((c: any) => (
              <tr key={c.id}>
                <td>{c.nome}</td>
                <td><span className="pill cinza">{icones[c.tipo] ?? c.tipo}</span></td>
                <td className="num">{num(c.cliques)}</td>
                <td className="num">{num(c.vendas)}</td>
                <td className="num">{c.cliques > 0 ? ((c.vendas / c.cliques) * 100).toFixed(1) + "%" : "—"}</td>
                <td className="num"><strong>{brl(c.comissao_total)}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="vazio">Nenhum canal cadastrado. Cadastre os grupos de WhatsApp e perfis na tabela <code>channels</code> — o n8n fará isso automaticamente no fluxo de disparo.</div>
      )}
    </>
  );
}
