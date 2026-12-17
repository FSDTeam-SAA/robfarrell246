import Link from "next/link";

import { AssetIcon } from "@/components/shared/asset-icon";
import type { ProjectItem, ProjectStatus } from "@/features/Project/types/project.types";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface PropertyReportStatusProps {
  projects: ProjectItem[];
  isLoading?: boolean;
  errorMessage?: string | null;
}

const badge = "inline-flex items-center rounded-[6px] px-2 py-0.5 font-medium whitespace-nowrap";
const STATUS_TONE: Record<ProjectStatus, string> = {
  Completed: "bg-[#F0FDF4] text-[#16A34A]",
  "In Progress": "bg-[#F0F9FF] text-[#3157D5]",
  Draft: "bg-[#F1F5F9] text-[#475569]",
};

export function PropertyReportStatus({ projects, isLoading = false, errorMessage = null }: PropertyReportStatusProps) {
  return (
    <section className="overflow-hidden rounded-[4px] border border-[#CBD5E1] bg-white/80">
      <header className="flex items-center justify-between gap-3 border-b border-[#DDDDDE] px-[22px] py-[18px]">
        <h3 className="text-[20px] font-semibold leading-[1.22] text-[#0F172A]">Property Report Status</h3>
        <Link href="/Project" className="text-[12px] text-[#2563EB] hover:underline">
          View all properties →
        </Link>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] table-fixed text-[14px] text-[#252832]">
          <thead className="bg-[#E2E8F0]">
            <tr className="[&>th]:px-[10px] [&>th]:py-[18px] [&>th]:font-normal">
              <th className="w-[26%] !pl-[22px] text-left">PROPERTY</th>
              <th>LOCATION</th>
              <th>CREATED</th>
              <th>Fit Score</th>
              <th>STATUS</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {(isLoading || errorMessage || projects.length === 0) && (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-[#475569]">
                  {isLoading
                    ? "Loading properties..."
                    : errorMessage || "No properties yet. Create your first analysis to see it here."}
                </td>
              </tr>
            )}
            {projects.map((project) => {
              const score = project.insight?.fitScore ?? null;
              return (
                <tr
                  key={project.id}
                  className="border-b border-[#DDDDDE] text-center last:border-b-0 [&>td]:px-[10px] [&>td]:py-[18px]"
                >
                  <td className="!pl-[22px] text-left">
                    <p className="truncate text-[16px] font-medium text-[#0F172A]">{project.name}</p>
                    <p className="mt-1 text-[12px] text-[#475569]">{project.code}</p>
                  </td>
                  <td className="truncate">{project.market}</td>
                  <td>
                    <span className="inline-flex items-center gap-2 whitespace-nowrap">
                      <AssetIcon name="clock" size={16} />
                      {formatDate(project.createdAt)}
                    </span>
                  </td>
                  <td>
                    {score === null ? (
                      <span className="text-[#94A3B8]">—</span>
                    ) : (
                      <span
                        className={cn(
                          badge,
                          "text-[16px]",
                          score >= 90 ? "bg-[#F0FDF4] text-[#16A34A]" : "bg-[#F0F9FF] text-[#3157D5]",
                        )}
                      >
                        {score}/100
                      </span>
                    )}
                  </td>
                  <td>
                    <span className={cn(badge, "text-[12px]", STATUS_TONE[project.status])}>● {project.status}</span>
                  </td>
                  <td>
                    <Link
                      href={project.status === "Draft" ? `/NewAnalysis?id=${project.id}` : `/Project/${project.id}`}
                      aria-label={`Open ${project.name}`}
                      className="inline-flex items-center rounded-[8px] border border-[#3D68E8] bg-[#F0F9FF] px-3 py-1.5 transition hover:bg-white"
                    >
                      <AssetIcon name="more" size={16} />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
