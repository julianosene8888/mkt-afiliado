"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

export default function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [entrando, setEntrando] = useState(false);
  const router = useRouter();
  const params = useSearchParams();

  async function entrar() {
    setEntrando(true); setErro(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
    if (error) {
      setErro(error.message === "Invalid login credentials" ? "E-mail ou senha incorretos." : error.message);
      setEntrando(false);
      return;
    }
    router.push(params.get("next") || "/");
    router.refresh();
  }

  return (
    <div className="card" style={{ margin: "60px auto", maxWidth: 400 }}>
      <div className="titulo-secao" style={{ marginTop: 0 }}>Entrar</div>
      <label>E-mail</label>
      <input type="email" value={email} onChange={e => setEmail(e.target.value)}
        onKeyDown={e => e.key === "Enter" && entrar()} autoFocus
        style={{ width: "100%", padding: 9, border: "1.5px solid var(--linha)", borderRadius: 3, font: "inherit" }} />
      <label>Senha</label>
      <input type="password" value={senha} onChange={e => setSenha(e.target.value)}
        onKeyDown={e => e.key === "Enter" && entrar()}
        style={{ width: "100%", padding: 9, border: "1.5px solid var(--linha)", borderRadius: 3, font: "inherit" }} />
      <button className="botao" onClick={entrar} disabled={entrando || !email || !senha}>
        {entrando ? "Entrando…" : "Entrar"}
      </button>
      {erro && <div className="aviso erro">{erro}</div>}
    </div>
  );
}
