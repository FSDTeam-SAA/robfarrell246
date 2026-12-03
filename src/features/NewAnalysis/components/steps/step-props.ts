import type { AnalysisFormData } from "../../types/analysis.types";

export interface StepProps {
  form: AnalysisFormData;
  update: (patch: Partial<AnalysisFormData>) => void;
}
