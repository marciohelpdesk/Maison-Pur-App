# Maison Pur – Cleaning Service

App de gestão da Maison Pur: agenda, propriedades, execução de limpezas com checklist e fotos, relatórios públicos, estimates, invoices, despesas, suprimentos e equipe.

Stack: **React 18 + Vite + TypeScript + Tailwind/shadcn**, backend **Supabase** (Auth, Postgres com RLS, Storage e Edge Functions).

Hoje o código é sincronizado com o Lovable (projeto *Pur - Cleaning Service*), mas ele **não depende do Lovable para rodar**: é um app Vite comum que pode ser editado e publicado em qualquer lugar.

## Rodar no seu computador

Requisitos: Node.js 20+ e npm.

```sh
git clone https://github.com/marciohelpdesk/Maison-Pur-App.git
cd Maison-Pur-App
cp .env.example .env   # preencha com a URL e a chave pública do Supabase
npm install
npm run dev            # abre em http://localhost:8080
```

Outros comandos:

| Comando | O que faz |
| --- | --- |
| `npm run build` | gera a versão de produção em `dist/` |
| `npm run preview` | serve o `dist/` localmente |
| `npm test` | roda os testes (Vitest) |
| `npm run lint` | roda o ESLint |

## Variáveis de ambiente

| Variável | Para quê |
| --- | --- |
| `VITE_SUPABASE_URL` | URL do projeto Supabase |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | chave **pública** (anon/publishable) |
| `VITE_SUPABASE_PROJECT_ID` | id do projeto Supabase |
| `VITE_APP_URL` | domínio público do app, usado nos links compartilhados (opcional; padrão `https://maisonpur.lovable.app`) |

Nunca coloque a chave `service_role` / `sb_secret_...` em variáveis `VITE_`: elas vão para o navegador de qualquer visitante.

Nas Edge Functions, defina o secret `APP_URL` com o mesmo domínio para que os links de compartilhamento apontem para o lugar certo.

## Publicar fora do Lovable

O app é um site estático (SPA). Já incluímos a configuração de rotas para:

- **Vercel** (`vercel.json`): importe o repositório, framework *Vite*, adicione as variáveis acima.
- **Netlify / Cloudflare Pages** (`public/_redirects`): build `npm run build`, pasta `dist`.

Depois, aponte seu domínio e atualize `VITE_APP_URL` e o secret `APP_URL`.

## Banco de dados e Edge Functions

- Migrações SQL: `supabase/migrations/`
- Edge Functions: `supabase/functions/` (`share-*`, `ical-feed`, `invite-team-member`, `push-notifications`)

Com a [Supabase CLI](https://supabase.com/docs/guides/cli) e acesso ao projeto:

```sh
supabase link --project-ref <id-do-projeto>
supabase db push                 # aplica migrações
supabase functions deploy        # publica as Edge Functions
```

Enquanto o backend estiver no **Lovable Cloud**, ele é gerenciado pelo workspace do Lovable (e pausa se os créditos acabarem). Veja o plano de migração para um Supabase próprio no relatório de auditoria.
