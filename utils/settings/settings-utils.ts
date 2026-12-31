/**
 * Retorna a descrição amigável para a prioridade da matéria.
 * @param priority Prioridade da matéria (1 a 3)
 */
export function getPriorityDescription(priority: number): string {
  if (priority <= 1) return "Prioridade baixa";
  if (priority >= 3) return "Prioridade alta";
  return "Prioridade normal";
}

/**
 * Retorna o label amigável para o dia do simulado.
 * @param dayValue Valor do dia da semana (ex: 'MONDAY')
 * @param studyDays Lista de opções de dias
 */
export function getDayLabel(
  dayValue: string | null,
  studyDays: { value: string; fullLabel: string }[],
): string {
  if (!dayValue) return "—";
  return studyDays.find((day) => day.value === dayValue)?.fullLabel || "—";
}