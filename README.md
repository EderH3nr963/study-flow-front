# StudyFlow — Frontend (MVP)

Aplicação web do **StudyFlow** para organização inteligente de estudos, gerenciamento de matérias, tópicos, sessões de estudo, revisões, simulados, dashboard de progresso e projeção de calendário.

---

## Stack Principal

- **Framework:** Next.js `16.5.1` (App Router + React `19.3.1`)
- **Linguagem:** TypeScript
- **Estilização:** Tailwind CSS v4 (`@tailwindcss/turbopack`)
- **HTTP Client:** Axios (`withCredentials: true` + interceptor de refresh token)
- **Editor Rich Text:** TipTap (`@tiptap/react`, `@tiptap/starter-kit`)
- **Gráficos & Animações:** Recharts, GSAP, Lucide React
- **Testes:** Vitest + Testing Library (`@testing-library/react`, `jsdom`)

---

## Funcionalidades do MVP

- **Autenticação (`/login`, `/register`, `/forgot-password`, `/reset-password`):**
  - Cadastro com confirmação de e-mail por código
  - Login com suporte a autenticação em dois fatores (2FA)
  - Renovação automática de sessão via `/api/auth/refresh`
  - Recuperação e redefinição de senha
- **Área Logada:**
  - **Dashboard (`/dashboard`):** visão geral do progresso, matérias, tópicos, sessões de estudo e revisões
  - **Calendário (`/calendar`):** projeções e acompanhamento de estudos/revisões/simulados
  - **Configurações (`/settings`):** gerenciamento de perfil (nome, e-mail, senha), 2FA, configurações de estudo e sessões ativas

---

## Estrutura do Projeto

```text
study-flow-front/
├── app/
│   ├── (auth)/          # Rotas públicas de autenticação (login, register, forgot/reset password)
│   ├── (dashboard)/     # Rotas autenticadas (dashboard, calendar, settings)
│   ├── layout.tsx
│   └── page.tsx
├── components/          # Componentes reutilizáveis da interface
├── hooks/               # Custom hooks
├── lib/                 # Utilitários e configurações de bibliotecas
├── services/            # Integração com a API backend (Axios)
├── tests/               # Testes automatizados (Vitest)
├── types/               # Tipagens TypeScript
├── utils/               # Funções auxiliares
└── middleware.ts        # Controle de rotas/autenticação no Next.js
```

---

## Variáveis de Ambiente

| Variável | Descrição | Padrão |
| --- | --- | --- |
| `API_URL` (ou `NEXT_PUBLIC_API_URL`) | URL base do backend usada pelos rewrites de `/api/*` e pelo middleware; o navegador sempre chama a API pela mesma origem do frontend | `http://localhost:8080` |

### Deploy na Vercel

Os rewrites do Next.js são definidos em tempo de build. Configure `API_URL` (recomendado) nas variáveis de ambiente do projeto na Vercel com a URL pública do backend, por exemplo `https://studyflow-backend.onrender.com`, antes de gerar o deploy. Sem essa variável, o build usa `http://localhost:8080` como destino de `/api/*`, fazendo as chamadas de autenticação falharem com erro 500 no ambiente da Vercel. Após alterar a variável, é necessário fazer um novo deploy.

---

## Como Executar Localmente

### Pré-requisitos
- Node.js 20+
- Backend do StudyFlow em execução (padrão `http://localhost:8080`)

### Instalação e execução
```bash
npm install
npm run dev
```
Acesse `http://localhost:3000`.

### Scripts disponíveis
- `npm run dev` — inicia o servidor de desenvolvimento
- `npm run build` — gera o build de produção
- `npm run start` — inicia o servidor de produção
- `npm run lint` — executa o ESLint
- `npm test` — executa os testes com Vitest (`vitest run`)
