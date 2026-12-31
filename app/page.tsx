"use client";

import { useRef } from "react";
import {
  BookOpen,
  Timer,
  Sparkles,
  ArrowRight,
  Target,
  Layers,
  BarChart3,
  ShieldCheck,
  ImageIcon,
} from "lucide-react";
import { useLandingAnimations } from "@/hooks/use-landing-animations";

// Componente da Barra de Navegação
const Navbar = () => (
  <nav
    data-nav
    className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-md border-b border-border/60"
  >
    <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 flex items-center justify-center rounded-sm">
          <img src="images/studyflow_logo.png" alt="Logo" />
        </div>
        <span className="text-lg font-bold tracking-tight text-text-main">
          StudyFlow
        </span>
      </div>

      <div className="hidden md:flex items-center gap-8 text-sm font-medium text-text-warm">
        <a
          href="#funcionalidades"
          className="hover:text-accent-orange transition-colors"
        >
          Funcionalidades
        </a>
        <a
          href="#demonstracao"
          className="hover:text-accent-orange transition-colors"
        >
          Plataforma
        </a>
        <a
          href="#metodologia"
          className="hover:text-accent-orange transition-colors"
        >
          Metodologia
        </a>
        <a
          href="#resultados"
          className="hover:text-accent-orange transition-colors"
        >
          Resultados
        </a>
      </div>

      <div className="flex items-center gap-3">
        <a
          href="/login"
          className="bg-surface-strong hover:bg-surface-active text-text-main px-4 py-2 rounded-sm text-sm font-medium border border-border transition-colors flex items-center gap-2"
        >
          Entrar <ArrowRight size={14} className="text-accent-orange" />
        </a>
        <a
          href="/register"
          className="hidden sm:inline-flex bg-accent-orange hover:bg-hover-orange text-white px-4 py-2 rounded-sm text-sm font-semibold transition-colors"
        >
          Criar conta
        </a>
      </div>
    </div>
  </nav>
);

// Componente de Card de Funcionalidade
const FeatureCard = ({
  icon: Icon,
  title,
  description,
  tag,
}: {
  icon: React.ComponentType<{ className: string; strokeWidth?: number }>;
  title: string;
  description: string;
  tag?: string;
}) => (
  <div className="group p-6 bg-surface border border-border/60 hover:border-accent-orange/40 transition-all duration-200 flex flex-col justify-between rounded-sm">
    <div>
      <div className="flex items-center justify-between mb-5">
        <div className="w-10 h-10 bg-surface-raised border border-border/80 flex items-center justify-center text-accent-orange rounded-sm">
          <Icon className="w-5 h-5" strokeWidth={1.75} />
        </div>
        {tag && (
          <span className="text-[10px] font-mono tracking-wider uppercase px-2 py-0.5 bg-accent-orange/10 border border-accent-orange/20 text-accent-orange rounded-sm">
            {tag}
          </span>
        )}
      </div>
      <h3 className="text-lg font-semibold text-text-main mb-2 tracking-tight">
        {title}
      </h3>
      <p className="text-text-secondary text-sm leading-relaxed mb-6">
        {description}
      </p>
    </div>

    <a
      href="/register"
      className="inline-flex items-center gap-2 text-xs font-semibold text-accent-orange hover:text-accent-light transition-colors group-hover:translate-x-0.5 transition-transform"
    >
      Explorar recurso <ArrowRight size={12} />
    </a>
  </div>
);

// Placeholder para Captura de Tela / Imagem da Aplicação
const ImagePlaceholder = ({
  aspectRatio = "aspect-[16/10]",
  caption,
  badge,
}: {
  aspectRatio?: string;
  caption?: string;
  badge?: string;
}) => (
  <div
    className={`relative w-full ${aspectRatio} bg-surface-card border border-border/80 rounded-sm overflow-hidden flex flex-col items-center justify-center group`}
  >
    {/* Grid visual background */}
    <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:24px_24px]" />

    {/* Glow sutil */}
    <div className="absolute -top-24 -right-24 w-48 h-48 bg-accent-orange/5 blur-3xl rounded-full" />

    {/* Conteúdo central de placeholder */}
    <div className="relative z-10 flex flex-col items-center text-center px-4">
      <div className="w-12 h-12 rounded-sm bg-surface-raised border border-border flex items-center justify-center text-text-muted mb-3 group-hover:border-accent-orange/40 group-hover:text-accent-orange transition-colors">
        <ImageIcon size={22} />
      </div>
      <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-1">
        {caption || "Espaço reservado para imagem da interface"}
      </p>
      <span className="text-[11px] text-text-secondary/70">
        (Substitua pelo print do sistema ou screenshot do dashboard)
      </span>
    </div>

    {badge && (
      <div className="absolute top-3 left-3 bg-surface-strong/90 backdrop-blur-sm border border-border px-2.5 py-1 rounded-sm text-[11px] font-mono text-text-warm">
        {badge}
      </div>
    )}

    {/* Simulação de barra de janela de app */}
    <div className="absolute top-0 left-0 right-0 h-7 bg-surface-secondary/80 border-b border-border/50 px-3 flex items-center gap-1.5">
      <div className="w-2.5 h-2.5 rounded-full bg-red-500/30" />
      <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/30" />
      <div className="w-2.5 h-2.5 rounded-full bg-green-500/30" />
      <span className="ml-2 text-[10px] font-mono text-text-muted/60 truncate">
        app.studyflow.com
      </span>
    </div>
  </div>
);

export default function Home() {
  const rootRef = useRef<HTMLElement>(null);

  useLandingAnimations(rootRef);

  return (
    <main
      ref={rootRef}
      className="min-h-screen bg-background text-text-main selection:bg-accent-orange/20 selection:text-accent-orange"
    >
      <Navbar />

      {/* Hero Section */}
      <section
        data-hero-section
        className="relative pt-28 pb-20 md:pt-36 md:pb-28 border-b border-border/40"
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Coluna de Conteúdo */}
            <div className="lg:col-span-6">
              <div
                data-hero-badge
                className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-accent-orange/10 border border-accent-orange/20 text-accent-orange text-xs font-semibold tracking-wide mb-6"
              >
                <Sparkles size={13} />
                Sistema de Planejamento de Estudos Inteligente
              </div>

              <h1
                data-hero-title
                className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-text-main leading-[1.15] mb-6"
              >
                Domine sua rotina com{" "}
                <span className="text-accent-orange">organização real</span>
              </h1>

              <p
                data-hero-desc
                className="text-text-secondary text-base sm:text-lg mb-8 max-w-xl leading-relaxed"
              >
                O StudyFlow calcula e organiza automaticamente suas sessões de
                estudo baseando-se em prioridades, tópicos pendentes e ritmo
                individual.
              </p>

              <div
                data-hero-cta
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-10"
              >
                <a
                  href="/register"
                  className="bg-accent-orange hover:bg-hover-orange text-white px-6 py-3.5 rounded-sm font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  Começar a organizar agora <ArrowRight size={16} />
                </a>
                <a
                  href="#demonstracao"
                  className="bg-surface hover:bg-surface-hover text-text-main px-6 py-3.5 rounded-sm font-medium text-sm border border-border transition-colors text-center"
                >
                  Ver a plataforma
                </a>
              </div>

              {/* Destaques rápidos */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-border/50 text-xs">
                <div data-hero-stat>
                  <div className="font-semibold text-text-main text-sm">
                    Sem datas fixas
                  </div>
                  <div className="text-text-muted mt-0.5">Cálculo dinâmico</div>
                </div>
                <div data-hero-stat>
                  <div className="font-semibold text-text-main text-sm">
                    Replanejamento
                  </div>
                  <div className="text-text-muted mt-0.5">
                    Rota adaptável em 1 clique
                  </div>
                </div>
                <div data-hero-stat>
                  <div className="font-semibold text-text-main text-sm">
                    Foco Total
                  </div>
                  <div className="text-text-muted mt-0.5">
                    Métodos integrados
                  </div>
                </div>
              </div>
            </div>

            {/* Coluna da Imagem Principal (Hero Image Container) */}
            <div className="lg:col-span-6">
              <div className="relative" data-hero-visual>
                {/* Visual Frame para Imagem Principal */}
                <div
                  data-hero-visual-inner
                  className="relative bg-surface border border-border rounded-sm p-2 shadow-2xl"
                >
                  <img
                    src="images/dashboard_page.png"
                    alt="Dashboard & Visão Geral dos Estudos"
                  />
                </div>

                {/* Floating Meta Tag 1 */}
                <div
                  data-float-card
                  className="hidden sm:flex absolute -bottom-5 -left-5 bg-surface-strong border border-border p-3.5 rounded-sm shadow-xl items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-sm bg-accent-orange/10 border border-accent-orange/30 flex items-center justify-center text-accent-orange">
                    <Target size={16} />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-text-main">
                      Meta Diária Atingida
                    </div>
                    <div className="text-[11px] text-text-muted">
                      3 de 3 tópicos concluídos
                    </div>
                  </div>
                </div>

                {/* Floating Meta Tag 2 */}
                <div
                  data-float-card
                  className="hidden sm:flex absolute -top-4 -right-4 bg-surface-strong border border-border p-3 rounded-sm shadow-xl items-center gap-2.5"
                >
                  <Timer size={15} className="text-accent-orange" />
                  <span className="text-xs font-mono text-text-main">
                    25:00 • Pomodoro Ativo
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust / Metodologias Bar */}
      <section className="py-10 border-b border-border/40 bg-surface/20">
        <div className="max-w-7xl mx-auto px-6">
          <p
            data-reveal
            className="text-center text-xs font-mono uppercase tracking-widest text-text-muted mb-6"
          >
            Baseado em metodologias comprovadas de aprendizado
          </p>
          <div
            data-stagger
            className="flex flex-wrap justify-center md:justify-between items-center gap-8 text-xs font-mono tracking-wider text-text-warm opacity-70"
          >
            <span className="px-3 py-1 bg-surface-raised border border-border/50 rounded-sm">
              REPETIÇÃO ESPAÇADA
            </span>
            <span className="px-3 py-1 bg-surface-raised border border-border/50 rounded-sm">
              POMODORO
            </span>
            <span className="px-3 py-1 bg-surface-raised border border-border/50 rounded-sm">
              ESTUDO POR CICLOS
            </span>
            <span className="px-3 py-1 bg-surface-raised border border-border/50 rounded-sm">
              REVISÃO ATIVA
            </span>
            <span className="px-3 py-1 bg-surface-raised border border-border/50 rounded-sm">
              ANALÍTICA DE DESEMPENHO
            </span>
          </div>
        </div>
      </section>

      {/* Seção de Funcionalidades */}
      <section id="funcionalidades" className="py-24 border-b border-border/40">
        <div className="max-w-7xl mx-auto px-6">
          <div
            data-reveal
            className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6"
          >
            <div>
              <span className="text-accent-orange font-mono text-xs uppercase tracking-widest mb-3 block">
                Recursos Principais
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-text-main">
                Projetado para o ritmo acadêmico real
              </h2>
            </div>
            <p className="text-text-secondary text-sm max-w-md">
              Ferramentas construídas com foco na eliminação de atrito e no
              ganho contínuo de consistência.
            </p>
          </div>

          <div
            data-stagger
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            <FeatureCard
              icon={Target}
              title="Planejamento Automático"
              description="A programação de estudos é projetada dinamicamente conforme as prioridades das matérias e suas configurações de estudo."
              tag="Inteligente"
            />

            <FeatureCard
              icon={Layers}
              title="Calendário Dinâmico"
              description="Acompanhe suas sessões de estudo previstas e seu histórico realizado em uma visualização integrada."
              tag="Destaque"
            />
            <FeatureCard
              icon={Timer}
              title="Sessões & Cronômetro"
              description="Registre o tempo exato em cada tópico e acumule métricas precisas sobre suas horas líquidas."
            />
            <FeatureCard
              icon={BarChart3}
              title="Métricas de Progresso"
              description="Visualize o avanço de cada disciplina com dados visuais claros de conclusão e evolução."
            />
          </div>
        </div>
      </section>

      {/* Seção da Plataforma / Espaço para Imagens das Telas */}
      <section
        id="demonstracao"
        className="py-24 border-b border-border/40 bg-surface/20"
      >
        <div className="max-w-7xl mx-auto px-6">
          <div data-reveal className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-accent-orange font-mono text-xs uppercase tracking-widest mb-3 block">
              Interface & Experiência
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-text-main mb-4">
              Conheça a plataforma por dentro
            </h2>
            <p className="text-text-secondary text-sm">
              Design escuro minimalista, focado na leitura sem distrações e na
              rápida tomada de ação.
            </p>
          </div>

          <div data-stagger className="grid lg:grid-cols-2 gap-8">
            {/* Imagem/Card 1 */}
            <div className="bg-surface border border-border rounded-sm p-4 flex flex-col justify-between">
              <img
                src="images/subjects_page.png"
                alt="Gerenciamento de Matérias"
              />
              <div className="mt-5">
                <h3 className="text-base font-semibold text-text-main mb-1">
                  Organização de Matérias
                </h3>
                <p className="text-text-secondary text-xs leading-relaxed">
                  Cadastre disciplinas, atribua graus de prioridade e fragmente
                  conteúdos em tópicos objetivos.
                </p>
              </div>
            </div>

            {/* Imagem/Card 2 */}
            <div className="bg-surface border border-border rounded-sm p-4 flex flex-col justify-between">
              <img
                src="images/calendar_page.png"
                alt="Calendário & Sessões Planejadas"
              />
              <div className="mt-5">
                <h3 className="text-base font-semibold text-text-main mb-1">
                  Visão de Calendário
                </h3>
                <p className="text-text-secondary text-xs leading-relaxed">
                  Acompanhe quais disciplinas estudar em cada dia sem a pressão
                  de datas finais inflexíveis.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seção de Resultados & Indicadores */}
      <section id="resultados" className="py-24 border-b border-border/40">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div data-reveal className="lg:col-span-5">
              <span className="text-accent-orange font-mono text-xs uppercase tracking-widest mb-3 block">
                Impacto no Aprendizado
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-text-main mb-6 leading-tight">
                Mais consistência e menos ansiedade de planejamento
              </h2>
              <p className="text-text-secondary text-sm leading-relaxed mb-8">
                Deixe a matemática da distribuição de horários para o sistema e
                concentre 100% da sua energia na execução do estudo.
              </p>

              <div className="space-y-4 text-xs font-medium text-text-warm">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="text-accent-orange w-4 h-4 shrink-0" />
                  <span>Distribuição equilibrada por carga horária real</span>
                </div>
                <div className="flex items-center gap-3">
                  <ShieldCheck className="text-accent-orange w-4 h-4 shrink-0" />
                  <span>Redução de acumulo de matérias negligenciadas</span>
                </div>
                <div className="flex items-center gap-3">
                  <ShieldCheck className="text-accent-orange w-4 h-4 shrink-0" />
                  <span>Rastreabilidade de horas líquidas dedicadas</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div
                data-stagger
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                <div className="p-6 bg-surface border border-border rounded-sm">
                  <div className="text-3xl font-mono font-bold text-accent-orange mb-2">
                    100%
                  </div>
                  <div className="text-sm font-semibold text-text-main mb-1">
                    Rotina Dinâmica
                  </div>
                  <p className="text-text-secondary text-xs leading-relaxed">
                    Ajuste automático de prazos e sequências conforme a
                    conclusão efetiva.
                  </p>
                </div>

                <div className="p-6 bg-surface border border-border rounded-sm">
                  <div className="text-3xl font-mono font-bold text-accent-orange mb-2">
                    +3.5h
                  </div>
                  <div className="text-sm font-semibold text-text-main mb-1">
                    Economia de Tempo
                  </div>
                  <p className="text-text-secondary text-xs leading-relaxed">
                    Tempo economizado semanalmente na montagem de cronogramas
                    manuais.
                  </p>
                </div>

                <div className="p-6 bg-surface border border-border rounded-sm">
                  <div className="text-3xl font-mono font-bold text-accent-orange mb-2">
                    0
                  </div>
                  <div className="text-sm font-semibold text-text-main mb-1">
                    Complicação
                  </div>
                  <p className="text-text-secondary text-xs leading-relaxed">
                    Sem planilhas confusas ou configurações excessivamente
                    complexas.
                  </p>
                </div>

                <div className="p-6 bg-surface border border-border rounded-sm">
                  <div className="text-3xl font-mono font-bold text-accent-orange mb-2">
                    24/7
                  </div>
                  <div className="text-sm font-semibold text-text-main mb-1">
                    Acesso Centralizado
                  </div>
                  <p className="text-text-secondary text-xs leading-relaxed">
                    Seus dados de estudo sincronizados e acessíveis em qualquer
                    dispositivo.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div
            data-reveal
            className="relative bg-surface-card border border-border/80 p-8 sm:p-14 rounded-sm overflow-hidden"
          >
            <div
              data-cta-glow
              className="absolute -top-24 -right-24 w-96 h-96 bg-accent-orange/10 blur-3xl rounded-full pointer-events-none"
            />

            <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8">
                <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-text-main mb-4">
                  Pronto para transformar sua rotina de estudos?
                </h2>
                <p className="text-text-secondary text-sm sm:text-base max-w-xl">
                  Crie sua conta no StudyFlow e experimente um fluxo de
                  aprendizado com clareza, foco e organização diária.
                </p>
              </div>

              <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 justify-end">
                <a
                  href="/register"
                  className="bg-accent-orange hover:bg-hover-orange text-white px-6 py-3.5 rounded-sm font-semibold text-sm transition-all flex items-center justify-center gap-2 text-center"
                >
                  Criar conta gratuitamente <ArrowRight size={16} />
                </a>
                <a
                  href="/login"
                  className="bg-surface-strong hover:bg-surface-active text-text-main px-6 py-3.5 rounded-sm font-medium text-sm border border-border transition-colors text-center"
                >
                  Já tenho conta
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border/50 bg-surface/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 bg-accent-orange rounded-sm flex items-center justify-center">
                  <BookOpen className="text-white w-3.5 h-3.5" />
                </div>
                <span className="text-base font-bold text-text-main tracking-tight">
                  StudyFlow
                </span>
              </div>
              <p className="text-text-muted text-xs leading-relaxed max-w-xs">
                Plataforma de planejamento inteligente para estudantes que
                buscam alto desempenho e constância.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-mono uppercase tracking-wider text-text-main mb-4">
                Plataforma
              </h4>
              <ul className="space-y-2.5 text-xs text-text-warm">
                <li>
                  <a
                    href="#funcionalidades"
                    className="hover:text-accent-orange transition-colors"
                  >
                    Funcionalidades
                  </a>
                </li>
                <li>
                  <a
                    href="#demonstracao"
                    className="hover:text-accent-orange transition-colors"
                  >
                    Demonstração
                  </a>
                </li>
                <li>
                  <a
                    href="#resultados"
                    className="hover:text-accent-orange transition-colors"
                  >
                    Resultados
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-mono uppercase tracking-wider text-text-main mb-4">
                Acesso
              </h4>
              <ul className="space-y-2.5 text-xs text-text-warm">
                <li>
                  <a
                    href="/login"
                    className="hover:text-accent-orange transition-colors"
                  >
                    Login
                  </a>
                </li>
                <li>
                  <a
                    href="/register"
                    className="hover:text-accent-orange transition-colors"
                  >
                    Cadastro
                  </a>
                </li>
                <li>
                  <a
                    href="/replan"
                    className="hover:text-accent-orange transition-colors"
                  >
                    Replanejamento
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-mono uppercase tracking-wider text-text-main mb-4">
                Desenvolvimento
              </h4>
              <p className="text-xs text-text-muted leading-relaxed">
                Desenvolvido com Next.js, React, TypeScript e Tailwind CSS.
              </p>
            </div>
          </div>

          <div className="pt-8 border-t border-border/30 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-text-muted">
            <p>© 2026 StudyFlow. Todos os direitos reservados.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-text-main transition-colors">
                Termos de Uso
              </a>
              <a href="#" className="hover:text-text-main transition-colors">
                Privacidade
              </a>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
