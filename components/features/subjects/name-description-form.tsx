"use client";

import { useId, useState } from "react";
import { Loader2 } from "lucide-react";
import { getApiErrorMessage } from "@/lib/api-error";
import { ColorPicker } from "@/components/ui/color-picker";

interface NameDescriptionFormValues {
  nome: string;
  descricao: string;
  cor?: string;
}

interface NameDescriptionFormProps {
  nameLabel?: string;
  namePlaceholder?: string;
  descriptionLabel?: string;
  descriptionPlaceholder?: string;
  colorLabel?: string;
  initialColor?: string;
  submitLabel?: string;
  cancelLabel?: string;
  initialValues?: NameDescriptionFormValues;
  onSubmit: (values: NameDescriptionFormValues) => Promise<void>;
  onCancel?: () => void;
}

export function NameDescriptionForm({
  nameLabel = "Nome",
  namePlaceholder,
  descriptionLabel,
  descriptionPlaceholder,
  colorLabel,
  initialColor,
  submitLabel = "Salvar",
  cancelLabel = "Cancelar",
  initialValues,
  onSubmit,
  onCancel,
}: NameDescriptionFormProps) {
  const formId = useId();
  const nomeId = `${formId}-nome`;
  const descricaoId = `${formId}-descricao`;

  const [nome, setNome] = useState(initialValues?.nome ?? "");
  const [descricao, setDescricao] = useState(initialValues?.descricao ?? "");
  const [cor, setCor] = useState(initialColor ?? "#F28A35");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (submitting) return;

    const trimmedNome = nome.trim();
    if (!trimmedNome) {
      setError("Informe um nome.");
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({
        nome: trimmedNome,
        descricao: descricao.trim(),
        cor: colorLabel ? cor : undefined,
      });
    } catch (err) {
      setError(getApiErrorMessage(err, "Não foi possível salvar. Tente novamente."));
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={nomeId}
          className="text-sm font-semibold text-text-strong"
        >
          {nameLabel}
        </label>
        <input
          id={nomeId}
          value={nome}
          onChange={(event) => {
            setNome(event.target.value);
            if (error) setError(null);
          }}
          placeholder={namePlaceholder ?? nameLabel}
          autoFocus
          className="w-full rounded-xl border border-border-warm bg-surface-deep px-3.5 py-2.5 text-sm text-text-strong outline-none transition-colors placeholder:text-muted-strong focus:border-accent-orange"
        />
      </div>

      {descriptionLabel ? (
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={descricaoId}
            className="text-sm font-semibold text-text-strong"
          >
            {descriptionLabel}
          </label>
          <textarea
            id={descricaoId}
            value={descricao}
            onChange={(event) => setDescricao(event.target.value)}
            placeholder={descriptionPlaceholder ?? descriptionLabel}
            rows={3}
            className="w-full resize-none rounded-xl border border-border-warm bg-surface-deep px-3.5 py-2.5 text-sm text-text-strong outline-none transition-colors placeholder:text-muted-strong focus:border-accent-orange"
          />
        </div>
      ) : null}

      {colorLabel && (
        <div className="flex items-center gap-2 mb-3">
          <ColorPicker value={cor} onChange={setCor} label={colorLabel} />
        </div>
      )}

      {error && <p className="text-xs text-red-400">{error}</p>}

      <div className="flex items-center justify-end gap-2 pt-1">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-xl border border-border-warm px-4 py-2 text-sm font-semibold text-text-warm transition-colors hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cancelLabel}
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-accent-orange px-4 py-2 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-light disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting && <Loader2 size={15} className="animate-spin" />}
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
