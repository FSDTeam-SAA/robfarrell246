import { Suspense } from "react";

import { PaymentResult } from "@/features/Credit/components/payment-result";

export default function PaymentCancelPage() {
  return (
    <Suspense>
      <PaymentResult status="cancel" />
    </Suspense>
  );
}
