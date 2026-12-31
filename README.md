# Põe na Conta

App web para celular que controla as vendas da lanchonete de um retiro. As regras estão no [spec.md](spec.md), e as etapas, no [plano.md](plano.md).

## Rodar no computador

Exige Node 22 ou mais recente.

```bash
npm ci
cp .env.example .env.local   # preencha com as chaves de desenvolvimento
npm run dev
```

## Banco de dados

Na primeira vez, entre na conta e ligue o projeto de **desenvolvimento**:

```bash
npx supabase login
npx supabase link --project-ref <código do projeto>
```

| Comando | O que faz |
|---|---|
| `npm run db:push -- --dry-run` | Mostra as migrações que seriam aplicadas e em qual projeto |
| `npm run db:push` | Aplica as migrações |
| `npm run db:tipos` | Gera os tipos do banco |

## Verificações

| Comando | O que faz |
|---|---|
| `npm run lint` | ESLint |
| `npm run format:check` | Formatação (corrija com `npm run format`) |
| `npm run typecheck` | Tipos |
| `npm test` | Testes unitários |
| `npm run test:e2e` | Testes no navegador; antes, `npm run build` e, na primeira vez, `npx playwright install chromium` |

O GitHub Actions roda todas, menos a última, a cada PR.
