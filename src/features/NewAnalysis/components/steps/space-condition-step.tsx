"use client";

import { ReactNode } from "react";
import { Check, Droplet, Flame, Fuel, ShieldCheck, Zap } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  ELECTRICAL_SERVICE,
  HVAC_ADDITIONAL_CAPACITY,
  HVAC_UNIT_COUNTS,
  RESPONSIBILITY,
  SPACE_CONDITIONS,
  SYSTEMS,
  YES_NO_UNSURE,
} from "../../api/analysis.options";
import type { SystemAnswers, SystemKey } from "../../types/analysis.types";
import type { StepProps } from "./step-props";
import {
  CheckOption,
  Divider,
  Field,
  OptionCard,
  PrimaryButton,
  Question,
  SecondaryButton,
  Segmented,
  SelectInput,
  StepCard,
  StepCardBody,
  StepCardHeader,
  TextInput,
} from "../wizard-ui";

const SYSTEM_ICONS: Record<SystemKey, ReactNode> = {
  plumbing: <Droplet className="size-5 text-[#0EA5E9]" />,
  hvac: <Flame className="size-5 text-[#F97316]" />,
  electrical: <Zap className="size-5 text-[#2563EB]" />,
  fire_protection: <ShieldCheck className="size-5 text-[#16A34A]" />,
  gas: <Fuel className="size-5 text-[#D97706]" />,
};

interface SpaceConditionStepProps extends StepProps {
  systemTab: SystemKey;
  onSystemTab: (key: SystemKey) => void;
  onComplete: () => void;
}

export function SpaceConditionStep({ form, update, systemTab, onSystemTab, onComplete }: SpaceConditionStepProps) {
  const index = SYSTEMS.findIndex((s) => s.key === systemTab);
  const system = SYSTEMS[index];
  const answers = form.systems[systemTab];
  const prev = SYSTEMS[index - 1];
  const next = SYSTEMS[index + 1];

  const setAnswers = (patch: Partial<SystemAnswers>) =>
    update({ systems: { ...form.systems, [systemTab]: { ...answers, ...patch } } });

  const toggleWork = (item: string) =>
    setAnswers({
      work_needed: answers.work_needed.includes(item)
        ? answers.work_needed.filter((w) => w !== item)
        : [...answers.work_needed, item],
    });

  const goTab = (key: SystemKey) => {
    onSystemTab(key);
    document.getElementById("systems-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="flex flex-col gap-6">
      <StepCard>
        <StepCardHeader
          title="Step 2 — Space Condition & Infrastructure"
          description="Provide space dimensions and technical utilities for CapEx calculations."
        />
        <StepCardBody>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Current Space Condition">
              <SelectInput
                value={form.currentCondition}
                onChange={(v) => update({ currentCondition: v })}
                options={SPACE_CONDITIONS}
                placeholder="Down to Studs/Vanilla Box /Turnkey/As-Is /Other"
              />
            </Field>
            <Field label="Ceiling Height (Clear Ft)">
              <TextInput
                value={form.ceilingHeight}
                onChange={(v) => update({ ceilingHeight: v.replace(/[^0-9.]/g, "") })}
                placeholder="14.5"
                inputMode="decimal"
              />
            </Field>
            <Field label="Parking Availability (Optional)">
              <TextInput
                value={form.parking}
                onChange={(v) => update({ parking: v })}
                placeholder="24 Dedicated + Street"
              />
            </Field>
            <Field label="Signage Availability">
              <TextInput
                value={form.signage}
                onChange={(v) => update({ signage: v })}
                placeholder="Fascia + Blade Signage"
              />
            </Field>
            <Field label="Zoning / Permitted Use (Optional)">
              <TextInput
                value={form.zoning}
                onChange={(v) => update({ zoning: v })}
                placeholder="CS-MU-CO (Commercial Services)"
              />
            </Field>
            <Field label="Existing Grease Trap (Optional)">
              <SelectInput
                value={form.greaseTrap}
                onChange={(v) => update({ greaseTrap: v })}
                options={YES_NO_UNSURE}
                placeholder="Yes / No / Unsure"
              />
            </Field>
            <Field label="Existing Kitchen Hood (Optional)">
              <SelectInput
                value={form.kitchenHood}
                onChange={(v) => update({ kitchenHood: v })}
                options={YES_NO_UNSURE}
                placeholder="Yes / No / Unsure"
              />
            </Field>
          </div>
          <Divider />
        </StepCardBody>
      </StepCard>

      <StepCard>
        <div id="systems-panel" className="flex scroll-mt-24 flex-col gap-5 p-5">
          {/* System tabs */}
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 xl:grid-cols-5">
            {SYSTEMS.map((s) => {
              const a = form.systems[s.key];
              const status = s.conditions.find((c) => c.value === a.condition)?.status;
              const active = s.key === systemTab;
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => goTab(s.key)}
                  className={cn(
                    "flex items-center gap-2 rounded-[4px] border bg-[#F1F5F9] p-4 text-left transition hover:border-[#93C5FD]",
                    active ? "border-[#2563EB]" : "border-[#E2E8F0]",
                  )}
                >
                  <span className="flex min-w-0 flex-1 flex-col gap-2">
                    <span className="flex items-center gap-1">
                      {SYSTEM_ICONS[s.key]}
                      <span className="truncate text-[18px] font-medium text-[#0F172A]">{s.label}</span>
                    </span>
                    <span className="text-[16px] text-[#475569]">{status ?? "NOT SET"}</span>
                  </span>
                  {status && <Check className="size-6 shrink-0 text-[#16A34A]" />}
                </button>
              );
            })}
          </div>

          {system.responsibilityQuestion && (
            <div className="flex flex-col gap-4">
              <Question>{system.responsibilityQuestion}</Question>
              <Segmented
                options={RESPONSIBILITY}
                value={answers.responsibility}
                onChange={(v) => setAnswers({ responsibility: v })}
              />
            </div>
          )}

          {systemTab === "electrical" && (
            <div className="flex flex-col gap-4">
              <Question>Existing electrical service size?</Question>
              <Segmented
                options={ELECTRICAL_SERVICE}
                value={answers.existing_service}
                onChange={(v) => setAnswers({ existing_service: v })}
              />
            </div>
          )}

          <div className="flex flex-col gap-4">
            <Question>{system.conditionQuestion}</Question>
            <div role="radiogroup" className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {system.conditions.map((c) => (
                <OptionCard
                  key={c.value}
                  title={c.title}
                  description={c.description}
                  checked={answers.condition === c.value}
                  onSelect={() => setAnswers({ condition: c.value })}
                />
              ))}
            </div>
          </div>

          <Divider />

          {systemTab === "hvac" && (
            <div className="flex flex-col gap-4 rounded-[8px] bg-[#F8FAFC] p-5">
              <Question>Existing HVAC Units &amp; Capacity</Question>
              <div className="flex flex-col gap-4 md:flex-row">
                <Field label="Tonnage of existing unit(s)?">
                  <TextInput
                    value={answers.tonnage}
                    onChange={(v) => setAnswers({ tonnage: v })}
                    placeholder="10 Tons"
                  />
                </Field>
                <Field label="How many HVAC units present?">
                  <SelectInput
                    value={answers.existing_units}
                    onChange={(v) => setAnswers({ existing_units: v })}
                    options={HVAC_UNIT_COUNTS}
                    placeholder="2 Units"
                  />
                </Field>
                <Field label="Is additional capacity expected?">
                  <SelectInput
                    value={answers.additional_capacity}
                    onChange={(v) => setAnswers({ additional_capacity: v })}
                    options={HVAC_ADDITIONAL_CAPACITY}
                    placeholder="Yes (+3 to +5 tons)"
                  />
                </Field>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-4">
            <Question hint="Multi-select">{system.workQuestion}</Question>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {system.workOptions.map((item) => (
                <CheckOption
                  key={item}
                  label={item}
                  checked={answers.work_needed.includes(item)}
                  onToggle={() => toggleWork(item)}
                />
              ))}
            </div>
          </div>

          {system.finalQuestion &&
            (systemTab === "electrical" ? (
              <div className="flex flex-col gap-4 rounded-[8px] bg-[#F8FAFC] p-5">
                <Question>{system.finalQuestion}</Question>
                <Segmented
                  tone="soft"
                  options={system.finalOptions}
                  value={answers.final_answer}
                  onChange={(v) => setAnswers({ final_answer: v })}
                />
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <Question>{system.finalQuestion}</Question>
                <Segmented
                  options={system.finalOptions}
                  value={answers.final_answer}
                  onChange={(v) => setAnswers({ final_answer: v })}
                />
              </div>
            ))}

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            {prev ? (
              <SecondaryButton onClick={() => goTab(prev.key)}>Back to {prev.label.split(" /")[0]}</SecondaryButton>
            ) : (
              <p className="text-[14px] text-[#475569]">
                {answers.condition ? `✓ ${system.label} parameters recorded.` : ""}
              </p>
            )}
            {next ? (
              <PrimaryButton onClick={() => goTab(next.key)}>Continue to {next.label.split(" /")[0]}</PrimaryButton>
            ) : (
              <PrimaryButton onClick={onComplete} icon={null}>
                Save &amp; Complete Infrastructure Audit
              </PrimaryButton>
            )}
          </div>
        </div>
      </StepCard>
    </div>
  );
}
