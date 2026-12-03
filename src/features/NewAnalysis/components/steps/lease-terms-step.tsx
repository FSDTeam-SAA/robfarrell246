"use client";

import { CheckCircle2, XCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import { EXCLUDED_CATEGORIES, LEASE_TYPES, PREFERRED_CATEGORIES, RENT_UNITS } from "../../api/analysis.options";
import type { StepProps } from "./step-props";
import {
  Divider,
  Field,
  MoneyInput,
  NumberInput,
  SelectInput,
  StepCard,
  StepCardBody,
  StepCardHeader,
  TextArea,
  TextInput,
} from "../wizard-ui";

const toggle = (list: string[], item: string) =>
  list.includes(item) ? list.filter((i) => i !== item) : [...list, item];

export function LeaseTermsStep({ form, update }: StepProps) {
  return (
    <StepCard>
      <StepCardHeader
        title="Step 4 — Lease & Landlord Financial Terms"
        description="Input baseline rent, tenant improvement allowances, and preferred tenant types."
      />
      <StepCardBody>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="Asking Base Rent">
            <MoneyInput value={form.askingRent} onChange={(v) => update({ askingRent: v })} placeholder="44" />
          </Field>
          <Field label="Lease Type">
            <SelectInput
              value={form.leaseType}
              onChange={(v) => update({ leaseType: v })}
              options={LEASE_TYPES}
              placeholder="NNN/NN/Gross/Percentage/Modified gross"
            />
          </Field>
          <Field label="Rent Calculation Unit">
            <SelectInput value={form.rentUnit} onChange={(v) => update({ rentUnit: v })} options={RENT_UNITS} />
          </Field>
          <Field label="Tenant Improvement (TI) Allowance ($/SF)">
            <MoneyInput value={form.tiAllowance} onChange={(v) => update({ tiAllowance: v })} placeholder="45" />
          </Field>
          <Field label="Landlord Work Contribution ($ Lump Sum)">
            <MoneyInput
              value={form.landlordContribution}
              onChange={(v) => update({ landlordContribution: v })}
              placeholder="25000"
            />
          </Field>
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
          <Field label="Desired Lease Term">
            <TextInput value={form.leaseTerm} onChange={(v) => update({ leaseTerm: v })} placeholder="5 - 10 Years" />
          </Field>
        </div>

        <Divider />

        <div className="flex flex-col gap-4">
          <p className="text-[16px] font-semibold text-[#0F172A]">Preferred Tenant Categories (Select Multiple)</p>
          <div className="flex flex-wrap gap-4">
            {PREFERRED_CATEGORIES.map((category) => {
              const selected = form.preferredCategories.includes(category);
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => update({ preferredCategories: toggle(form.preferredCategories, category) })}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-[2px] px-8 py-3 text-[16px] font-medium transition",
                    selected
                      ? "bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
                      : "bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]",
                  )}
                >
                  {selected && <CheckCircle2 className="size-5" />}
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <p className="text-[16px] font-semibold text-[#0F172A]">Categories to Avoid / Exclude</p>
          <div className="flex flex-wrap gap-4">
            {EXCLUDED_CATEGORIES.map((category) => {
              const selected = form.excludedCategories.includes(category);
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => update({ excludedCategories: toggle(form.excludedCategories, category) })}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-[2px] px-4 py-2 text-[16px] font-medium transition",
                    selected
                      ? "bg-[#FEF2F2] text-[#DC2626] hover:bg-[#FEE2E2]"
                      : "bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]",
                  )}
                >
                  {selected && <XCircle className="size-5" />}
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <Field label="Additional Landlord Notes / Provisions">
          <TextArea
            value={form.landlordNotes}
            onChange={(v) => update({ landlordNotes: v })}
            placeholder="Owner seeking an established credit tenant or high-performing lifestyle brand. Up to $45/SF TI available for strong covenants."
            rows={4}
          />
        </Field>
      </StepCardBody>
    </StepCard>
  );
}
