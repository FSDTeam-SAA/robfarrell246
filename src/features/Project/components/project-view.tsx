"use client";

import { Plus, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { useSearchShortcut } from "@/hooks/use-search-shortcut";
import { STATUS_FILTERS } from "../api/project.api";
import { useProjects } from "../hooks/use-projects";
import type { ProjectItem } from "../types/project.types";
import { DeleteProjectModal } from "./delete-project-modal";
import { ProjectCard } from "./project-card";

export function ProjectView() {
  const {
    projects,
    totalProjects,
    isLoading,
    isError,
    error,
    refetch,
    deleteProject,
    isDeleting,
    marketOptions,
    propertyTypeOptions,
    searchQuery,
    setSearchQuery,
    status,
    setStatus,
    market,
    setMarket,
    propertyType,
    setPropertyType,
  } = useProjects();
  const searchRef = useSearchShortcut();
  const [projectToDelete, setProjectToDelete] = useState<ProjectItem | null>(null);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-end">
        <Link
          href="/NewAnalysis"
          className="inline-flex h-[52px] items-center justify-center gap-2 rounded-[2px] bg-text-brand px-8 text-[16px] font-medium uppercase text-bg-canvas transition hover:bg-blue-700"
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
          New Analysis
        </Link>
      </div>

      <div className="bg-text-brand p-2 sm:px-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex h-[34px] w-full items-center gap-2 rounded-[6px] border border-border-default bg-white px-3 sm:w-[397px]">
            <Search className="h-5 w-5 shrink-0 text-[#808080]" aria-hidden="true" />
            <input
              ref={searchRef}
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by property address, name or city..."
              aria-label="Search projects"
              className="min-w-0 flex-1 bg-transparent text-[12px] text-text-primary outline-none placeholder:text-[#808080]"
            />
            <kbd className="rounded-[4px] border border-[#DDDDDE] bg-white px-2 py-1 text-[12px] text-[#808080]">⌘K</kbd>
          </label>

          <div className="flex flex-wrap items-center gap-4">
            <FilterSelect label="Status" value={status} options={STATUS_FILTERS} onChange={setStatus} />
            <FilterSelect label="Market" value={market} options={marketOptions} onChange={setMarket} />
            <FilterSelect
              label="Property type"
              value={propertyType}
              options={propertyTypeOptions}
              onChange={setPropertyType}
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <p className="rounded-[4px] border border-[#E2E8F0] bg-white py-16 text-center text-[14px] text-[#475569]">
          Loading your projects...
        </p>
      ) : isError ? (
        <p className="rounded-[4px] border border-[#E2E8F0] bg-white py-16 text-center text-[14px] text-[#475569]">
          {error?.message || "Failed to load projects."}{" "}
          <button type="button" onClick={() => refetch()} className="text-text-brand underline cursor-pointer">
            Retry
          </button>
        </p>
      ) : projects.length > 0 ? (
        <div className="border-b border-[#E2E8F0] bg-white p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} onDelete={setProjectToDelete} />
            ))}
          </div>
        </div>
      ) : (
        <p className="rounded-[4px] border border-[#E2E8F0] bg-white py-16 text-center text-[14px] text-[#475569]">
          {totalProjects > 0
            ? "No projects match your search and filters."
            : "No projects yet. Create your first analysis to get started."}
        </p>
      )}

      {projectToDelete && (
        <DeleteProjectModal
          project={projectToDelete}
          isDeleting={isDeleting}
          onClose={() => setProjectToDelete(null)}
          // On an error the modal stays open, so the delete can be tried again.
          onConfirm={() => deleteProject(projectToDelete.id, { onSuccess: () => setProjectToDelete(null) })}
        />
      )}
    </div>
  );
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="relative inline-flex items-center rounded-[4px] border border-[#DDDDDE] bg-[#F3F4F8]">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-[34px] cursor-pointer appearance-none bg-transparent py-2 pl-2 pr-9 text-[12px] font-medium text-[#252832] outline-none"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <svg viewBox="0 0 10 6" className="pointer-events-none absolute right-3 h-1.5 w-2.5 fill-[#252832]" aria-hidden="true">
        <path d="M0 0h10L5 6z" />
      </svg>
    </label>
  );
}
