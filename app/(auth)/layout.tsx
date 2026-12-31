import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, BarChart3, CalendarDays, Timer } from "lucide-react";
import { AuthShell } from "@/components/features/auth/auth-shell";

const HIGHLIGHTS = [
  {
    icon: CalendarDays,
    title: "Projeção dinâmica",
    description: "Seu calendário acompanha seu ritmo e suas prioridades.",
  },
  {
    icon: Timer,
    title: "Sessões com foco",
    description: "Registre tempo líquido, questões e anotações em um só lugar.",
  },
  {
    icon: BarChart3,
    title: "Evolução clara",
    description: "Visualize progresso por matéria e histórico de desempenho.",
  },
] as const;

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthShell>
      {/* Painel institucional (desktop) */}
      <aside className="relative hidden overflow-hidden border-r border-border-subtle bg-background-alt p-10 lg:col-span-6 lg:flex lg:flex-col lg:justify-between xl:col-span-7 xl:p-14">
        <div
          data-auth-glow
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-accent-orange/[0.06] blur-3xl"
        />
        <div
          data-auth-glow
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 right-0 h-80 w-80 rounded-full bg-accent-orange/[0.04] blur-3xl"
        />

        <div data-auth-brand className="relative z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/40"
          >
            <Image
              src="/images/studyflow_logo.png"
              alt="StudyFlow Logo"
              width={36}
              height={36}
              className="object-contain"
              priority
            />
            <span className="text-lg font-bold tracking-tight text-text-main">
              StudyFlow
            </span>
          </Link>
        </div>

        <div className="relative z-10 max-w-lg py-12">
          <p
            data-auth-eyebrow
            className="text-xs font-medium uppercase tracking-[0.16em] text-accent-orange"
          >
            Planejamento inteligente
          </p>
          <h1
            data-auth-title
            className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-text-strong xl:text-4xl"
          >
            Sua rotina de estudos, organizada no seu ritmo.
          </h1>
          <p
            data-auth-desc
            className="mt-4 text-sm leading-relaxed text-text-muted sm:text-base"
          >
            Acompanhe matérias, projeções diárias, revisões e desempenho em um
            espaço calmo e direto ao ponto.
          </p>

          <ul className="mt-10 space-y-5">
            {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
              <li
                key={title}
                data-auth-highlight
                className="flex items-start gap-3.5"
              >
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-hover text-accent-orange">
                  <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-medium text-text-main">{title}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-text-muted">
                    {description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p data-auth-footer className="relative z-10 text-xs text-muted-soft">
          © 2026 StudyFlow · Organização para quem leva os estudos a sério.
        </p>
      </aside>

      {/* Painel do formulário */}
      <main className="flex flex-col justify-between px-5 py-6 sm:px-8 sm:py-8 lg:col-span-6 lg:px-12 xl:col-span-5 xl:px-16">
        <header
          data-auth-header
          className="flex items-center justify-between lg:justify-end"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/40 lg:hidden"
          >
            <Image
              src="/images/studyflow_logo.png"
              alt="StudyFlow Logo"
              width={32}
              height={32}
              className="object-contain"
              priority
            />
            <span className="text-base font-bold tracking-tight text-text-main">
              StudyFlow
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-text-muted transition-colors hover:text-text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/40"
          >
            <ArrowLeft size={14} strokeWidth={1.8} aria-hidden="true" />
            Voltar ao início
          </Link>
        </header>

        <div className="my-auto flex w-full justify-center py-8 sm:py-10">
          {children}
        </div>

        <p className="text-center text-xs text-muted-soft lg:hidden">
          © 2026 StudyFlow
        </p>
      </main>
    </AuthShell>
  );
}
