"use client";

import { Modal } from "@/components/ui/modal";
import { NameDescriptionForm } from "./name-description-form";
import { topicoService } from "@/services/topico";
import type { TopicResponse } from "@/services/types/api";

interface TopicCreateModalProps {
  open: boolean;
  onClose: () => void;
  topic?: TopicResponse | null;
  onSaved: (topic: TopicResponse) => void;
  materiaId: string;
  parentLabel: string;
}

export function TopicCreateModal({
  open,
  onClose,
  topic,
  onSaved,
  materiaId,
  parentLabel,
}: TopicCreateModalProps) {
  const isEdit = Boolean(topic?.id);

  async function handleSubmit(values: { nome: string; descricao: string }) {
    const payload = {
      name: values.nome,
      description: values.descricao || undefined,
      subjectId: materiaId,
    };

    const saved =
      isEdit && topic?.id
        ? await topicoService.editar(topic.id, payload)
        : await topicoService.criar(payload);

    onSaved(saved);
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        isEdit ? "Editar tópico" : "Criar novo tópico"
      }
      description={
        isEdit
          ? `Atualize o nome e a descrição do tópico em "${parentLabel}".`
          : `Adicione um tópico em "${parentLabel}".`
      }
    >
      <NameDescriptionForm
        key={topic?.id ?? "create"}
        initialValues={{
          nome: topic?.name ?? "",
          descricao: topic?.description ?? "",
        }}
        nameLabel="Nome do tópico"
        namePlaceholder="Exemplo: Gramática"
        descriptionLabel="Descrição (opcional)"
        descriptionPlaceholder="O que este conteúdo aborda"
        submitLabel={isEdit ? "Salvar alterações" : "Criar tópico"}
        onSubmit={handleSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}
