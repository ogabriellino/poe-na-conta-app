# Põe na Conta

App web para celular que controla as vendas da lanchonete de um retiro. As regras estão no [spec.md](spec.md).

## Rodar no computador

Exige Node 22 ou mais recente.

```bash
npm ci
cp .env.example .env.local   # preencha com as chaves de desenvolvimento
npm run dev
```

## Verificações

| Comando | O que faz |
|---|---|
| `npm run lint` | ESLint |
| `npm run format:check` | Formatação (corrija com `npm run format`) |
| `npm run typecheck` | Tipos |
| `npm test` | Testes unitários |
| `npm run test:e2e` | Testes no navegador; antes, `npm run build` e, na primeira vez, `npx playwright install chromium` |

O GitHub Actions roda todas, menos a última, a cada PR.
