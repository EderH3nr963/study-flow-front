"use client";

import { useStudySettings } from "@/hooks/use-study-settings";
import { Section } from "./section";
import { ChoiceGroup } from "./choice-group";
import { PriorityBar } from "./priority-bar";
import { CalendarDays } from "lucide-react";
import { STUDY_DAYS } from "./settings.constants";
import { Check, Loader2, Save } from "lucide-react";

export function StudySettingsTab() {
  const {
    selectedDays,
    subjectsPerDay,
    reviewsPerDay,
    weeklyMockEnabled,
    weeklyMockDay,
    subjects,
    loading,
    loadError,
    saving,
    saved,
    saveError,
    toggleDay,
    updateSubjectPriority,
    saveSettings,
    weeklyMockDayLabel,
    reload,
    setSubjectsPerDay,
    setReviewsPerDay,
    setWeeklyMockEnabled,
    setWeeklyMockDay,
  } = useStudySettings();

  return (
    <div className="space-y-7">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <CalendarDays size={19} className="text-accent-orange" />
          <h2 className="font-serif text-2xl text-text-strong">
            Plano de estudos
          </h2>
        </div>
        <p className="max-w-2xl text-sm leading-relaxed text-text-muted">
          Personalize sua rotina. As alterações serão aplicadas às próximas
          sessões, preservando seu histórico de estudos.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center gap-3 rounded-xl border border-border-warm bg-surface-card p-8 text-sm text-text-muted">
          <Loader2 size={17} className="animate-spin text-accent-orange" />
          Carregando configurações de estudo...
        </div>
      ) : loadError ? (
        <div className="space-y-4 rounded-xl border border-border-warm bg-surface-card p-6">
          <p className="text-sm text-text-muted">{loadError}</p>
          <button
            type="button"
            onClick={() => reload()}
            className="rounded border border-border-warm px-4 py-2 text-sm font-semibold text-accent-orange hover:bg-accent-orange/10 transition-colors"
          >
            Tentar novamente
          </button>
        </div>
      ) : (
        <>
          {/* Study routine */}
          <div className="space-y-5">
            <Section
              title="Dias de estudo"
              description="Escolha os dias em que deseja receber novas sessões."
            >
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                {STUDY_DAYS.map((day) => {
                  const selected = selectedDays.includes(day.value);

                  return (
                    <button
                      key={day.value}
                      type="button"
                      onClick={() => toggleDay(day.value)}
                      aria-pressed={selected}
                      className={`flex h-11 items-center justify-center rounded-sm border text-sm font-semibold transition-colors duration-200 ${
                        selected
                          ? "border-accent-orange bg-accent-orange text-on-accent"
                          : "border-border-warm bg-surface-raised text-text-warm hover:border-accent-orange/50 hover:text-white"
                      }`}
                    >
                      {day.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-text-muted">
                {selectedDays.length} de 7 dias selecionados
              </p>
            </Section>

            <Section
              title="Matérias por dia"
              description="Quantidade de matérias que serão distribuídas em cada dia de estudo."
            >
              <ChoiceGroup
                options={[1, 2, 3, 4, 5]}
                value={subjectsPerDay}
                onChange={setSubjectsPerDay}
              />
            </Section>

            <Section
              title="Revisões por dia"
              description="Quantidade de revisões que serão programadas para cada dia de estudo."
            >
              <ChoiceGroup
                options={[1, 2, 3, 4, 5]}
                value={reviewsPerDay}
                onChange={setReviewsPerDay}
              />
            </Section>

            <Section
              title="Simulado semanal"
              description="Ative a realização de simulados e escolha em qual dia da semana deseja realizá-los."
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-sm border border-border-warm bg-surface-raised p-4">
                  <div>
                    <p className="text-sm font-semibold text-text-strong">
                      Simulado semanal
                    </p>
                    <p className="mt-1 text-xs text-text-muted">
                      {weeklyMockEnabled
                        ? "Simulados ativados."
                        : "Simulados desativados."}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={weeklyMockEnabled}
                    onClick={() => setWeeklyMockEnabled(!weeklyMockEnabled)}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 ${
                      weeklyMockEnabled ? "bg-accent-orange" : "bg-border-hover"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-transform duration-200 ${
                        weeklyMockEnabled ? "translate-x-0" : "-translate-x-4"
                      }`}
                    />
                  </button>
                </div>

                {weeklyMockEnabled && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-text-warm">
                      Dia do simulado
                    </p>

                    <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                      {STUDY_DAYS.map((day) => {
                        const selected = weeklyMockDay === day.value;

                        return (
                          <button
                            key={day.value}
                            type="button"
                            onClick={() => setWeeklyMockDay(day.value)}
                            aria-pressed={selected}
                            className={`flex h-11 items-center justify-center rounded-sm border text-sm font-semibold transition-colors duration-200 ${
                              selected
                                ? "border-accent-orange bg-accent-orange text-on-accent"
                                : "border-border-warm bg-surface-raised text-text-warm hover:border-accent-orange/50 hover:text-white"
                            }`}
                          >
                            {day.label}
                          </button>
                        );
                      })}
                    </div>

                    <p className="text-xs text-text-muted">
                      Seus simulados serão programados para{" "}
                      {weeklyMockDayLabel ?? "—"}.
                    </p>
                  </div>
                )}
              </div>
            </Section>

            <Section
              title="Prioridade das matérias"
              description="Defina a prioridade de cada matéria no planejamento. Os valores vão de 1 (menos) a 3 (mais)."
            >
              {subjects.length === 0 ? (
                <p className="rounded-sm border border-dashed border-border-warm bg-surface-raised p-4 text-xs text-text-muted">
                  Nenhuma matéria cadastrada. Adicione matérias para definir
                  prioridades.
                </p>
              ) : (
                <div className="space-y-3">
                  {subjects.map((subject) => {
                    if (!subject.id) return null;

                    const subjectId = subject.id;
                    const value = subject.priority ?? 2;

                    return (
                      <div
                        key={subjectId}
                        className="rounded-sm border border-border-warm bg-surface-raised p-4"
                      >
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                          <div className="min-w-0">
                            <h4 className="text-sm font-semibold text-text-strong">
                              {subject.name}
                            </h4>

                            <p className="mt-1 text-xs text-text-muted">
                              {value <= 1
                                ? "Prioridade baixa"
                                : value >= 3
                                  ? "Prioridade alta"
                                  : "Prioridade normal"}
                            </p>
                          </div>

                          <div className="w-full sm:w-64">
                              <PriorityBar
                                value={value}
                                onChange={(next) =>
                                  updateSubjectPriority(subjectId, next)
                                }
                              />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Section>
          </div>

          {/* Save */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs text-text-muted">
                As configurações devem ser salvas para serem aplicadas.
              </p>
              {saveError && (
                <p className="text-xs text-text-muted">{saveError}</p>
              )}
            </div>

            <button
              type="button"
              onClick={saveSettings}
              disabled={saving}
              className="flex flex-row items-center gap-x-2 rounded-sm bg-accent-orange px-5 py-2.5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-medium active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={17} className="animate-spin" />
              ) : saved ? (
                <Check size={17} />
              ) : (
                <Save size={17} />
              )}
              {saving
                ? "Salvando..."
                : saved
                  ? "Configurações salvas"
                  : "Salvar alterações"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
