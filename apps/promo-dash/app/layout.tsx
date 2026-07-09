import "./globals.css";
import { Archivo, Inter } from "next/font/google";
import Link from "next/link";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";

const archivo = Archivo({ subsets: ["latin"], weight: ["700", "800", "900"], variable: "--font-archivo" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata = {
  title: "Promo Dash — mkt-afiliado",
  description: "Resultados da máquina de promoções",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <html lang="pt-BR" className={`${archivo.variable} ${inter.variable}`}>
      <body>
        <header className="topo">
          <div className="logo">Promo<mark>Dash</mark></div>
          {user && (
            <>
              <nav className="nav">
                <Link href="/">Visão geral</Link>
                <Link href="/ofertas">Ofertas</Link>
                <Link href="/canais">Canais</Link>
                <Link href="/importar">Importar CSV</Link>
              </nav>
              <form action="/auth/signout" method="post" style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 12.5, color: "var(--cinza)" }}>{user.email}</span>
                <button type="submit" className="botao" style={{ margin: 0, padding: "6px 12px", fontSize: 12.5 }}>Sair</button>
              </form>
            </>
          )}
        </header>
        <main className="pagina">{children}</main>
      </body>
    </html>
  );
}
