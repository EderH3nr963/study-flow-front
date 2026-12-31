import type { DragEvent } from "react";

export interface SortableRowProps {
  draggable: boolean;
  onDragStart: (event: DragEvent<HTMLDivElement>) => void;
  onDragOver: (event: DragEvent<HTMLDivElement>) => void;
  onDrop: (event: DragEvent<HTMLDivElement>) => void;
  onDragEnd: () => void;
}

/**
 * Calcula o índice de inserção na lista sem o item arrastado.
 * O backend usa posições 1-based, então a posição enviada é índice + 1.
 */
export function getInsertionIndex(
  fromIndex: number,
  targetIndex: number,
  after: boolean,
): number {
  const originalInsertion = after ? targetIndex + 1 : targetIndex;

  return fromIndex < originalInsertion
    ? originalInsertion - 1
    : originalInsertion;
}

export function moveItem<T>(items: T[], fromIndex: number, toIndex: number): T[] {
  const next = [...items];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}
