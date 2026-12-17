import { Suspense } from "react";

import { PaymentResult } from "@/features/Credit/components/payment-result";

export default function PaymentSuccessPage() {
  return (
    <Suspense>
      <PaymentResult status="success" />
    </Suspense>
  );
}
