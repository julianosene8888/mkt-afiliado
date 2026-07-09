# mkt-afiliado

Máquina de divulgação de promoções com links de afiliados.

## Estrutura
- `apps/promo-dash` — Dashboard de resultados + encurtador de links (Next.js 14 → Vercel)
- `supabase/` — Schema do banco (já aplicado via migration no projeto Supabase)
- `n8n/` — Workflows de coleta, curadoria, criativo e disparo (próxima fase)

## Deploy do promo-dash na Vercel
1. Importe este repositório na Vercel
2. Root Directory: `apps/promo-dash`
3. Variáveis de ambiente:
   - `SUPABASE_SERVICE_ROLE_KEY` — para o import de CSV (Settings → API no Supabase)
   - `DASH_PASSWORD` — senha do dashboard (basic auth; sem ela o dash fica aberto)
   - (URL e publishable key do Supabase já têm fallback no código)

## Rotas
- `/` visão geral · `/ofertas` · `/canais` · `/importar` (CSV Amazon/Meli)
- `/r/[slug]` — encurtador com log de cliques (público)
