"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Bold,
  Heading2,
  Italic,
  List,
  ListOrdered,
  Loader2,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { useStudySessions } from "@/hooks/use-study-sessions";
import {
  formatTimeInput,
  parseTimeToMinutes,
  toTimeInput,
  withOriginalDate,
} from "@/utils/timer/timer-utils";
import type {
  StudySessionRequest,
  StudySessionResponse,
} from "@/services/types/api";
import type { DayStudySessionItem } from "@/types/calendar.types";
import { StarterKit } from "@tiptap/starter-kit";
import { TextStyleKit } from "@tiptap/extension-text-style";
import { EditorContent, useEditor } from "@tiptap/react";

const FONT_SIZE_OPTIONS = ["12px", "14px", "16px", "18px", "24px"];

interface EditorToolbarButtonProps {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

function EditorToolbarButton({
  label,
  active = false,
  onClick,
  children,
}: EditorToolbarButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      title={label}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-orange/50 ${
        active
          ? "border-accent-orange/40 bg-accent-orange/15 text-accent-orange"
          : "border-transparent text-text-muted hover:border-border-warm hover:bg-surface-hover hover:text-text-strong"
      }`}
    >
      {children}
    </button>
  );
}

interface EditStudySessionModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  sessionId: string;
  initialItem?: DayStudySessionItem;
}

export function EditStudySessionModal({
  open,
  onClose,
  onSaved,
  sessionId,
  initialItem,
}: EditStudySessionModalProps) {
  const { fetchSession, updateSession } = useStudySessions();
  const [session, setSession] = useState<StudySessionResponse | null>(null);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [notesContent, setNotesContent] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const editor = useEditor({
    extensions: [StarterKit, TextStyleKit],
    content: notesContent,
    onUpdate: ({ editor: tiptapEditor }) => {
      setNotesContent(tiptapEditor.getHTML());
    },
  });

  const currentFontSize =
    (editor?.getAttributes("textStyle").fontSize as string | undefined) ?? "";

  // Sync external notesContent changes (e.g. session load) into the editor
  useEffect(() => {
    if (!editor) return;
    const currentHtml = editor.getHTML();
    if (currentHtml !== notesContent) {
      editor.commands.setContent(notesContent);
    }
  }, [notesContent, editor]);

  const resetForm = useCallback(() => {
    setSession(null);
    setStartTime("");
    setEndTime("");
    setCorrect(0);
    setWrong(0);
    setNotesContent("");
    setLoading(false);
    setSaving(false);
    setError(null);
  }, []);

  useEffect(() => {
    if (!open || !sessionId) return;

    let cancelled = false;

    async function loadSession() {
      setLoading(true);
      setError(null);

      try {
        const data = await fetchSession(sessionId);
        if (cancelled) return;

        setSession(data);
        setStartTime(toTimeInput(data.startedAt ?? initialItem?.startedAt));
        setEndTime(toTimeInput(data.finishedAt ?? initialItem?.finishedAt));
        setCorrect(data.correctQuestions ?? initialItem?.summary.correctAnswers ?? 0);
        setWrong(data.incorrectQuestions ?? 0);
        setNotesContent(data.notes ?? "");
      } catch (loadError) {
        if (cancelled) return;
        console.error("Erro ao carregar sessão de estudo", loadError);
        setError("Não foi possível carregar os dados da sessão. Tente novamente.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadSession();

    return () => {
      cancelled = true;
    };
  }, [open, sessionId, initialItem, fetchSession]);

  const handleClose = () => {
    if (saving) return;
    resetForm();
    onClose();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving || loading) return;

    const startMinutes = parseTimeToMinutes(startTime);
    const endMinutes = parseTimeToMinutes(endTime);

    if (startMinutes === null || endMinutes === null) {
      setError("Informe os horários no formato HH:MM (ex.: 08:30).");
      return;
    }

    if (endMinutes <= startMinutes) {
      setError("O horário de fim deve ser posterior ao horário de início.");
      return;
    }

    const durationSeconds = (endMinutes - startMinutes) * 60;
    const correctQuestions = Math.max(0, Math.floor(correct));
    const incorrectQuestions = Math.max(0, Math.floor(wrong));

    const startedAt = withOriginalDate(session?.startedAt ?? initialItem?.startedAt, startTime);
    const finishedAt = withOriginalDate(session?.startedAt ?? initialItem?.startedAt, endTime);

    const request: StudySessionRequest = {
      subjectId: session?.subjectId ?? initialItem?.subject.id ?? "",
      topicId: session?.topicId ?? initialItem?.topic?.id ?? "",
      startedAt: startedAt.toISOString(),
      finishedAt: finishedAt.toISOString(),
      actualDuration: durationSeconds,
      totalQuestions: correctQuestions + incorrectQuestions,
      correctQuestions,
      incorrectQuestions,
      notes: notesContent.trim(),
      sessionType: session?.sessionType ?? "STUDY",
    };

    setSaving(true);
    setError(null);

    try {
      await updateSession(sessionId, request);
      resetForm();
      onSaved();
    } catch (submitError) {
      console.error("Erro ao atualizar sessão de estudo", submitError);
      setError("Não foi possível atualizar a sessão. Tente novamente.");
    } finally {
      setSaving(false);
    }
  };

  const description = session
    ? `${session.subjectName ?? initialItem?.subject.name ?? "Matéria"}${
        session.topicName ?? initialItem?.topic?.name
          ? ` • ${session.topicName ?? initialItem?.topic?.name}`
          : ""
      }`
    : initialItem
      ? `${initialItem.subject.name}${
          initialItem.topic?.name ? ` • ${initialItem.topic.name}` : ""
        }`
      : "Atualize os horários, questões e notas da sessão.";

  return (
    <Modal
      open={open}
      onClose={handleClose}
      closeDisabled={saving}
      title="Editar sessão de estudo"
      description={description}
    >
      {loading ? (
        <div className="flex items-center gap-3 rounded-lg border border-border-warm bg-surface-input/50 px-4 py-6 text-sm text-text-muted">
          <Loader2 size={16} className="animate-spin text-accent-orange" />
          Carregando dados da sessão…
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label
                htmlFor="edit-study-start"
                className="block text-sm font-semibold uppercase tracking-wider text-text-muted"
              >
                Início (HH:MM)
              </label>
              <input
                id="edit-study-start"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="08:00"
                maxLength={5}
                value={startTime}
                onChange={(event) =>
                  setStartTime(formatTimeInput(event.target.value))
                }
                className="w-full rounded-lg border border-border-warm bg-surface-input px-4 py-3 text-center font-mono text-2xl tracking-widest text-text-strong focus:border-accent-orange/50 focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="edit-study-end"
                className="block text-sm font-semibold uppercase tracking-wider text-text-muted"
              >
                Fim (HH:MM)
              </label>
              <input
                id="edit-study-end"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="09:30"
                maxLength={5}
                value={endTime}
                onChange={(event) =>
                  setEndTime(formatTimeInput(event.target.value))
                }
                className="w-full rounded-lg border border-border-warm bg-surface-input px-4 py-3 text-center font-mono text-2xl tracking-widest text-text-strong focus:border-accent-orange/50 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label
                htmlFor="edit-study-correct"
                className="block text-sm font-semibold uppercase tracking-wider text-text-muted"
              >
                Questões certas
              </label>
              <input
                id="edit-study-correct"
                type="number"
                min={0}
                step={1}
                value={correct}
                onChange={(event) =>
                  setCorrect(Math.max(0, Number(event.target.value) || 0))
                }
                className="w-full rounded-lg border border-border-warm bg-surface-input px-4 py-3 text-text-strong focus:border-accent-orange/50 focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="edit-study-wrong"
                className="block text-sm font-semibold uppercase tracking-wider text-text-muted"
              >
                Questões erradas
              </label>
              <input
                id="edit-study-wrong"
                type="number"
                min={0}
                step={1}
                value={wrong}
                onChange={(event) =>
                  setWrong(Math.max(0, Number(event.target.value) || 0))
                }
                className="w-full rounded-lg border border-border-warm bg-surface-input px-4 py-3 text-text-strong focus:border-accent-orange/50 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="edit-study-notes"
              className="block text-sm font-semibold uppercase tracking-wider text-text-muted"
            >
              Notas
            </label>
            <div className="w-full overflow-hidden rounded-lg border border-border-warm bg-surface-input focus-within:border-accent-orange/50">
              {editor && (
                <div
                  role="toolbar"
                  aria-label="Formatação das notas"
                  className="flex flex-wrap items-center gap-1 border-b border-border-subtle px-2 py-1.5"
                >
                  <EditorToolbarButton
                    label="Negrito"
                    active={editor.isActive("bold")}
                    onClick={() => editor.chain().focus().toggleBold().run()}
                  >
                    <Bold size={15} strokeWidth={2} />
                  </EditorToolbarButton>
                  <EditorToolbarButton
                    label="Itálico"
                    active={editor.isActive("italic")}
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                  >
                    <Italic size={15} strokeWidth={2} />
                  </EditorToolbarButton>
                  <EditorToolbarButton
                    label="Sublinhado"
                    active={editor.isActive("underline")}
                    onClick={() =>
                      editor.chain().focus().toggleUnderline().run()
                    }
                  >
                    <Underline size={15} strokeWidth={2} />
                  </EditorToolbarButton>
                  <EditorToolbarButton
                    label="Tachado"
                    active={editor.isActive("strike")}
                    onClick={() => editor.chain().focus().toggleStrike().run()}
                  >
                    <Strikethrough size={15} strokeWidth={2} />
                  </EditorToolbarButton>

                  <span
                    aria-hidden="true"
                    className="mx-1 h-4 w-px bg-border-warm"
                  />

                  <EditorToolbarButton
                    label="Título"
                    active={editor.isActive("heading", { level: 2 })}
                    onClick={() =>
                      editor.chain().focus().toggleHeading({ level: 2 }).run()
                    }
                  >
                    <Heading2 size={15} strokeWidth={2} />
                  </EditorToolbarButton>
                  <EditorToolbarButton
                    label="Lista com marcadores"
                    active={editor.isActive("bulletList")}
                    onClick={() =>
                      editor.chain().focus().toggleBulletList().run()
                    }
                  >
                    <List size={15} strokeWidth={2} />
                  </EditorToolbarButton>
                  <EditorToolbarButton
                    label="Lista numerada"
                    active={editor.isActive("orderedList")}
                    onClick={() =>
                      editor.chain().focus().toggleOrderedList().run()
                    }
                  >
                    <ListOrdered size={15} strokeWidth={2} />
                  </EditorToolbarButton>

                  <span
                    aria-hidden="true"
                    className="mx-1 h-4 w-px bg-border-warm"
                  />

                  <EditorToolbarButton
                    label="Desfazer"
                    onClick={() => editor.chain().focus().undo().run()}
                  >
                    <Undo2 size={15} strokeWidth={2} />
                  </EditorToolbarButton>
                  <EditorToolbarButton
                    label="Refazer"
                    onClick={() => editor.chain().focus().redo().run()}
                  >
                    <Redo2 size={15} strokeWidth={2} />
                  </EditorToolbarButton>

                  <span
                    aria-hidden="true"
                    className="mx-1 h-4 w-px bg-border-warm"
                  />

                  <label
                    htmlFor="edit-study-font-size"
                    className="sr-only"
                  >
                    Tamanho da fonte
                  </label>
                  <select
                    id="edit-study-font-size"
                    aria-label="Tamanho da fonte"
                    value={currentFontSize}
                    onChange={(event) => {
                      const value = event.target.value;
                      if (!value) {
                        editor.chain().focus().unsetFontSize().run();
                      } else {
                        editor.chain().focus().setFontSize(value).run();
                      }
                    }}
                    className="h-7 rounded-lg border border-border-warm bg-surface-input px-2 text-xs font-medium text-text-warm focus:border-accent-orange/50 focus:outline-none"
                  >
                    <option value="">Tamanho</option>
                    {FONT_SIZE_OPTIONS.map((size) => (
                      <option key={size} value={size}>
                        {size.replace("px", " px")}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <EditorContent
                editor={editor}
                className="editor-content px-4 py-3 text-sm text-text-strong [&_.ProseMirror]:min-h-[110px] [&_.ProseMirror]:outline-none"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-400">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleClose}
              disabled={saving}
              className="inline-flex items-center justify-center rounded-lg border border-border-warm px-4 py-2.5 text-sm font-semibold text-text-warm transition-colors hover:border-accent-orange/50 hover:text-text-strong disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent-orange px-5 py-2.5 text-sm font-bold text-on-accent transition-colors hover:bg-accent-light disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving && <Loader2 size={15} className="animate-spin" />}
              {saving ? "Atualizando…" : "Salvar alterações"}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}