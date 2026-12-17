"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { GoogleMap } from "@/components/shared/google-map";
import type { ProjectItem, ProjectStatus } from "@/features/Project/types/project.types";

const COLORS: Record<ProjectStatus, string> = {
  Completed: "#16A34A",
  "In Progress": "#2563EB",
  Draft: "#64748B",
};

export function PropertyMap({ projects }: { projects: ProjectItem[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const points = useMemo(
    () =>
      projects.flatMap((project) =>
        project.insight?.location
          ? [
              {
                id: project.id,
                position: project.insight.location,
                title: project.name,
                color: COLORS[project.status],
              },
            ]
          : [],
      ),
    [projects],
  );
  const unplaced = projects.length - points.length;

  const popup = (id: string) => {
    const project = projects.find((item) => item.id === id);
    if (!project) return null;
    return (
      <div className="flex gap-4 p-1 font-montserrat">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={project.imageUrl} alt="" className="h-[96px] w-[96px] rounded-[8px] object-cover" />
        <div className="min-w-0">
          <p className="text-[16px] font-bold text-[#0F172A]">{project.name}</p>
          <p className="text-[13px] text-[#475569]">{project.market}</p>
          <p className="mt-2 text-[12px] text-[#475569]">Fit Score</p>
          <p className="text-[16px] font-bold text-[#2563EB]">
            {project.insight?.fitScore != null ? `${project.insight.fitScore}/100` : "—"}
          </p>
          <p className="mt-1 text-[13px] font-medium" style={{ color: COLORS[project.status] }}>
            ● {project.status}
          </p>
          <Link
            href={`/Project/${project.id}`}
            className="mt-2 inline-flex items-center gap-1 text-[14px] font-semibold text-[#2563EB]"
          >
            View Report <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  };

  return (
    <section className="overflow-hidden rounded-[4px] border border-[#CBD5E1] bg-white/80">
      <header className="flex flex-col gap-3 border-b border-[#DDDDDE] px-[22px] py-[14px] md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-[20px] font-semibold leading-[1.22] text-[#0F172A]">Property Report Map</h2>
          <p className="mt-1 text-[14px] text-[#475569]">See where each analyzed property/report is located.</p>
        </div>
        <ul className="flex items-center gap-4 rounded-[6px] bg-[#F0FDF4] px-3 py-1 text-[16px]">
          {(Object.keys(COLORS) as ProjectStatus[]).map((status) => (
            <li key={status} className="flex items-center gap-1" style={{ color: COLORS[status] }}>
              <span aria-hidden="true">●</span> {status}
            </li>
          ))}
        </ul>
      </header>
      <div className="p-5">
        <GoogleMap
          points={points}
          selectedId={selected}
          onSelect={setSelected}
          renderPopup={popup}
          className="h-[420px] md:h-[600px]"
        />
        {unplaced > 0 && (
          <p className="mt-3 text-[12px] text-[#64748B]">
            {unplaced} {unplaced === 1 ? "property is" : "properties are"} not on the map yet. A property is placed
            after its first analysis.
          </p>
        )}
      </div>
    </section>
  );
}
