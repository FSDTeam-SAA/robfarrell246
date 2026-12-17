import { Suspense } from "react";

import { SettingsView } from "@/features/Settings";

export default function SettingsPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <SettingsView />
    </Suspense>
  );
}
