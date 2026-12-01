"use client";

import React, { Suspense } from "react";
import { useSupport } from "../hooks/use-support";
import TicketDetail from "./ticket-detail";
import SupportTicketTable from "./support-ticket-table";
import { NewTicketModal } from "./new-ticket-modal";

function HelpSupportContent() {
  const {
    selectedTicketId,
    setSelectedTicketId,
    activeTicket,
    isTicketLoading,
    ticketError,
    ticketSummaries,
    isTicketsLoading,
    ticketsError,
    refetchTickets,
    isCreatingTicket,
    isReplying,
    handleReply,
    isNewTicketOpen,
    setIsNewTicketOpen,
    newSubject,
    setNewSubject,
    newProject,
    setNewProject,
    newTopic,
    setNewTopic,
    newDescription,
    setNewDescription,
    handleCreateTicket,
  } = useSupport();

  if (selectedTicketId) {
    if (!activeTicket) {
      return (
        <div className="p-8 text-center text-slate-500 font-['Montserrat']">
          {isTicketLoading ? (
            "Loading ticket..."
          ) : (
            <>
              {ticketError || "Ticket not found."}{" "}
              <button
                type="button"
                onClick={() => setSelectedTicketId(null)}
                className="text-[#2563eb] underline cursor-pointer"
              >
                Back to tickets
              </button>
            </>
          )}
        </div>
      );
    }
    return (
      <TicketDetail
        ticket={activeTicket}
        onBack={() => setSelectedTicketId(null)}
        onReply={handleReply}
        isReplying={isReplying}
      />
    );
  }

  return (
    <>
      <SupportTicketTable
        tickets={ticketSummaries}
        onSelectTicket={(id) => setSelectedTicketId(id)}
        onOpenNewTicketModal={() => setIsNewTicketOpen(true)}
        isLoading={isTicketsLoading}
        errorMessage={ticketsError}
        onRetry={() => refetchTickets()}
      />

      <NewTicketModal
        isOpen={isNewTicketOpen}
        onOpenChange={setIsNewTicketOpen}
        subject={newSubject}
        setSubject={setNewSubject}
        project={newProject}
        setProject={setNewProject}
        topic={newTopic}
        setTopic={setNewTopic}
        description={newDescription}
        setDescription={setNewDescription}
        onSubmit={handleCreateTicket}
        isSubmitting={isCreatingTicket}
      />
    </>
  );
}

export function HelpSupportView() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-slate-500 font-['Montserrat']">
          Loading Support Portal...
        </div>
      }
    >
      <HelpSupportContent />
    </Suspense>
  );
}
