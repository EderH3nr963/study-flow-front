"use client";

import { useSubjectsContext } from "./subjects-context";
import { TopicItem } from "./topic-item";
import { useListDnd } from "./use-list-dnd";
import type { TopicResponse } from "@/services/types/api";

interface TopicListProps {
  subjectId: string;
  topics: TopicResponse[];
}

export function TopicList({ subjectId, topics }: TopicListProps) {
  const { reorderTopics, isReordering } = useSubjectsContext();

  const dnd = useListDnd({
    length: topics.length,
    disabled: isReordering,
    onReorder: (fromIndex, insertionIndex) =>
      reorderTopics(subjectId, fromIndex, insertionIndex),
  });

  if (topics.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border-warm px-3 py-6 text-center">
        <p className="text-xs text-text-muted">Nenhum tópico nesta matéria.</p>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      {topics.map((topic, index) => {
        if (!topic.id) return null;

        return (
          <TopicItem
            key={topic.id}
            subjectId={subjectId}
            topic={topic}
            index={index}
            dragging={dnd.draggingIndex === index}
            dropIndicator={
              dnd.dropTarget?.index === index
                ? dnd.dropTarget.after
                  ? "after"
                  : "before"
                : null
            }
            moving={false}
            sortableProps={{
              draggable: !isReordering,
              onDragStart: dnd.handleDragStart(index),
              onDragOver: dnd.handleDragOver(index),
              onDrop: dnd.handleDrop(index),
              onDragEnd: dnd.handleDragEnd,
            }}
            onMove={dnd.moveWithKeyboard}
          />
        );
      })}
    </div>
  );
}
