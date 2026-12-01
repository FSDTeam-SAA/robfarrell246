"use client";

import React from "react";
import { Calendar, MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface PropertyReport {
  id: string;
  name: string;
  code: string;
  location: string;
  created: string;
  fitScore: number | null;
  status: "In Progress" | "Completed" | "Draft";
}

interface PropertyReportStatusProps {
  properties: PropertyReport[];
  isLoading?: boolean;
  errorMessage?: string | null;
}

export function PropertyReportStatus({
  properties,
  isLoading = false,
  errorMessage = null,
}: PropertyReportStatusProps) {
  return (
    <div className="w-full bg-white/90 rounded-lg border border-slate-200/90 shadow-xs backdrop-blur-sm overflow-hidden">
      {/* Table Title Header */}
      <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
        <h3 className="text-xl font-semibold font-['Montserrat'] text-slate-900">
          Property Report Status
        </h3>
        <Link
          href="/Project"
          className="text-xs font-medium font-['Montserrat'] text-blue-600 hover:text-blue-700 hover:underline flex items-center gap-1"
        >
          <span>View all properties</span>
          <span>→</span>
        </Link>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold font-['Montserrat'] text-slate-600 uppercase tracking-wider">
              <th className="py-3 px-6 w-64">PROPERTY</th>
              <th className="py-3 px-4 text-center">LOCATION</th>
              <th className="py-3 px-4 text-center">CREATED</th>
              <th className="py-3 px-4 text-center">Fit Score</th>
              <th className="py-3 px-4 text-center">STATUS</th>
              <th className="py-3 px-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {(isLoading || errorMessage || properties.length === 0) && (
              <tr>
                <td colSpan={6} className="py-10 px-6 text-center text-sm font-medium text-slate-500 font-['Montserrat']">
                  {isLoading
                    ? "Loading properties..."
                    : errorMessage || "No properties yet. Create your first analysis to see it here."}
                </td>
              </tr>
            )}
            {properties.map((item) => (
              <tr
                key={item.id}
                className="hover:bg-slate-50/80 transition-colors"
              >
                {/* Property Name & Code */}
                <td className="py-3.5 px-6">
                  <div className="flex flex-col">
                    <span className="font-semibold text-slate-900 font-['Montserrat']">
                      {item.name}
                    </span>
                    <span className="text-xs text-slate-400 font-['Montserrat']">
                      {item.code}
                    </span>
                  </div>
                </td>

                {/* Location */}
                <td className="py-3.5 px-4 text-center text-slate-700 font-medium font-['Montserrat']">
                  {item.location}
                </td>

                {/* Created */}
                <td className="py-3.5 px-4 text-center">
                  <div className="inline-flex items-center gap-1.5 text-slate-700 text-xs font-medium font-['Montserrat']">
                    <Calendar className="size-3.5 text-slate-400 shrink-0" />
                    <span>{item.created}</span>
                  </div>
                </td>

                {/* Fit Score */}
                <td className="py-3.5 px-4 text-center">
                  <span
                    className={cn(
                      "inline-flex items-center justify-center px-3 py-1 rounded-md text-sm font-semibold font-['Montserrat']",
                      item.fitScore === null
                        ? "bg-slate-50 text-slate-400 border border-slate-200"
                        : item.fitScore >= 90
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-blue-50 text-blue-700 border border-blue-200"
                    )}
                  >
                    {item.fitScore === null ? "—" : `${item.fitScore}/100`}
                  </span>
                </td>

                {/* Status */}
                <td className="py-3.5 px-4 text-center">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium font-['Montserrat']",
                      item.status === "Completed"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-blue-50 text-blue-700 border border-blue-200"
                    )}
                  >
                    <span
                      className={cn(
                        "size-1.5 rounded-full",
                        item.status === "Completed" ? "bg-emerald-600" : "bg-blue-600"
                      )}
                    />
                    <span>{item.status}</span>
                  </span>
                </td>

                {/* Action Button */}
                <td className="py-3.5 px-4 text-center">
                  <Link
                    href={`/Project/${item.id}`}
                    className="inline-flex items-center justify-center p-1.5 rounded-md border border-blue-200 bg-blue-50/50 hover:bg-blue-100/60 text-blue-600 transition shadow-2xs"
                    title="Open analysis workspace"
                  >
                    <MoreHorizontal className="size-4" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
