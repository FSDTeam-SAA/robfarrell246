"use client";

import { ArrowRight, FolderOpen, MapPin, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { MaskIcon } from "@/components/shared/asset-icon";
import { ProjectItem } from "../types/project.types";

interface ProjectCardProps {
  project: ProjectItem;
  /** Asks for the delete; the page shows the confirmation. */
  onDelete?: (project: ProjectItem) => void;
}

export function ProjectCard({ project, onDelete }: ProjectCardProps) {
  const href = project.status === "Draft" ? `/NewAnalysis?id=${project.id}` : `/Project/${project.id}`;
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-[8px] border border-[#CBD5E1] bg-bg-canvas">
      <div className="relative h-[220px] w-full sm:h-[240px] xl:h-[280px]">
        <Image
          src={project.imageUrl}
          alt={project.name}
          // Only Cloudinary is set up in next.config.ts; next/image throws on any other host.
          unoptimized={!project.imageUrl.startsWith("https://res.cloudinary.com/")}
          fill
          sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
          className="object-cover"
        />
        <span
          className={`absolute right-4 top-4 rounded-[6px] px-2 py-1 text-[14px] font-medium ${
            project.status === "Completed"
              ? "bg-bg-success-subtle text-status-success"
              : project.status === "In Progress"
                ? "bg-bg-warning-subtle text-status-warning"
                : "bg-slate-100 text-slate-600"
          }`}
        >
          {project.status}
        </span>
      </div>

      <div className="flex flex-col gap-3 p-5 sm:p-6">
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-[20px] font-bold text-text-primary">{project.name}</h3>
            <p className="mt-2 flex items-center gap-2 text-[14px] text-[#475569]">
              <MapPin className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="truncate">{project.address}</span>
            </p>
          </div>
          <CardMenu href={href} name={project.name} onDelete={onDelete && (() => onDelete(project))} />
        </div>

        <div className="my-1 h-px w-full bg-[#CBD5E1]" />

        <div className="grid grid-cols-2 gap-4">
          <div className="min-w-0 rounded-[8px] bg-[#F1F5F9] p-3">
            <p className="text-[14px] text-[#475569]">Top Concept:</p>
            <p className="mt-2 truncate text-[18px] font-semibold text-text-primary">{project.topConcept}</p>
          </div>
          <div className="min-w-0 rounded-[8px] bg-[#F1F5F9] p-3">
            <p className="text-[14px] text-[#475569]">Footprint:</p>
            <p className="mt-2 truncate text-[18px] font-semibold text-text-primary">{project.footprint}</p>
          </div>
        </div>

        <div className="h-px w-full bg-[#CBD5E1]" />

        <Link
          href={href}
          className="mt-1 flex h-[52px] items-center justify-center gap-2.5 rounded-[2px] bg-text-brand px-8 text-[16px] font-medium text-bg-canvas transition hover:bg-blue-700"
        >
          {project.status === "Draft" ? "Continue Analysis Setup" : "Open Analysis Workspace"}
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

const menuItem = "flex w-full cursor-pointer items-center gap-2 px-4 py-2.5 text-left text-[14px] transition";

function CardMenu({ href, name, onDelete }: { href: string; name: string; onDelete?: () => void }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div
      className="relative shrink-0"
      onKeyDown={(event) => event.key === "Escape" && setIsOpen(false)}
    >
      <button
        type="button"
        aria-label={`Options for ${name}`}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[4px] text-[#475569] transition hover:bg-[#E2E8F0]"
      >
        <MaskIcon name="more" size={24} className="rotate-90" />
      </button>
      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 top-[calc(100%+4px)] z-20 w-[190px] rounded-[8px] bg-white py-2 shadow-[0_8px_30px_rgba(15,23,42,0.18)]">
            <Link href={href} className={`${menuItem} text-[#475569] hover:bg-[#F1F5F9]`}>
              <FolderOpen className="h-4 w-4" aria-hidden="true" />
              Open
            </Link>
            {onDelete && (
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onDelete();
                }}
                className={`${menuItem} text-[#DC2626] hover:bg-[#FEF2F2]`}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Delete
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
