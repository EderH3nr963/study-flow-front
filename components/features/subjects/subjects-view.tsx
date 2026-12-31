"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  BookCheck,
  GripVertical,
  Layers3,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { materiaService } from "@/services/materia";
import { topicoService } from "@/services/topico";
import { SubjectItem } from "./subject-item";
import { SubjectsContext } from "./subjects-context";
import { SubjectCreateModal } from "./subject-create-modal";
import { TopicCreateModal } from "./topic-create-modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  ContextMenu,
  ContextMenuItem,
  ContextMenuSeparator,
} from "@/components/ui/context-menu";
import { moveItem } from "./dnd";
import type { SubjectWithTopics, ContextMenuTarget } from "@/types/subjects.types";
import type { SubjectResponse, TopicResponse } from "@/services/types/api";

type SubjectFormState = { subject?: SubjectResponse };

type TopicFormState =
  | {
      mode: "create";
      materiaId: string;
      parentLabel: string;
    }
  | {
      mode: "edit";
      materiaId: string;
      parentLabel: string;
      topic: TopicResponse;
    };

export function SubjectsView() {
  const [subjects, setSubjects] = useState<SubjectWithTopics[]>([]);
  const [expandedSubjects, setExpandedSubjects] = useState<Set<string>>(
    new Set(),
  );
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [movingId, setMovingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [subjectForm, setSubjectForm] = useState<SubjectFormState | null>(null);
  const [topicForm, setTopicForm] = useState<TopicFormState | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContextMenuTarget | null>(
    null,
  );
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    target: ContextMenuTarget;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setLoadError(null);

      try {
        const materiaList = await materiaService.listar();
        const withTopics = await Promise.all(
          materiaList.map(async (subject): Promise<SubjectWithTopics> => {
            if (!subject.id) {
              return { ...subject, topics: [] };
            }
            // Since materiaResponse now includes topicos, we can directly use subject.topicos
            return { ...subject, topics: subject.topics || [] };
          }),
        );

        if (cancelled) return;

        setSubjects(withTopics);
        setExpandedSubjects((current) => {
          if (current.size > 0) return current;
          const firstId = withTopics.find((subject) => subject.id)?.id;
          return firstId ? new Set([firstId]) : current;
        });
      } catch {
        if (!cancelled) {
          setLoadError(
            "Não foi possível carregar suas matérias. Tente novamente.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  function toggleSubject(id: string) {
    setExpandedSubjects((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function reloadTopics(subjectId: string) {
    setSubjects((current) =>
      current.map((subject) =>
        subject.id === subjectId ? { ...subject, topicsError: false } : subject,
      ),
    );

    try {
      const materiaList = await materiaService.listar();
      const updatedSubject = materiaList.find((m) => m.id === subjectId);
      setSubjects((current) =>
        current.map((subject) =>
          subject.id === subjectId
            ? { ...subject, topics: updatedSubject?.topics || [], topicsError: false }
            : subject,
        ),
      );
    } catch {
      setSubjects((current) =>
        current.map((subject) =>
          subject.id === subjectId
            ? { ...subject, topicsError: true }
            : subject,
        ),
      );
    }
  }

  async function reorderTopics(
    subjectId: string,
    fromIndex: number,
    insertionIndex: number,
  ) {
    const subject = subjects.find((item) => item.id === subjectId);
    const topic = subject?.topics[fromIndex];
    if (!topic?.id) return;

    const previous = subjects;
    setSubjects((current) =>
      current.map((item) =>
        item.id === subjectId
          ? { ...item, topics: moveItem(item.topics, fromIndex, insertionIndex) }
          : item,
      ),
    );
    setMovingId(topic.id);
    setActionError(null);

    try {
      await topicoService.mover(topic.id, { targetPosition: insertionIndex + 1 });
    } catch {
      setSubjects(previous);
      setActionError(
        "Não foi possível reordenar os tópicos. A ordem foi restaurada.",
      );
    } finally {
      setMovingId(null);
    }
  }

  function handleSubjectSaved(saved: SubjectResponse) {
    if (!saved.id) return;

    const exists = subjects.some((subject) => subject.id === saved.id);
    setSubjects((current) => {
      if (exists) {
        return current.map((subject) =>
          subject.id === saved.id ? { ...subject, ...saved } : subject,
        );
      }
      return [...current, { ...saved, topics: [] }];
    });
    if (!exists) {
      setExpandedSubjects((current) => new Set(current).add(saved.id!));
    }
  }

  async function updateSubjectColor(subjectId: string, color: string) {
    const subject = subjects.find((item) => item.id === subjectId);
    if (!subject) return;

    const previous = subjects;
    setSubjects((current) =>
      current.map((item) =>
        item.id === subjectId ? { ...item, color } : item,
      ),
    );
    setActionError(null);

    try {
      await materiaService.editar(subjectId, {
        name: subject.name ?? "",
        description: subject.description,
        color,
      });
    } catch {
      setSubjects(previous);
      setActionError("Não foi possível atualizar a cor da matéria.");
    }
  }

  function handleTopicSaved(saved: TopicResponse) {
    if (!saved.id) return;

    if (topicForm?.mode === "create") {
      const { materiaId } = topicForm;

      setSubjects((current) =>
        current.map((subject) =>
          subject.id === materiaId
            ? {
                ...subject,
                topics: [...subject.topics, saved],
                topicsError: false,
              }
            : subject,
        ),
      );
      setExpandedSubjects((current) => new Set(current).add(materiaId));
      return;
    }

    setSubjects((current) =>
      current.map((subject) => ({
        ...subject,
        topics: subject.topics.map((topic) =>
          topic.id === saved.id ? { ...topic, ...saved } : topic,
        ),
      })),
    );
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;

    if (deleteTarget.type === "subject") {
      await materiaService.arquivar(deleteTarget.id);
      setSubjects((current) =>
        current.filter((subject) => subject.id !== deleteTarget.id),
      );
      setExpandedSubjects((current) => {
        const next = new Set(current);
        next.delete(deleteTarget.id);
        return next;
      });
    } else {
      await topicoService.excluir(deleteTarget.id);
      setSubjects((current) =>
        current.map((subject) =>
          subject.id === deleteTarget.subjectId
            ? {
                ...subject,
                topics: subject.topics.filter(
                  (topic) => topic.id !== deleteTarget.id,
                ),
              }
            : subject,
        ),
      );
    }
  }

  function openContextMenu(
    event: React.MouseEvent,
    target: ContextMenuTarget,
  ) {
    event.preventDefault();
    event.stopPropagation();
    setContextMenu({ x: event.clientX, y: event.clientY, target });
  }

  function openContextTargetEdit(target: ContextMenuTarget) {
    if (target.type === "subject") {
      const subject = subjects.find((item) => item.id === target.id);
      if (subject) setSubjectForm({ subject });
      return;
    }

    const subject = subjects.find((item) => item.id === target.subjectId);
    const topic = subject?.topics.find((item) => item.id === target.id);

    if (!subject || !topic) return;

    setTopicForm({
      mode: "edit",
      materiaId: target.subjectId,
      parentLabel: subject.name ?? "matéria",
      topic,
    });
  }

  const contextValue = {
    reorderTopics,
    reloadTopics,
    updateSubjectColor,
    isReordering: movingId !== null,
    movingId,
    openCreateTopic: (subjectId: string, subjectLabel: string) =>
      setTopicForm({
        mode: "create",
        materiaId: subjectId,
        parentLabel: subjectLabel,
      }),
    openContextMenu,
  };

  return (
    <SubjectsContext.Provider value={contextValue}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-text-strong">
              Matérias e tópicos
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-text-muted">
              Organize seus estudos por matéria e tópico. Arraste para ajustar
              a ordem do seu plano. Clique com o botão direito para editar ou
              excluir.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-full border border-border-warm bg-surface-hover px-3 py-2 text-xs text-text-warm sm:flex">
              <GripVertical size={14} className="text-accent-orange" />
              Arraste para reordenar
            </div>
            <button
              type="button"
              onClick={() => setSubjectForm({})}
              className="inline-flex items-center gap-2 rounded-xl bg-accent-orange px-4 py-2 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-light"
            >
              <Plus size={16} />
              Nova matéria
            </button>
          </div>
        </div>

        {actionError && (
          <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-950/20 px-4 py-3 text-xs text-red-300">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <span className="flex-1">{actionError}</span>
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="shrink-0 font-semibold text-red-300/80 hover:text-red-200"
            >
              Fechar
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex items-center gap-3 rounded-2xl border border-border-warm bg-surface-card p-8 text-sm text-text-muted">
            <Loader2 size={17} className="animate-spin text-accent-orange" />
            Carregando matérias e tópicos...
          </div>
        ) : loadError ? (
          <div className="space-y-4 rounded-2xl border border-red-500/30 bg-red-950/10 p-8">
            <p className="text-sm text-red-300">{loadError}</p>
            <button
              type="button"
              onClick={() => setReloadToken((token) => token + 1)}
              className="flex items-center gap-2 rounded-xl border border-red-400/40 px-4 py-2 text-sm font-semibold text-red-200 transition-colors hover:bg-red-500/10"
            >
              <RefreshCw size={15} />
              Tentar novamente
            </button>
          </div>
        ) : subjects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border-warm bg-surface-card p-10 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-orange/10 text-accent-orange">
              <Layers3 size={22} />
            </span>
            <p className="mt-4 text-sm font-semibold text-text-strong">
              Nenhuma matéria cadastrada
            </p>
            <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-text-muted">
              Crie sua primeira matéria para começar a organizar seus tópicos.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-border-warm bg-surface-card p-3 sm:p-4">
            <div className="space-y-2.5">
              {subjects.map((subject) =>
                subject.id ? (
                  <SubjectItem
                    key={subject.id}
                    subject={subject}
                    expanded={expandedSubjects.has(subject.id)}
                    onToggle={() => toggleSubject(subject.id!)}
                  />
                ) : null,
              )}
            </div>
          </div>
        )}
      </div>

      {contextMenu && (
        <ContextMenu
          isOpen
          onClose={() => setContextMenu(null)}
          x={contextMenu.x}
          y={contextMenu.y}
        >
          <ContextMenuItem
            icon={Pencil}
            label="Editar"
            onSelect={() => {
              const target = contextMenu.target;
              setContextMenu(null);
              openContextTargetEdit(target);
            }}
          />
          <ContextMenuItem
            icon={Trash2}
            label="Excluir"
            destructive
            onSelect={() => {
              const target = contextMenu.target;
              setContextMenu(null);
              setDeleteTarget(target);
            }}
          />
          <ContextMenuSeparator />
          <ContextMenuItem
            icon={BookCheck}
            label="Marcar como estudado"
            hint="Em breve"
            disabled
          />
        </ContextMenu>
      )}

      {deleteTarget && (
        <ConfirmDialog
          open
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDeleteConfirm}
          title={`Excluir ${
            deleteTarget.type === "subject" ? "matéria" : "tópico"
          }`}
          description={`Tem certeza de que deseja excluir "${deleteTarget.name}"? Essa ação não pode ser desfeita.`}
          confirmLabel="Excluir"
        />
      )}

      {subjectForm && (
        <SubjectCreateModal
          open
          onClose={() => setSubjectForm(null)}
          subject={subjectForm.subject}
          onSaved={handleSubjectSaved}
        />
      )}

      {topicForm && (
        <TopicCreateModal
          open
          onClose={() => setTopicForm(null)}
          materiaId={topicForm.materiaId}
          parentLabel={topicForm.parentLabel}
          topic={topicForm.mode === "edit" ? topicForm.topic : null}
          onSaved={handleTopicSaved}
        />
      )}
    </SubjectsContext.Provider>
  );
}


