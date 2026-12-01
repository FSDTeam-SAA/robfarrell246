"use client";

import React from "react";
import Link from "next/link";

export interface TenantMatch {
  id: string;
  rank: string;
  title: string;
  address: string;
  capex: string;
  fitScore: number;
  imageUrl: string;
}

interface TopTenantCardsProps {
  matches: TenantMatch[];
  isLoading?: boolean;
}

export function TopTenantCards({ matches, isLoading = false }: TopTenantCardsProps) {
  return (
    <div className="w-full flex flex-col gap-4">
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold font-['Montserrat'] text-slate-900">
          Top Tenant Properties
        </h3>
        <Link
          href="/Project"
          className="text-xs font-medium font-['Montserrat'] text-blue-600 hover:text-blue-700 hover:underline flex items-center gap-1"
        >
          <span>All Reports</span>
          <span>→</span>
        </Link>
      </div>

      {matches.length === 0 && (
        <p className="rounded-xl border border-slate-200 bg-white py-10 text-center text-sm font-medium text-slate-500 font-['Montserrat']">
          {isLoading
            ? "Loading top tenant matches..."
            : "Top tenant concepts appear here once an analysis completes."}
        </p>
      )}

      {/* 3 Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {matches.map((item) => (
          <div
            key={item.id}
            className="group relative bg-white rounded-xl border border-slate-200 shadow-xs hover:shadow-md transition overflow-hidden flex flex-col justify-between"
          >
            {/* Image Header with Fit Badge */}
            <div className="relative w-full h-44 overflow-hidden bg-slate-100">
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              {/* Fit Badge Overlay */}
              <div className="absolute top-3 right-3 px-2 py-0.5 bg-blue-50/95 border border-blue-200/80 backdrop-blur-xs rounded-md shadow-xs">
                <span className="text-xs font-bold font-['Montserrat'] text-blue-700">
                  Fit: {item.fitScore}/100
                </span>
              </div>
            </div>

            {/* Card Content */}
            <div className="p-4 flex flex-col gap-3 flex-1 justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium font-['Montserrat'] text-blue-700">
                  {item.rank}
                </span>
                <h4 className="text-base font-semibold font-['Montserrat'] text-slate-900 line-clamp-1 leading-snug">
                  {item.title}
                </h4>
                <p className="text-xs font-normal font-['Montserrat'] text-slate-500 line-clamp-1">
                  {item.address}
                </p>
              </div>

              {/* CapEx Footer */}
              <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs font-['Montserrat']">
                <span className="text-slate-600">Est. CapEx:</span>
                <span className="font-semibold text-slate-900">{item.capex}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
