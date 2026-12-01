"use client";

import React from "react";

export interface ActivityItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
}

interface RecentActivityProps {
  activities: ActivityItem[];
  isLoading?: boolean;
}

export function RecentActivity({ activities, isLoading = false }: RecentActivityProps) {
  return (
    <div className="w-full bg-white/90 rounded-lg border border-slate-200/90 shadow-xs backdrop-blur-sm overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-slate-200">
        <h3 className="text-xl font-semibold font-['Montserrat'] text-slate-900">
          Recent Activity
        </h3>
      </div>

      {/* List */}
      <div className="p-5 flex flex-col gap-3.5">
        {activities.length === 0 && (
          <p className="py-6 text-center text-sm font-medium text-slate-500 font-['Montserrat']">
            {isLoading ? "Loading activity..." : "No recent activity yet."}
          </p>
        )}
        {activities.map((item) => (
          <div
            key={item.id}
            className="p-3.5 bg-slate-50/80 hover:bg-slate-100/80 border border-slate-100 rounded-lg flex items-center justify-between gap-3 transition"
          >
            <div className="flex flex-col gap-0.5">
              <h4 className="text-sm font-semibold font-['Montserrat'] text-slate-900">
                {item.title}
              </h4>
              <p className="text-xs font-normal font-['Montserrat'] text-slate-500">
                {item.description}
              </p>
            </div>
            <span className="text-xs font-medium font-['Montserrat'] text-slate-400 whitespace-nowrap">
              {item.timestamp}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
