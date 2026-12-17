import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";

import { SharedReportView } from "@/features/Project";

// The link is the only key to this page, so keep it out of search engines and referrers.
export const metadata: Metadata = {
  title: "Feasibility Report | VisionBeforeLease",
  robots: { index: false, follow: false },
  referrer: "strict-origin",
};

async function SharedReport({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <SharedReportView token={token} />;
}

export default function SharedReportPage({ params }: { params: Promise<{ token: string }> }) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] print:min-h-0 print:bg-white">
      <header className="bg-white px-4 py-4 md:px-6 print:hidden">
        <Image
          src="/assets/images/rpt-preview-logo-wide.svg"
          alt="VisionBeforeLease"
          width={260}
          height={48}
          className="h-auto w-[220px]"
          priority
        />
      </header>
      <main className="mx-auto w-full max-w-[1640px] p-4 md:p-6 print:max-w-none print:p-0">
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <SharedReport params={params} />
        </Suspense>
      </main>
    </div>
  );
}
