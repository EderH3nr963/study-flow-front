"use client";

import { useRef, useState } from "react";
import type { DragEvent } from "react";
import { getInsertionIndex } from "./dnd";

interface UseListDndOptions {
  length: number;
  disabled?: boolean;
  onReorder: (fromIndex: number, insertionIndex: number) => void;
}

interface DropTarget {
  index: number;
  after: boolean;
}

export function useListDnd({
  length,
  disabled = false,
  onReorder,
}: UseListDndOptions) {
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null);
  const draggingRef = useRef<number | null>(null);

  function reset() {
    draggingRef.current = null;
    setDraggingIndex(null);
    setDropTarget(null);
  }

  function handleDragStart(index: number) {
    return (event: DragEvent<HTMLDivElement>) => {
      if (disabled) {
        event.preventDefault();
        return;
      }

      draggingRef.current = index;
      setDraggingIndex(index);
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", String(index));
    };
  }

  function handleDragOver(index: number) {
    return (event: DragEvent<HTMLDivElement>) => {
      if (draggingRef.current === null || disabled) {
        return;
      }

      event.preventDefault();
      event.dataTransfer.dropEffect = "move";

      const rect = event.currentTarget.getBoundingClientRect();
      const after = event.clientY > rect.top + rect.height / 2;

      setDropTarget({ index, after });
    };
  }

  function handleDrop(index: number) {
    return (event: DragEvent<HTMLDivElement>) => {
      if (draggingRef.current === null || disabled) {
        return;
      }

      event.preventDefault();

      const fromIndex = draggingRef.current;
      const rect = event.currentTarget.getBoundingClientRect();
      const after = event.clientY > rect.top + rect.height / 2;
      const insertionIndex = getInsertionIndex(fromIndex, index, after);

      if (insertionIndex !== fromIndex) {
        onReorder(fromIndex, insertionIndex);
      }

      reset();
    };
  }

  function handleDragEnd() {
    reset();
  }

  function moveWithKeyboard(index: number, direction: -1 | 1) {
    if (disabled) {
      return;
    }

    const target = index + direction;
    if (target < 0 || target >= length) {
      return;
    }

    onReorder(index, target);
  }

  return {
    draggingIndex,
    dropTarget,
    handleDragStart,
    handleDragOver,
    handleDrop,
    handleDragEnd,
    moveWithKeyboard,
  };
}
