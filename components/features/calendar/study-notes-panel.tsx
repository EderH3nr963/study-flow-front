"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { TextStyleKit } from "@tiptap/extension-text-style";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Redo2,
  Underline,
  Undo2,
  X,
} from "lucide-react";

interface StudyNotesPanelProps {
  open: boolean;
  value: string;
  onChange: (html: string) => void;
  onClose: () => void;
}

const FONT_SIZES = ["12px", "14px", "16px", "18px", "24px"];

interface ToolbarButtonProps {
  label: string;
  active?: boolean;
  disabled?: boolean;
  children: ReactNode;
  onClick: () => void;
}

function ToolbarButton({
  label,
  active = false,
  disabled = false,
  children,
  onClick,
}: ToolbarButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        active
          ? "border-accent-orange/40 bg-accent-orange/15 text-accent-orange"
          : "border-border bg-surface-secondary/60 text-text-secondary hover:bg-surface-secondary hover:text-text-main"
      }`}
    >
      {children}
    </button>
  );
}

export default function StudyNotesPanel({
  open,
  value,
  onChange,
  onClose,
}: StudyNotesPanelProps) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      TextStyleKit.configure({
        fontSize: { types: ["textStyle"] },
      }),
      Placeholder.configure({
        placeholder:
          "Anote dúvidas, insights e pontos importantes desta sessão...",
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class: "study-notes-editor",
        "aria-label": "Anotações da sessão de estudo",
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      onChange(currentEditor.getHTML());
    },
  });

  const editorState = useEditorState({
    editor,
    selector: ({ editor: currentEditor }) => {
      if (!currentEditor) return null;

      return {
        isBold: currentEditor.isActive("bold"),
        isItalic: currentEditor.isActive("italic"),
        isUnderline: currentEditor.isActive("underline"),
        isBulletList: currentEditor.isActive("bulletList"),
        isOrderedList: currentEditor.isActive("orderedList"),
        canUndo: currentEditor.can().undo(),
        canRedo: currentEditor.can().redo(),
        fontSize:
          (currentEditor.getAttributes("textStyle").fontSize as
            | string
            | undefined) ?? "",
      };
    },
  });

  useEffect(() => {
    if (!open) return;

    const timer = window.setTimeout(() => editor?.commands.focus("end"), 180);
    return () => window.clearTimeout(timer);
  }, [open, editor]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  // Mantém o editor vazio quando as anotações são reiniciadas externamente.
  useEffect(() => {
    if (!editor || value) return;
    if (editor.getHTML() !== "<p></p>") {
      editor.commands.clearContent();
    }
  }, [editor, value]);

  if (!editor || !open) return null;

  const fontSizeValue = editorState?.fontSize ?? "";

  return (
    <div className="fixed inset-0 z-[120]">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Anotações da sessão"
        className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-border bg-surface shadow-2xl shadow-black/50"
      >
        <header className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-text-secondary">
              Sessão
            </p>
            <h2 className="font-serif text-lg italic text-text-main">
              Anotações
            </h2>
          </div>

          <button
            type="button"
            aria-label="Fechar anotações"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface-secondary/60 text-text-secondary transition-colors hover:bg-surface-secondary hover:text-text-main"
          >
            <X size={18} strokeWidth={1.8} />
          </button>
        </header>

        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-border px-5 py-3">
          <ToolbarButton
            label="Desfazer"
            disabled={!editorState?.canUndo}
            onClick={() => editor.chain().focus().undo().run()}
          >
            <Undo2 size={16} strokeWidth={1.8} />
          </ToolbarButton>

          <ToolbarButton
            label="Refazer"
            disabled={!editorState?.canRedo}
            onClick={() => editor.chain().focus().redo().run()}
          >
            <Redo2 size={16} strokeWidth={1.8} />
          </ToolbarButton>

          <span
            className="mx-1 h-6 w-px shrink-0 bg-border"
            aria-hidden="true"
          />

          <ToolbarButton
            label="Negrito"
            active={editorState?.isBold}
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            <Bold size={16} strokeWidth={1.8} />
          </ToolbarButton>

          <ToolbarButton
            label="Itálico"
            active={editorState?.isItalic}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            <Italic size={16} strokeWidth={1.8} />
          </ToolbarButton>

          <ToolbarButton
            label="Sublinhado"
            active={editorState?.isUnderline}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
          >
            <Underline size={16} strokeWidth={1.8} />
          </ToolbarButton>

          <span
            className="mx-1 h-6 w-px shrink-0 bg-border"
            aria-hidden="true"
          />

          <ToolbarButton
            label="Lista com marcadores"
            active={editorState?.isBulletList}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          >
            <List size={16} strokeWidth={1.8} />
          </ToolbarButton>

          <ToolbarButton
            label="Lista numerada"
            active={editorState?.isOrderedList}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered size={16} strokeWidth={1.8} />
          </ToolbarButton>

          <span
            className="mx-1 h-6 w-px shrink-0 bg-border"
            aria-hidden="true"
          />

          <select
            aria-label="Tamanho da fonte"
            value={fontSizeValue}
            onChange={(event) => {
              const size = event.target.value;
              if (!size) return;
              editor.chain().focus().setFontSize(size).run();
            }}
            className="h-9 shrink-0 rounded-lg border border-border bg-surface-secondary px-1 text-sm text-text-main outline-none transition-colors focus:border-accent-orange"
          >
            <option value="" disabled>
              Fonte
            </option>
            {FONT_SIZES.map((size) => (
              <option key={size} value={size}>
                {size.replace("px", "")}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <EditorContent editor={editor} className="h-full" />
        </div>

        <footer className="border-t border-border px-5 py-3 text-xs text-text-secondary">
          As anotações são salvas junto com a sessão de estudo.
        </footer>
      </aside>
    </div>
  );
}
