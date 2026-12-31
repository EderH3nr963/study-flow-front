"use client";

import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TooltipContentProps } from "recharts";
import { Activity } from "lucide-react";
import { SectionCard } from "./section-card";
import { formatDuration } from "@/lib/format";
import type { StudyTimePoint } from "@/types/dashboard.types";

export type { StudyTimePoint };

interface StudyTimeChartProps {
  data: StudyTimePoint[];
  totalMinutes: number;
}

function StudyTimeTooltip({
  active,
  payload,
  label,
}: Partial<TooltipContentProps>) {
  if (!active || !payload || payload.length === 0) return null;
  const value = Number(payload[0]?.value ?? 0);

  return (
    <div className="rounded-md border border-border bg-surface-strong/95 px-3 py-2 text-xs shadow-xl backdrop-blur">
      <p className="font-medium text-text-main">{String(label)}</p>
      <p className="mt-1 font-semibold text-accent-orange">
        {formatDuration(value)} estudados
      </p>
    </div>
  );
}

export function StudyTimeChart({ data, totalMinutes }: StudyTimeChartProps) {
  const diasAtivos = data.filter((point) => point.minutes > 0).length;

  return (
    <SectionCard
      title="Ritmo de Estudos"
      subtitle="Minutos estudados nos últimos 7 dias"
      className="h-full"
      action={
        <span className="shrink-0 rounded-md border border-border bg-surface-secondary px-2.5 py-1 text-[11px] font-medium text-text-warm">
          Total {formatDuration(totalMinutes)}
        </span>
      }
    >
      {totalMinutes === 0 ? (
        <div
          data-dash-empty
          className="flex h-56 flex-col items-center justify-center rounded-md border border-dashed border-border px-4 text-center"
        >
          <Activity size={22} className="mb-3 text-text-muted" strokeWidth={1.6} />
          <p className="text-sm font-medium text-text-warm">
            Nenhuma sessão registrada
          </p>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-text-muted">
            Registre suas sessões de estudo para acompanhar a evolução do seu
            tempo ao longo dos dias.
          </p>
        </div>
      ) : (
        <>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="dashboardStudyTimeFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="var(--color-accent-orange)"
                      stopOpacity={0.35}
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--color-accent-orange)"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--color-border)"
                  vertical={false}
                />
                <XAxis
                  dataKey="day"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "var(--color-text-muted)", fontSize: 11 }}
                  dy={8}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "var(--color-text-muted)", fontSize: 11 }}
                  tickFormatter={(value: number) => `${value}m`}
                  width={48}
                />
                <Tooltip
                  cursor={{
                    stroke: "var(--color-border-hover)",
                    strokeWidth: 1,
                  }}
                  content={StudyTimeTooltip}
                />
                <Area
                  type="monotone"
                  dataKey="minutes"
                  stroke="var(--color-accent-orange)"
                  strokeWidth={2}
                  fill="url(#dashboardStudyTimeFill)"
                  dot={{
                    r: 2.5,
                    fill: "var(--color-accent-orange)",
                    strokeWidth: 0,
                  }}
                  activeDot={{
                    r: 4,
                    fill: "var(--color-accent-orange)",
                    stroke: "var(--color-surface-card)",
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-3 text-xs text-text-muted">
            {diasAtivos} de 7 dias com atividade registrada
          </p>
        </>
      )}
    </SectionCard>
  );
}