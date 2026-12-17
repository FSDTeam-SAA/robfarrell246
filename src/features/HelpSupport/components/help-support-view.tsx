"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import { NewRequestForm } from "./new-request-form";
import { SupportTicketTable } from "./support-ticket-table";
import { TicketDetail } from "./ticket-detail";

function HelpSupportContent() {
  // ?id=<ticket> opens a ticket (notifications link here), ?new=1 the form, nothing the list.
  const params = useSearchParams();
  const ticketId = params.get("id");
  const open = (query: string) => {
    window.history.pushState(null, "", query || window.location.pathname);
    window.scrollTo({ top: 0 });
  };
  const openList = () => open("");

  if (ticketId) return <TicketDetail key={ticketId} ticketId={ticketId} onBack={openList} />;
  if (params.has("new")) return <NewRequestForm onBack={openList} onCreated={(id) => open(`?id=${id}`)} />;
  return <SupportTicketTable onSelectTicket={(id) => open(`?id=${id}`)} onNewRequest={() => open("?new=1")} />;
}

export function HelpSupportView() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <HelpSupportContent />
    </Suspense>
  );
}
