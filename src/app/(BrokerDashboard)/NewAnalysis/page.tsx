import { Suspense } from "react";
import { NewAnalysisView } from "@/features/NewAnalysis";

export default function NewAnalysisPage() {
  // The wizard reads ?id= / ?run= with useSearchParams, which needs a Suspense boundary.
  return (
    <Suspense fallback={null}>
      <NewAnalysisView />
    </Suspense>
  );
}
