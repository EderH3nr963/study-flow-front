"use client";

import { Modal } from "@/components/ui/modal";
import { NameDescriptionForm } from "./name-description-form";
import { materiaService } from "@/services/materia";
import type { SubjectResponse } from "@/services/types/api";

interface SubjectCreateModalProps {
  open: boolean;
  onClose: () => void;
  subject?: SubjectResponse | null;
  onSaved: (subject: SubjectResponse) => void;
}

export function SubjectCreateModal({
  open,
  onClose,
  subject,
  onSaved,
}: SubjectCreateModalProps) {
  const isEdit = Boolean(subject?.id);

  async function handleSubmit(values: { nome: string; descricao: string; cor?: string }) {
    const saved =
      isEdit && subject?.id
        ? await materiaService.editar(subject.id, {
            name: values.nome,
            description: values.descricao || "",
            color: values.cor,
          })
        : await materiaService.criar({
            name: values.nome,
            description: values.descricao || "",
            color: values.cor,
          });

    onSaved(saved);
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? "Editar matéria" : "Criar nova matéria"}
      description={
        isEdit
          ? "Atualize o nome e a descrição da matéria."
          : "Preencha os campos abaixo para criar uma nova matéria."
      }
    >
      <NameDescriptionForm
        key={subject?.id ?? "create"}
        initialValues={{
          nome: subject?.name ?? "",
          descricao: subject?.description ?? "",
        }}
        initialColor={subject?.color}
        colorLabel="Cor da matéria"
        nameLabel="Nome da matéria"
        namePlaceholder="Exemplo: Língua Portuguesa"
        descriptionLabel="Descrição (opcional)"
        descriptionPlaceholder="Um breve resumo do que essa matéria cobre"
        submitLabel={isEdit ? "Salvar alterações" : "Criar matéria"}
        onSubmit={handleSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}
