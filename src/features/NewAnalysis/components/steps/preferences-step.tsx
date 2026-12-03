"use client";

import { MapPin } from "lucide-react";

import { OPENING_TIMELINES, TENANT_QUALITY } from "../../api/analysis.options";
import type { StepProps } from "./step-props";
import { Field, SelectInput, StepCard, StepCardBody, StepCardHeader, TextArea, TextInput } from "../wizard-ui";

export function PreferencesStep({ form, update }: StepProps) {
  return (
    <StepCard>
      <StepCardHeader
        title="Step 5 — AI Analysis Preferences"
        description="Calibrate recommendation priorities, tenant quality bars, and trade area targets."
      />
      <StepCardBody>
        <div className="flex flex-col gap-4 md:flex-row">
          <Field label="Desired Opening Timeline">
            <SelectInput
              value={form.openingTimeline}
              onChange={(v) => update({ openingTimeline: v })}
              options={OPENING_TIMELINES}
              placeholder="3 - 6 Months"
            />
          </Field>
          <Field label="Preferred Tenant Quality / Profile">
            <SelectInput
              value={form.tenantQuality}
              onChange={(v) => update({ tenantQuality: v })}
              options={TENANT_QUALITY}
              placeholder="Institutional Corporate Tenants"
            />
          </Field>
        </div>

        <Field label="Business Categories to Prioritize">
          <TextInput
            value={form.businessCategories}
            onChange={(v) => update({ businessCategories: v })}
            placeholder="High foot-traffic experiential retail or chef-driven fast casual"
            icon={<MapPin className="size-4" />}
          />
        </Field>

        <Field label="Additional Analysis Instructions for AI">
          <TextArea
            value={form.aiInstructions}
            onChange={(v) => update({ aiInstructions: v })}
            placeholder="Highlight daytime spending gaps within 1 mile radius and maximize patio conversion."
            rows={4}
          />
        </Field>
      </StepCardBody>
    </StepCard>
  );
}
