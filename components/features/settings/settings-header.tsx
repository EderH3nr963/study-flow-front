import { Sparkles } from "lucide-react";

export function SettingsHeader() {
  return (
    <header className="border-b border-border-subtle pb-4">
      <div className="flex items-center gap-2">
        <span className="h-px w-7 bg-accent-orange" />
        <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent-orange">
          Personalização
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl tracking-tight text-text-strong">
            Configurações
          </h1>
          <p className="mt-2 text-sm text-text-muted">
            Ajuste sua experiência de estudos.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-border-warm bg-surface-hover px-3 py-2 text-xs text-text-warm sm:flex">
          <Sparkles size={14} className="text-accent-orange" />
          Seu espaço de estudos
        </div>
      </div>
    </header>
  );
}