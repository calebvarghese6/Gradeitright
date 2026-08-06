"use client";

import type * as React from "react";
import { useId, useMemo, useState } from "react";
import type { GradeStatus, GradeTrendPoint } from "~/lib/grade-calculator";
import { cn } from "~/lib/utils";

const VIEW_W = 440;
const VIEW_H = 140;
const PAD_LEFT = 34;
const PAD_RIGHT = 10;
const PAD_TOP = 14;
const PAD_BOTTOM = 14;
const INNER_W = VIEW_W - PAD_LEFT - PAD_RIGHT;
const INNER_H = VIEW_H - PAD_TOP - PAD_BOTTOM;

const STATUS_VAR: Record<GradeStatus, string> = {
  green: "--success",
  yellow: "--warning",
  red: "--destructive",
  none: "--primary",
};
const STATUS_STROKE: Record<GradeStatus, string> = {
  green: "stroke-success",
  yellow: "stroke-warning",
  red: "stroke-destructive",
  none: "stroke-primary",
};
const STATUS_FILL: Record<GradeStatus, string> = {
  green: "fill-success",
  yellow: "fill-warning",
  red: "fill-destructive",
  none: "fill-primary",
};

// Centers the visible range on the data instead of always spanning 0-100 —
// a couple points of real fluctuation would otherwise look flat. Floors the
// span at 20 points so a couple of identical grades don't look like a
// dramatic cliff, and clamps to the valid 0-100 grade range.
function computeDomain(values: number[]): [number, number] {
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const center = (rawMin + rawMax) / 2;
  const halfSpan = Math.max((rawMax - rawMin) / 2 + 4, 10);
  let min = center - halfSpan;
  let max = center + halfSpan;
  if (min < 0) {
    max += -min;
    min = 0;
  }
  if (max > 100) {
    min -= max - 100;
    max = 100;
  }
  return [Math.max(min, 0), Math.min(max, 100)];
}

export function GradeTrendChart({
  points,
  status,
  className,
}: {
  points: GradeTrendPoint[];
  status: GradeStatus;
  className?: string;
}) {
  const gradientId = useId();
  const [hovered, setHovered] = useState<number | null>(null);

  const layout = useMemo(() => {
    if (points.length < 2) return null;
    const [min, max] = computeDomain(points.map((p) => p.grade));
    const coords = points.map((p, i) => ({
      ...p,
      x: PAD_LEFT + (i / (points.length - 1)) * INNER_W,
      y: PAD_TOP + (1 - (p.grade - min) / (max - min)) * INNER_H,
    }));
    const linePath = coords
      .map(
        (c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`,
      )
      .join(" ");
    const floorY = (PAD_TOP + INNER_H).toFixed(1);
    const areaPath = `${linePath} L${coords[coords.length - 1]?.x.toFixed(1)},${floorY} L${coords[0]?.x.toFixed(1)},${floorY} Z`;
    return { coords, linePath, areaPath, min, max, mid: (min + max) / 2 };
  }, [points]);

  if (!layout) {
    return (
      <div
        className={cn(
          "flex h-[140px] items-center justify-center rounded-lg border border-dashed border-border px-4 text-center text-xs text-muted-foreground",
          className,
        )}
      >
        Add a couple more grades to see your trend.
      </div>
    );
  }

  const { coords, linePath, areaPath, min, max, mid } = layout;
  const active = hovered != null ? coords[hovered] : null;

  // A single pointer tracker over the whole chart (rather than a hit-target
  // per point) covers mouse and touch alike and reads as chart chrome, not
  // an interactive control — the data itself is already in the table below.
  function handlePointerMove(event: React.PointerEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const viewBoxX = ((event.clientX - rect.left) / rect.width) * VIEW_W;
    let nearest = 0;
    let nearestDist = Number.POSITIVE_INFINITY;
    for (let i = 0; i < coords.length; i++) {
      const dist = Math.abs(coords[i].x - viewBoxX);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = i;
      }
    }
    setHovered(nearest);
  }

  return (
    <div className={cn("relative w-full select-none", className)}>
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="block h-auto w-full overflow-visible"
        role="img"
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setHovered(null)}
      >
        <title>Cumulative grade after each completed assignment</title>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={`var(${STATUS_VAR[status]})`}
              stopOpacity={0.22}
            />
            <stop
              offset="100%"
              stopColor={`var(${STATUS_VAR[status]})`}
              stopOpacity={0}
            />
          </linearGradient>
        </defs>

        {[min, mid, max].map((value) => {
          const y = PAD_TOP + (1 - (value - min) / (max - min)) * INNER_H;
          return (
            <g key={value}>
              <line
                x1={PAD_LEFT}
                x2={VIEW_W - PAD_RIGHT}
                y1={y}
                y2={y}
                className="stroke-border"
                strokeWidth={1}
              />
              <text
                x={PAD_LEFT - 8}
                y={y}
                textAnchor="end"
                dominantBaseline="middle"
                className="fill-muted-foreground text-[9px]"
              >
                {Math.round(value)}%
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill={`url(#${gradientId})`} />
        <path
          d={linePath}
          fill="none"
          className={STATUS_STROKE[status]}
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {active && (
          <line
            x1={active.x}
            x2={active.x}
            y1={PAD_TOP}
            y2={PAD_TOP + INNER_H}
            className="stroke-border"
            strokeWidth={1}
            strokeDasharray="2,2"
          />
        )}

        {coords.map((c, i) => (
          <circle
            key={c.date + c.label}
            cx={c.x}
            cy={c.y}
            r={
              i === coords.length - 1 && hovered == null
                ? 3
                : hovered === i
                  ? 3.5
                  : 0
            }
            strokeWidth={1.5}
            className={cn(STATUS_FILL[status], "stroke-card")}
          />
        ))}
      </svg>

      {active && (
        <div
          className="pointer-events-none absolute z-10 flex flex-col gap-0.5 whitespace-nowrap rounded-md border border-border bg-popover px-2.5 py-1.5 text-xs shadow-md"
          style={{
            left: `${(active.x / VIEW_W) * 100}%`,
            top: `${(active.y / VIEW_H) * 100}%`,
            transform: `translate(${
              active.x / VIEW_W < 0.22
                ? "0%"
                : active.x / VIEW_W > 0.78
                  ? "-100%"
                  : "-50%"
            }, ${
              // Flip below the point when it's near the top of the chart —
              // otherwise the tooltip would overlap whatever sits above it.
              active.y / VIEW_H < 0.35 ? "12px" : "calc(-100% - 8px)"
            })`,
          }}
        >
          <span className="max-w-40 truncate font-medium text-popover-foreground">
            {active.label}
          </span>
          <span className="text-muted-foreground">
            {active.grade}% cumulative
          </span>
        </div>
      )}
    </div>
  );
}
