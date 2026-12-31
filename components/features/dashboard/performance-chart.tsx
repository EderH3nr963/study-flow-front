"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TooltipContentProps } from "recharts";
import { BarChart3 } from "lucide-react";
import { SectionCard } from "./section-card";

export interface PerformanceChartItem {
  name: string;
  acerto: number;
  totalQuestoes: number;
  cor: string;
}

interface PerformanceChartProps {
  data: PerformanceChartItem[];
}

function PerformanceTooltip({
  active,
  payload,
  label,
}: Partial<TooltipContentProps>) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload as PerformanceChartItem | undefined;
  if (!item) return null;

  return (
    <div className="rounded-md border border-border bg-surface-strong/95 px-3 py-2 text-xs shadow-xl backdrop-blur">
      <p className="font-medium text-text-main">{String(label)}</p>
      <p className="mt-1 font-semibold text-accent-orange">
        {item.acerto.toFixed(1)}% de acerto
      </p>
      <p className="mt-0.5 text-text-muted">
        {item.totalQuestoes} questão{item.totalQuestoes === 1 ? "" : "s"}{" "}
        respondida{item.totalQuestoes === 1 ? "" : "s"}
      </p>
    </div>
  );
}

export function PerformanceChart({ data }: PerformanceChartProps) {
  const media =
    data.length > 0
      ? data.reduce((sum, item) => sum + item.acerto, 0) / data.length
      : 0;

  return (
    <SectionCard
      title="Desempenho nas Questões"
      subtitle="Percentual de acerto por matéria"
      className="h-full"
      action={
        data.length > 0 ? (
          <span className="shrink-0 rounded-md border border-accent-orange/25 bg-accent-orange/10 px-2.5 py-1 text-[11px] font-medium text-accent-orange">
            Média {media.toFixed(0)}%
          </span>
        ) : null
      }
    >
      {data.length === 0 ? (
        <div
          data-dash-empty
          className="flex h-64 flex-col items-center justify-center rounded-md border border-dashed border-border px-4 text-center"
        >
          <BarChart3 size={22} className="mb-3 text-text-muted" strokeWidth={1.6} />
          <p className="text-sm font-medium text-text-warm">
            Sem dados de desempenho ainda
          </p>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-text-muted">
            Responda questões nas suas sessões de estudo para visualizar seu
            percentual de acerto por matéria.
          </p>
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              barCategoryGap="28%"
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--color-border)"
                vertical={false}
              />
              <XAxis
                dataKey="name"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "var(--color-text-muted)", fontSize: 11 }}
                dy={8}
                interval={0}
                tickFormatter={(value: string) =>
                  value.length > 12 ? `${value.slice(0, 11)}…` : value
                }
              />
              <YAxis
                domain={[0, 100]}
                ticks={[0, 25, 50, 75, 100]}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "var(--color-text-muted)", fontSize: 11 }}
                tickFormatter={(value: number) => `${value}%`}
                width={40}
              />
              <Tooltip
                cursor={{ fill: "var(--color-surface-secondary)", opacity: 0.6 }}
                content={PerformanceTooltip}
              />
              <Bar dataKey="acerto" radius={[6, 6, 0, 0]} maxBarSize={48}>
                {data.map((item) => (
                  <Cell
                    key={item.name}
                    fill={item.cor}
                    fillOpacity={0.9}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </SectionCard>
  );
}