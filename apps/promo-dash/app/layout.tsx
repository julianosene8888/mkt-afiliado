import "./globals.css";
import { Archivo, Inter } from "next/font/google";
import Link from "next/link";

const archivo = Archivo({ subsets: ["latin"], weight: ["700", "800", "900"], variable: "--font-archivo" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata = {
  title: "Promo Dash — mkt-afiliado",
  description: "Resultados da máquina de promoções",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${archivo.variable} ${inter.variable}`}>
      <body>
        <header className="topo">
          <div className="logo">Promo<mark>Dash</mark></div>
          <nav className="nav">
            <Link href="/">Visão geral</Link>
            <Link href="/ofertas">Ofertas</Link>
            <Link href="/canais">Canais</Link>
            <Link href="/importar">Importar CSV</Link>
          </nav>
        </header>
        <main className="pagina">{children}</main>
      </body>
    </html>
  );
}
