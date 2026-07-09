import { NextRequest, NextResponse } from "next/server";
import { SUPA_URL, SUPA_KEY } from "@/lib/supabase";

export const runtime = "edge";

// Redirect do encurtador: registra o clique e manda pro destino.
export async function GET(req: NextRequest, { params }: { params: { slug: string } }) {
  const url = SUPA_URL;
  const key = SUPA_KEY;
  const headers = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };

  const res = await fetch(
    `${url}/rest/v1/links?slug=eq.${encodeURIComponent(params.slug)}&select=id,url_destino&limit=1`,
    { headers }
  );
  const rows = await res.json();
  const link = Array.isArray(rows) ? rows[0] : null;
  if (!link) return new NextResponse("Link não encontrado", { status: 404 });

  // Log do clique sem bloquear o redirect
  const ua = req.headers.get("user-agent") ?? "";
  const referer = req.headers.get("referer") ?? "";
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  const ipHash = ip
    ? Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip))))
        .map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 16)
    : null;

  // fire-and-forget (waitUntil não disponível de forma portátil; POST rápido)
  fetch(`${url}/rest/v1/clicks`, {
    method: "POST",
    headers: { ...headers, Prefer: "return=minimal" },
    body: JSON.stringify({ link_id: link.id, user_agent: ua.slice(0, 300), referer: referer.slice(0, 300), ip_hash: ipHash }),
  }).catch(() => {});

  return NextResponse.redirect(link.url_destino, 302);
}
