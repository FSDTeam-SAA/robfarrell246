"use client";

import { useQuery } from "@tanstack/react-query";
import { MapPin } from "lucide-react";

import { useDebounce } from "@/hooks/use-debounce";
import { geocodeAddress } from "@/lib/google-maps";

import { SPACE_TYPES } from "../../api/analysis.options";
import { parseAddress } from "../../api/analysis.api";
import { AddressInput } from "../address-input";
import type { StepProps } from "./step-props";
import { Field, NumberInput, SelectInput, StepCard, StepCardBody, StepCardHeader, TextInput } from "../wizard-ui";

export function PropertyInfoStep({ form, update }: StepProps) {
  const address = useDebounce(form.address, 600);
  const { data: geo } = useQuery({
    queryKey: ["geocode", address],
    queryFn: () => geocodeAddress(address),
    enabled: !!address.trim(),
    staleTime: Infinity,
  });
  const { street, locality, city } = parseAddress(form.address);

  return (
    <StepCard>
      <StepCardHeader
        title="Step 1 — Property Information"
        description="Specify core location attributes, spatial footprint, and legacy usage."
      />
      <StepCardBody>
        <Field label="Property Address">
          <AddressInput value={form.address} onChange={(v) => update({ address: v })} />
        </Field>

        {street && (
          <div className="flex flex-wrap items-center justify-center gap-4 rounded-[4px] bg-[#F1F5F9] p-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-[6px] border border-[#CBD5E1] bg-[#F1F5F9]">
              <MapPin className="size-5 text-[#2563EB]" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <p className="text-[18px] font-semibold text-[#0F172A]">{street}</p>
              <p className="text-[14px] text-[#475569]">
                {locality || "Add city, state and ZIP for a precise trade area"}
                {city && ` • ${city} Submarket`}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4 text-[14px] text-[#475569]">
              <p>
                <span className="font-bold">Lat:</span>{" "}
                {geo ? `${Math.abs(geo.lat).toFixed(4)}° ${geo.lat >= 0 ? "N" : "S"}` : "—"}
              </p>
              <p>
                <span className="font-bold">Lng:</span>{" "}
                {geo ? `${Math.abs(geo.lng).toFixed(4)}° ${geo.lng >= 0 ? "E" : "W"}` : "—"}
              </p>
              {geo ? (
                <span className="rounded-[2px] bg-[#F0FDF4] px-2 py-1 font-bold text-[#16A34A]">Verified Geocode</span>
              ) : (
                <span className="rounded-[2px] bg-[#EFF6FF] px-2 py-1 font-bold text-[#2563EB]">
                  Geocoded on Analysis Run
                </span>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-4 md:flex-row">
          <Field label="Property / Suite Name">
            <TextInput
              value={form.suiteName}
              onChange={(v) => update({ suiteName: v })}
              placeholder="South Congress Retail Gallery"
            />
          </Field>
          <Field label="Square Footage (Rentable SF)">
            <NumberInput
              value={form.squareFootage}
              onChange={(v) => update({ squareFootage: v })}
              placeholder="2450"
              step={50}
            />
          </Field>
        </div>

        <div className="flex flex-col gap-4 md:flex-row">
          <Field label="Space Type">
            <SelectInput value={form.spaceType} onChange={(v) => update({ spaceType: v })} options={SPACE_TYPES} />
          </Field>
          <Field label="Previous Tenant / Previous Use">
            <TextInput
              value={form.previousUse}
              onChange={(v) => update({ previousUse: v })}
              placeholder="Apparel Boutique & Accessories"
            />
          </Field>
        </div>
      </StepCardBody>
    </StepCard>
  );
}
