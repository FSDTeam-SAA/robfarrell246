"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { queryKeys } from "@/lib/query-keys";
import {
  createTicket,
  fetchMyTickets,
  fetchTicket,
  replyToTicket,
  resolveTicket,
  toTicketData,
  toTicketSummary,
} from "../api/support.api";
import type { TicketDto } from "../types/support.types";

const summaries = (tickets: TicketDto[]) => tickets.map(toTicketSummary);

export function useTickets() {
  return useQuery({ queryKey: queryKeys.tickets, queryFn: fetchMyTickets, select: summaries });
}

export function useCreateTicket(onCreated: (id: string) => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createTicket,
    onSuccess: (ticket) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.tickets });
      toast.success(`Support request ${ticket.ticketNumber} was sent.`);
      onCreated(ticket._id);
    },
    onError: (error: Error) => toast.error(error.message || "Failed to send your request."),
  });
}

export function useTicket(id: string) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: queryKeys.ticket(id),
    queryFn: () => fetchTicket(id),
    select: toTicketData,
    // New answers show up while the page is open.
    refetchInterval: 30_000,
  });
  // Also refreshes this ticket: its key sits under "support-tickets".
  const refresh = () => queryClient.invalidateQueries({ queryKey: queryKeys.tickets });

  const reply = useMutation({
    mutationFn: ({ message, files }: { message: string; files: File[] }) => replyToTicket(id, message, files),
    onSuccess: () => {
      toast.success("Your reply was sent.");
      return refresh();
    },
    onError: (error: Error) => toast.error(error.message || "Failed to send your reply."),
  });
  const resolve = useMutation({
    mutationFn: () => resolveTicket(id),
    onSuccess: () => {
      toast.success("Marked as resolved.");
      return refresh();
    },
    onError: (error: Error) => toast.error(error.message || "Could not mark it as resolved."),
  });

  return { query, reply, resolve };
}
