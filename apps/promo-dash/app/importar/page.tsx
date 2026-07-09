"use client";
import { useState } from "react";

// Parser CSV simples (separador , ou ;) com cabeçalho
function parseCsv(texto: string) {
  const sep = texto.split("\n")[0].includes(";") ? ";" : ",";
  const linhas = texto.trim().split(/\r?\n/);
  const cab = linhas[0].split(sep).map(c => c.trim().toLowerCase().replace(/"/g, ""));
  return linhas.slice(1).map(l => {
    const cols = l.split(sep).map(c => c.trim().replace(/"/g, ""));
    return Object.fromEntries(cab.map((c, i) => [c, cols[i] ?? ""]));
  });
}

// Mapeia colunas dos relatórios de cada plataforma pro nosso schema
function mapear(plataforma: string, row: Record<string, string>) {
  const numBr = (s: string) => Number(String(s).replace(/\./g, "").replace(",", ".")) || 0;
  if (plataforma === "amazon") {
    return {
      pedido_externo: row["order id"] || row["pedido"] || row["asin"] || "",
      valor_venda: numBr(row["price"] || row["revenue"] || row["receita"] || "0"),
      comissao: numBr(row["ad fees"] || row["comissão"] || row["comissao"] || "0"),
      status: "pendente",
      data_pedido: row["date"] || row["data"] || "",
    };
  }
  // meli e genérico
  return {
    pedido_externo: row["pedido"] || row["order_id"] || row["id"] || "",
    valor_venda: numBr(row["valor_venda"] || row["valor"] || row["total"] || "0"),
    comissao: numBr(row["comissao"] || row["comissão"] || row["ganho"] || "0"),
    status: (row["status"] || "pendente").toLowerCase(),
    data_pedido: row["data_pedido"] || row["data"] || "",
  };
}

export default function Importar() {
  const [plataforma, setPlataforma] = useState("amazon");
  const [msg, setMsg] = useState<{ tipo: string; texto: string } | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [arquivo, setArquivo] = useState<File | null>(null);

  async function enviar() {
    if (!arquivo) { setMsg({ tipo: "erro", texto: "Selecione um arquivo CSV." }); return; }
    setEnviando(true); setMsg(null);
    try {
      const texto = await arquivo.text();
      const linhas = parseCsv(texto).map(r => mapear(plataforma, r));
      const res = await fetch("/api/importar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plataforma, linhas }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.erro || "Falha na importação");
      setMsg({ tipo: "ok", texto: `${json.importados} conversões importadas/atualizadas.` });
    } catch (e: any) {
      setMsg({ tipo: "erro", texto: e.message });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <div className="titulo-secao">Importar relatório de conversões</div>
      <div className="card">
        <p style={{ color: "var(--cinza)", fontSize: 14 }}>
          Para plataformas sem API de comissões (Amazon, Mercado Livre): baixe o relatório no painel do programa e suba o CSV aqui. Pedidos repetidos são atualizados, não duplicados.
        </p>
        <label>Plataforma</label>
        <select value={plataforma} onChange={e => setPlataforma(e.target.value)}>
          <option value="amazon">Amazon Associates</option>
          <option value="meli">Mercado Livre Afiliados</option>
        </select>
        <label>Arquivo CSV</label>
        <input type="file" accept=".csv" onChange={e => setArquivo(e.target.files?.[0] ?? null)} />
        <button className="botao" onClick={enviar} disabled={enviando}>
          {enviando ? "Importando…" : "Importar conversões"}
        </button>
        {msg && <div className={`aviso ${msg.tipo}`}>{msg.texto}</div>}
      </div>
    </>
  );
}
