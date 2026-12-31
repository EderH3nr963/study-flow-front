"use client";

import { ChevronDown, Plus, RefreshCw } from "lucide-react";
import { TopicList } from "./topic-list";
import { useSubjectsContext } from "./subjects-context";
import { SubjectColorPicker } from "./subject-color-picker";
import type { SubjectWithTopics } from "@/types/subjects.types";

interface SubjectItemProps {
  subject: SubjectWithTopics;
  expanded: boolean;
  onToggle: () => void;
}

function getPriority(priority?: number) {
  if (priority === 3)
    return {
      label: "Alta",
      className: "border-accent-orange/40 text-accent-orange",
      dot: "bg-accent-orange",
    };
  if (priority === 1)
    return {
      label: "Baixa",
      className: "border-border-warm text-text-warm",
      dot: "bg-muted-strong",
    };
  return {
    label: "Normal",
    className: "border-border-warm text-text-warm",
    dot: "bg-muted-strong",
  };
}

export function SubjectItem({ subject, expanded, onToggle }: SubjectItemProps) {
  const {
    reloadTopics,
    updateSubjectColor,
    isReordering,
    openCreateTopic,
    openContextMenu,
  } = useSubjectsContext();
  const subjectId = subject.id;

  if (!subjectId) return null;

  const topics = subject.topics;
  const topicCount = topics.length;
  const priority = getPriority(subject.priority);

  return (
    <div
      onContextMenu={(event) => {
        openContextMenu(event, {
          type: "subject",
          id: subjectId,
          name: subject.name ?? "Matéria",
          description: subject.description,
        });
      }}
      className={`overflow-hidden rounded-2xl border transition-all duration-200 ${
        expanded
          ? "border-border-warm bg-surface-hover/60"
          : "border-border-soft bg-surface-hover/30 hover:border-border-hover"
      }`}
    >
      <div className="flex w-full items-center gap-2 px-4 py-4">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          className="flex min-w-0 flex-1 items-center gap-3 text-left focus:outline-none"
        >
          <ChevronDown
            size={18}
            className={`shrink-0 text-text-muted transition-transform duration-300 ${
              expanded ? "" : "-rotate-90"
            }`}
          />
          <div className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-text-strong">
              {subject.name}
            </span>
            <span className="mt-0.5 block text-[11px] text-text-muted">
              {topicCount} {topicCount === 1 ? "tópico" : "tópicos"}
            </span>
          </div>
          <div
            className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium ${priority.className}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${priority.dot}`} />
            {priority.label}
          </div>
        </button>

        <SubjectColorPicker
          color={subject.color}
          onChange={(color) => {
            void updateSubjectColor(subjectId, color);
          }}
          disabled={isReordering}
        />
      </div>

      {expanded && (
        <div className="border-t border-border-warm px-3 pb-3 pt-3 sm:px-4">
          {subject.topicsError ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed border-border-warm px-3 py-3 text-xs text-text-muted">
              <span>Não foi possível carregar os tópicos desta matéria.</span>
              <button
                type="button"
                onClick={() => reloadTopics(subjectId)}
                disabled={isReordering}
                className="flex items-center gap-1.5 font-semibold text-accent-orange transition-colors hover:text-accent-light disabled:opacity-50"
              >
                <RefreshCw size={13} className={isReordering ? "animate-spin" : ""} />
                Tentar novamente
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <TopicList subjectId={subjectId} topics={topics} />
              <button
                type="button"
                onClick={() =>
                  openCreateTopic(subjectId, subject.name ?? "esta matéria")
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-orange transition-colors hover:text-accent-light"
              >
                <Plus size={14} />
                Adicionar tópico
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}


