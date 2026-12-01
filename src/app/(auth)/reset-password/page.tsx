import React, { Suspense } from "react";
import { ResetPasswordView } from "@/features/Auth";

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordView />
    </Suspense>
  );
}
