"use client";

import { AnalysisForm } from "./analysis-form";
import { useAnalysis } from "../hooks/use-analysis";

export function NewAnalysisView() {
  const { form, setForm, creditBalance, isSubmitting, handleSubmit } = useAnalysis();

  return (
    <section className="flex flex-col gap-6">
      <AnalysisForm
        form={form}
        setForm={setForm}
        creditBalance={creditBalance}
        isSubmitting={isSubmitting}
        onSubmit={handleSubmit}
      />
    </section>
  );
}
