"use client";

import { GripVertical, Loader2 } from "lucide-react";
import { useSubjectsContext } from "./subjects-context";
import type { TopicResponse } from "@/services/types/api";
import type { DropIndicator } from "@/types/subjects.types";
import type { SortableRowProps } from "./dnd";

interface TopicItemProps {
  topic: TopicResponse;
  subjectId: string;
  index: number;
  dragging: boolean;
  dropIndicator: DropIndicator;
  moving: boolean;
  sortableProps: SortableRowProps;
  onMove: (index: number, direction: -1 | 1) => void;
}

export function TopicItem({
  topic,
  subjectId,
  index,
  dragging,
  dropIndicator,
  moving,
  sortableProps,
  onMove,
}: TopicItemProps) {
  const { openContextMenu } = useSubjectsContext();

  return (
    <div
      onContextMenu={(event) => {
        if (!topic.id) return;
        openContextMenu(event, {
          type: "topic",
          id: topic.id,
          name: topic.name ?? "Tópico",
          description: topic.description,
          subjectId,
        });
      }}
      className="relative rounded-xl border border-border-warm transition-colors hover:border-border-warm"
    >
      <div
        {...sortableProps}
        className={`relative flex items-center gap-2 rounded-xl px-3 py-2.5 transition-opacity ${
          dragging ? "opacity-30" : ""
        } ${sortableProps.draggable ? "cursor-grab active:cursor-grabbing" : ""}`}
      >
        {dropIndicator === "before" && (
          <span className="absolute inset-x-2 -top-px z-10 h-0.5 rounded-full bg-accent-orange" />
        )}
        {dropIndicator === "after" && (
          <span className="absolute inset-x-2 -bottom-px z-10 h-0.5 rounded-full bg-accent-orange" />
        )}

        <div className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-text-strong">
            {topic.name}
          </span>
          {topic.description && (
            <span className="block truncate text-xs text-text-muted sm:block">
              {topic.description}
            </span>
          )}
        </div>

        {moving ? (
          <Loader2 size={14} className="shrink-0 animate-spin text-accent-orange" />
        ) : (
          <button
            type="button"
            aria-label={`Reordenar ${topic.name ?? "tópico"}`}
            className="shrink-0 text-text-muted/50 transition-colors hover:text-accent-orange focus-visible:text-accent-orange focus-visible:outline-none"
            onKeyDown={(event) => {
              if (event.key === "ArrowUp") {
                event.preventDefault();
                onMove(index, -1);
              }
              if (event.key === "ArrowDown") {
                event.preventDefault();
                onMove(index, 1);
              }
            }}
          >
            <GripVertical size={15} />
          </button>
        )}
      </div>
    </div>
  );
}
