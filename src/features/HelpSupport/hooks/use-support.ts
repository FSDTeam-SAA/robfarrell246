"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createTicket,
  fetchMyTickets,
  fetchTicket,
  replyToTicket,
  toTicketData,
  toTicketSummary,
} from "../api/support.api";
import { BackendTicketTopic } from "../types/support.types";
import { queryKeys } from "@/lib/query-keys";

export function useSupport() {
  const searchParams = useSearchParams();
  const queryTicketId = searchParams.get("id");
  const queryClient = useQueryClient();

  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(
    queryTicketId || null
  );

  // New ticket modal state
  const [isNewTicketOpen, setIsNewTicketOpen] = useState(false);
  const [newSubject, setNewSubject] = useState("");
  const [newProject, setNewProject] = useState("");
  const [newTopic, setNewTopic] = useState<BackendTicketTopic>("REPORT_EXPORT");
  const [newDescription, setNewDescription] = useState("");

  const ticketsQuery = useQuery({
    queryKey: queryKeys.tickets,
    queryFn: fetchMyTickets,
  });

  const ticketQuery = useQuery({
    queryKey: queryKeys.ticket(selectedTicketId ?? ""),
    queryFn: () => fetchTicket(selectedTicketId as string),
    enabled: !!selectedTicketId,
  });

  const ticketSummaries = useMemo(
    () => (ticketsQuery.data ?? []).map(toTicketSummary),
    [ticketsQuery.data]
  );

  const activeTicket = useMemo(
    () => (ticketQuery.data ? toTicketData(ticketQuery.data) : null),
    [ticketQuery.data]
  );

  const createMutation = useMutation({
    mutationFn: createTicket,
    onSuccess: (ticket) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tickets });
      toast.success(`Ticket ${ticket.ticketNumber} created successfully!`);
      setIsNewTicketOpen(false);
      setNewSubject("");
      setNewProject("");
      setNewDescription("");
      setSelectedTicketId(ticket._id);
    },
    onError: (error: Error) => toast.error(error.message || "Failed to create ticket."),
  });

  const replyMutation = useMutation({
    mutationFn: ({ id, message }: { id: string; message: string }) =>
      replyToTicket(id, message),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.ticket(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.tickets });
      toast.success("Reply submitted successfully!");
    },
    onError: (error: Error) => toast.error(error.message || "Failed to send reply."),
  });

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim()) return;
    const projectNote = newProject.trim() ? `Project: ${newProject.trim()}\n\n` : "";
    createMutation.mutate({
      topic: newTopic,
      customTopic: newTopic === "OTHERS" ? "Other Inquiry" : undefined,
      subject: newSubject.trim(),
      description: `${projectNote}${newDescription.trim() || newSubject.trim()}`,
      priority: "NORMAL",
    });
  };

  const handleReply = (message: string) => {
    if (!selectedTicketId) return;
    return replyMutation.mutateAsync({ id: selectedTicketId, message });
  };

  return {
    selectedTicketId,
    setSelectedTicketId,
    activeTicket,
    isTicketLoading: ticketQuery.isLoading,
    ticketError: ticketQuery.isError ? (ticketQuery.error as Error).message : null,
    ticketSummaries,
    isTicketsLoading: ticketsQuery.isLoading,
    ticketsError: ticketsQuery.isError ? (ticketsQuery.error as Error).message : null,
    refetchTickets: ticketsQuery.refetch,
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
    isCreatingTicket: createMutation.isPending,
    isReplying: replyMutation.isPending,
    handleReply,
    handleCreateTicket,
  };
}
