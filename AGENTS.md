# AGENTS.md — StudyFlow Frontend

## 1. Contexto e objetivo

Você está desenvolvendo o frontend do **StudyFlow**, uma aplicação web de planejamento e acompanhamento de estudos.

O frontend deve representar fielmente os contratos e regras de negócio do backend. Não invente funcionalidades, endpoints, DTOs, cálculos ou estados de negócio. Quando houver dúvida, inspecione o código e a documentação disponíveis no backend antes de implementar.

O StudyFlow possui matérias, tópicos e subtópicos, prioridades, sessões de estudo, calendário projetado, revisões e simulados. A aplicação deve oferecer uma experiência clara, consistente e profissional, sem transformar toda a interface em uma coleção de cards genéricos.

## 2. Stack e configurações

Stack principal:
- Next.js 16.5.1 com App Router
- React 19.3.1
- TypeScript 5
- Tailwind CSS 4.3.3
- Lucide React para ícones
- Axios para HTTP
- TanStack React Query, se instalado
- GSAP para animações, se instalado e apropriado

Scripts existentes:
- `npm run dev`
- `npm run build`
- `npm run start`
- `npm run lint`

Regras:
1. Utilize TypeScript e Tailwind CSS de acordo com os padrões do projeto.
2. Prefira Server Components; use Client Components quando estado, eventos ou APIs do navegador forem necessários.
3. Use Lucide React como biblioteca padrão de ícones.
4. Centralize HTTP em `services/api.ts` e serviços por domínio.
5. Verifique `package.json` antes de usar bibliotecas. Não instale dependências sem autorização.
6. Respeite `package.json`, `tsconfig.json`, `next.config.ts`, configuração do ESLint, Tailwind e demais arquivos existentes.
7. Antes de usar APIs ou convenções do Next.js, consulte a documentação da versão instalada em `node_modules/next/dist/docs/` quando pertinente.
8. Não faça upgrades de dependências ou alterações de configuração fora do escopo solicitado.

## 3. Arquitetura de diretórios

O frontend **não utiliza `src/`**. Os arquivos ficam diretamente na raiz do projeto.

Estrutura de referência — adapte à estrutura real existente, sem criar diretórios ou arquivos antecipadamente:

```text
study-flow-front/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   └── register/
│   ├── (dashboard)/
│   │   ├── dashboard/
│   │   ├── calendar/
│   │   ├── subjects/
│   │   └── settings/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/
│   ├── layout/
│   └── features/
│       ├── subjects/
│       ├── calendar/
│       ├── dashboard/
│       ├── reviews/
│       └── simulations/
├── services/
│   ├── api.ts
│   └── ...
├── hooks/
├── types/
├── lib/
├── public/
├── AGENTS.md
└── package.json
```

Responsabilidades:
- `app/`: rotas, páginas e layouts.
- `components/ui/`: componentes de interface reutilizáveis e neutros em relação ao domínio.
- `components/layout/`: sidebar, header e estrutura compartilhada.
- `components/features/`: componentes específicos de funcionalidades.
- `services/`: comunicação com a API, organizada por domínio.
- `hooks/`: hooks compartilhados e integração de componentes com serviços.
- `types/`: tipos e contratos TypeScript.
- `lib/`: utilitários e configurações auxiliares.

Regras arquiteturais:
1. Não criar `src/`.
2. Não colocar toda a lógica dentro de páginas ou componentes visuais.
3. Não fazer chamadas HTTP diretamente nas páginas: utilizar services e hooks apropriados.
4. Não misturar componentes genéricos com componentes de uma feature.
5. Não criar abstrações ou componentes só por preferência; abstraia quando houver reutilização ou ganho real de clareza/manutenção.
6. Antes de criar algo, procure se já existe uma solução equivalente.
7. Não mover ou renomear arquivos sem necessidade.
8. Mantenha imports e dependências organizados.

## 4. Regras arquiteturais e funcionais do StudyFlow

### 4.1 Planejamento e calendário

O calendário deve ser construído a partir de **projeção dinâmica**, não de um processo de geração persistente de calendário nem de uma versão de geração.

- O frontend deve consumir o endpoint de projeção de calendário definido no backend. A referência arquitetural atual é `GET /calendar/projection?month=&year`; confirme o contrato real e os parâmetros no backend/OpenAPI antes de codificar.
- A projeção é calculada dinamicamente a partir das configurações e prioridades vigentes.
- Alterações nas configurações não devem exigir que o frontend dispare uma operação de geração em massa ou replanejamento.
- O calendário deve apresentar a projeção e o histórico/sessões reais de acordo com a regra implementada no backend.
- Quando houver sessão de estudo real para uma data/atividade, a resposta visual deve privilegiar a sessão real em vez de duplicar a projeção correspondente. Confirme a semântica e a identidade usada para correlacionar os itens no contrato da API.
- Não invente estados “pendente”, “concluído” ou “perdido”: represente os estados fornecidos pelo backend.
- Não reintroduza a rota ou fluxo de replanejamento manual `/replan` se ele não existir mais no backend.
- Não crie DTOs ou endpoints antigos de calendário por suposição.

### 4.2 Matérias, tópicos e prioridades

- Matérias contêm tópicos e subtópicos conforme o modelo real do backend.
- Prioridades devem ser exibidas e editadas usando os valores e limites do contrato existente.
- Ordenação de tópicos/subtópicos deve respeitar o escopo e a semântica implementados no backend.
- Não calcule no frontend a distribuição de estudos, prioridades, progresso ou ordenação que seja responsabilidade do backend, salvo se o contrato exigir explicitamente.

### 4.3 Sessões, revisões e simulados

- O histórico de estudo deve representar sessões reais persistidas pelo backend.
- A interface de registro de sessão deve respeitar os campos efetivamente definidos no DTO. O modelo atual inclui registro de questões corretas e incorretas; confirmar os nomes e validações exatos no contrato.
- Revisões e simulados devem ser tratados de acordo com a arquitetura e os endpoints atuais, sem assumir que são sessões de estudo projetadas.
- Configuração de simulado semanal usa, conforme a arquitetura atual, `weeklyMockEnabled` e `weeklySimulationDay` (`DayOfWeek`); confirmar os nomes, valores e contrato exatos no backend.
- O dia de simulado deve ser representado de acordo com a regra do backend; não mostrar matérias de estudo nesse dia se a projeção retornada indicar que o dia é reservado ao simulado.
- Não manter no frontend regras de comportamento de simulados que contrariem o backend.

### 4.4 Fonte de verdade

O backend é a fonte de verdade para:
- Contratos e validações;
- Cálculos de projeção e distribuição;
- Estados de sessões, revisões e simulados;
- Prioridades e regras de ordenação;
- Persistência e progresso.

Se o frontend e backend parecerem divergentes:
1. Verifique os DTOs, services, controllers e documentação OpenAPI.
2. Não “corrija” a regra no frontend com base em suposição.
3. Informe a divergência e proponha a correção apropriada.

## 5. Identidade visual e design system

### 5.1 Direção visual

O StudyFlow utiliza uma identidade escura, minimalista e tecnológica, com laranja como destaque. A interface deve transmitir clareza, organização, profissionalismo e maturidade de produto SaaS.

Paleta de referência:
| Token/elemento | Cor de referência |
|---|---|
| Background principal | `#090909` |
| Superfície | `#111111` |
| Superfície secundária | `#181818` |
| Borda | `#292929` |
| Texto principal | `#F5F5F5` |
| Texto secundário | `#A1A1AA` |
| Laranja de destaque | `#FF7518` |
| Hover laranja | `#E9650D` |

As cores são referências; antes de criar estilos, procure tokens e variáveis já definidos em `globals.css` ou nos componentes. Não introduza uma segunda paleta sem motivo.

### 5.2 Princípios de composição

- Cada elemento deve ter função visual ou funcional clara.
- Priorize hierarquia, tipografia, espaçamento, alinhamento, contraste e agrupamento semântico.
- Use espaço negativo deliberadamente.
- Crie uma composição adequada à finalidade de cada página.
- As páginas podem ter layouts distintos, mas devem compartilhar a mesma linguagem visual.
- Não use cards como estrutura universal.
- Não adicione elementos decorativos apenas para preencher espaços.
- Não torne uma interface simples artificialmente complexa para parecer “premium”.
- Não use bordas, sombras ou cores fortes como solução automática para hierarquia.
- O laranja deve ser um destaque pontual, não aplicado indiscriminadamente.

### 5.3 Evitar

Não introduza sem justificativa clara:
- Grids de cards repetitivos;
- Containers aninhados excessivamente;
- Gradientes aleatórios;
- Glow ou sombras exageradas;
- Glassmorphism/blur em excesso;
- Elementos flutuantes decorativos;
- Ícones sem função;
- Animações que competem com o conteúdo;
- Estilos visuais concorrentes na mesma página;
- Tipografia excessivamente estilizada que prejudique a leitura.

### 5.4 Reutilização visual

Antes de criar um novo componente ou padrão:
1. Inspecione a página e componentes existentes.
2. Procure padrões visuais já estabelecidos.
3. Reutilize tokens e componentes existentes quando apropriado.
4. Não copie um layout inteiro de outra página se a finalidade for diferente.
5. Não altere sidebar, header ou identidade global em uma tarefa localizada, a menos que solicitado ou necessário.

## 6. Processo de criação e refinamento visual

Antes de implementar uma tela ou alteração significativa:
1. Entenda a finalidade da página e a ação principal do usuário.
2. Inspecione o layout, componentes e tokens existentes.
3. Identifique os dados e estados necessários a partir dos contratos reais.
4. Defina a hierarquia: informação principal, secundária, ação prioritária e auxiliares.
5. Escolha a composição mais simples que atenda ao objetivo.
6. Implemente mantendo a identidade do StudyFlow.

Durante refinamentos:
- Corrija problemas identificados em vez de reinventar a interface inteira.
- Preserve os elementos que já estão visualmente bons e funcionando.
- Não faça mudanças estéticas fora do escopo.
- Não interprete “moderno”, “premium” ou “bonito” como autorização para adicionar efeitos indiscriminadamente.
- Se houver referência visual fornecida pelo usuário, priorize-a, respeitando as regras funcionais e a identidade do projeto.

## 7. Motion design e GSAP

As animações devem apoiar feedback, transição, continuidade ou hierarquia; não devem competir com o conteúdo.

- Use animações sutis, intencionais e consistentes.
- Evite animar cada elemento individual sem necessidade.
- Evite stagger excessivo, grandes deslocamentos, elasticidade exagerada ou animações simultâneas demais.
- Respeite `prefers-reduced-motion`.
- Evite layout shift e não esconda conteúdo essencial caso a animação não seja executada.
- Use GSAP quando houver benefício real; para transições simples, CSS pode ser suficiente.
- Ao criar timelines, selecione elementos de forma robusta e verifique se os alvos existem.
- Limpe timelines, tweens e listeners ao desmontar componentes.
- Não introduza uma biblioteca de animação adicional sem autorização.

## 8. Responsividade e acessibilidade

Todas as interfaces devem funcionar em desktop, tablet e smartphone.

- Não trate desktop como único contexto.
- Adapte densidade, navegação, tabelas, calendários, modais e controles a telas menores.
- Evite overflow horizontal involuntário.
- Sidebar e header devem manter comportamento responsivo consistente com o layout existente.
- Utilize HTML semântico.
- Associe labels aos campos.
- Garanta navegação por teclado e foco visível.
- Use `aria-label`/ARIA quando necessário, sem substituir semântica HTML.
- Não comunique estado apenas por cor.
- Garanta contraste adequado.
- Modais e menus devem ser acessíveis por teclado.
- Respeite `prefers-reduced-motion`.

## 9. Comunicação com a API

### Axios e services

- Use a instância central em `services/api.ts`.
- Organize serviços por domínio.
- Não crie instâncias Axios independentes em cada service.
- Use interceptors somente quando necessários, seguindo o mecanismo de autenticação já existente.
- Use variáveis de ambiente para configurações externas.
- Não exponha segredos ou tokens.

### Contratos

1. Consulte controllers, DTOs, services ou OpenAPI do backend antes de integrar.
2. Não invente endpoints, métodos HTTP, campos, enums ou respostas.
3. Não mantenha tipos duplicados ou incompatíveis com o contrato.
4. Não simule dados em produção.
5. Trate erros HTTP com feedback útil ao usuário.
6. Não coloque lógica de negócio do backend em componentes.
7. Se o contrato não estiver disponível, sinalize a lacuna em vez de adivinhar.

## 10. Gerenciamento de estado e formulários

- Use `useState` para estado local simples.
- Use `useEffect` somente para sincronização com sistemas externos ou efeitos necessários.
- Evite estados duplicados e prop drilling excessivo.
- Use TanStack React Query para dados remotos se estiver instalado e já adotado.
- Mantenha query keys consistentes.
- Após mutações, atualize ou invalide as consultas afetadas.
- Não adicione biblioteca global de estado sem justificativa e autorização.
- Utilize as bibliotecas de formulário e validação já instaladas; verifique o projeto antes de introduzir outras.
- Evite envio duplicado e apresente erros de validação claros.

## 11. UX e componentes de interação

Toda interação assíncrona ou relevante deve oferecer feedback apropriado:
- Loading e skeletons quando adequados;
- Estado vazio com orientação útil;
- Mensagens de sucesso e erro;
- Confirmação para ações destrutivas;
- Botões desabilitados durante operações;
- Validação de formulários;
- Feedback para operações assíncronas.

Evite `alert()` nativo do navegador.

Modais devem:
- Possuir hierarquia e foco acessíveis;
- Organizar campos claramente;
- Oferecer ações explícitas de cancelar e confirmar;
- Exibir validações;
- Prevenir envio duplicado;
- Fechar após sucesso quando apropriado.

## 12. Qualidade e limites de escopo

O código deve ser legível, tipado, organizado e consistente com os padrões existentes.

Evite:
- `any` sem justificativa;
- Duplicação;
- Componentes ou funções monolíticas;
- Regras de negócio em componentes visuais;
- Comentários redundantes;
- Dependências desnecessárias;
- Supressão de erros sem investigação;
- Refatorações fora do escopo;
- Alterações em funcionalidades não relacionadas.

Respeite explicitamente o escopo solicitado pelo usuário. Se uma mudança transversal for realmente necessária, explique o motivo.

## 13. Processo de desenvolvimento e verificação

Antes de implementar:
1. Analise a estrutura e o código existente.
2. Identifique componentes, hooks, services e tokens reutilizáveis.
3. Consulte os contratos reais do backend.
4. Verifique dependências e configurações.
5. Planeje uma solução proporcional ao escopo.

Após implementar:
1. Verifique estados de loading, erro, vazio e sucesso pertinentes.
2. Verifique responsividade.
3. Verifique teclado e acessibilidade nos controles afetados.
4. Execute ESLint.
5. Execute build/type-check conforme scripts disponíveis.
6. Se houver navegador ou ferramenta de screenshot disponível, inspecione a interface renderizada e corrija problemas visuais.
7. Relate de forma concisa o que foi alterado e quais verificações foram executadas.

Não afirme que testes, build ou validação visual foram executados se não foram.

## 14. Prioridade das instruções

Durante o trabalho:
1. Respeite as solicitações explícitas do usuário, desde que não conflitem com requisitos técnicos ou de segurança.
2. Respeite os contratos reais e a arquitetura vigente do backend.
3. Respeite os arquivos e padrões existentes.
4. Respeite este documento e instruções específicas de diretório.
5. Prefira soluções simples, consistentes e visualmente intencionais.

**Diretriz final:** o StudyFlow deve parecer um produto real, com identidade visual coerente, interfaces adequadas à finalidade de cada tela, excelente experiência de uso e código sustentável. Sofisticação deve vir de composição, hierarquia, consistência e atenção aos detalhes — não de excesso de efeitos ou elementos.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->