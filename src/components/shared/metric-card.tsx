import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { AssetIcon } from "@/components/shared/asset-icon";
import type { DashboardMetric } from "@/features/Dashboard/types/dashboard.types";
import { cn } from "@/lib/utils";

const TONES = {
  blue: {
    box: "border-[#CBD5E1] bg-[#F1F5F9]",
    tag: "bg-[#F1F5F9] text-[#5B7FF0]",
    line: "#5B7FF0",
  },
  green: {
    box: "border-[#16A34A] bg-[#F0FDF4]",
    tag: "border border-[#16A34A] bg-[#F1F5F9] text-[#16A34A]",
    line: "#16A34A",
  },
  amber: {
    box: "border-[#F59E0B] bg-[#FFFBEB]",
    tag: "bg-[#FFFBEB] text-[#F59E0B]",
    line: "#F59E0B",
  },
} as const;

const WIDTH = 116;
const HEIGHT = 64;

function Sparkline({ values, color, id }: { values: number[]; color: string; id: string }) {
  if (values.length < 2) return null;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const points = values.map((value, index) => {
    const x = (index / (values.length - 1)) * WIDTH;
    const y = max === min ? HEIGHT - 8 : HEIGHT - 4 - ((value - min) / (max - min)) * (HEIGHT - 10);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      width={WIDTH}
      height={HEIGHT}
      aria-hidden="true"
      className="pointer-events-none absolute bottom-0 right-0"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.18" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,${HEIGHT} ${points.join(" ")} ${WIDTH},${HEIGHT}`} fill={`url(#${id})`} />
      <polyline points={points.join(" ")} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

export function MetricCard({ metric }: { metric: DashboardMetric }) {
  const tone = TONES[metric.tone];
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-[8px] border border-[#CBD5E1] bg-white/80 p-4">
      <div className={cn("flex h-10 w-10 items-center justify-center rounded-[6px] border", tone.box)}>
        <AssetIcon name={metric.icon} size={metric.icon === "coin-outline" ? 20 : 24} />
      </div>
      <div className="relative">
        <Sparkline values={metric.trend} color={tone.line} id={`trend-${metric.icon}`} />
        <div className="relative flex flex-col items-start gap-[3px]">
          <p className="text-[24px] font-bold leading-[1.22] text-[#0E1224]">{metric.value}</p>
          <p className="text-[12px] font-medium text-[#475569]">{metric.title}</p>
          <p className={cn("rounded-[8px] p-1 text-[12px] leading-[1.22]", tone.tag)}>{metric.tag}</p>
        </div>
      </div>
      <div className="min-h-[25px] border-t border-[#CBD5E1] pt-2 text-[12px] font-medium text-[#475569]">
        {metric.link ? (
          <Link href={metric.link.href} className="inline-flex items-center gap-2.5 hover:text-[#2563EB]">
            {metric.link.label}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        ) : (
          metric.subtitle
        )}
      </div>
    </div>
  );
}
