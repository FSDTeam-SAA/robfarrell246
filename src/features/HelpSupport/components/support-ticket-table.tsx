"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { TablePager } from "@/components/shared/table-pager";
import { cn } from "@/lib/utils";
import { useTickets } from "../hooks/use-support";
import { Pill, statusTone, supportButton } from "./support-ui";

const PAGE_SIZE = 10;
const th = "px-5 py-[18px] text-[14px] font-normal leading-[1.22] text-[#252832]";
const td = "px-5 py-[14px] text-[14px] leading-[1.22]";

interface SupportTicketTableProps {
  onSelectTicket: (id: string) => void;
  onNewRequest: () => void;
}

export function SupportTicketTable({ onSelectTicket, onNewRequest }: SupportTicketTableProps) {
  const { data: tickets = [], isLoading, isError, error, refetch } = useTickets();
  const [wantedPage, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(tickets.length / PAGE_SIZE));
  const page = Math.min(wantedPage, totalPages);
  const rows = tickets.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="flex flex-col gap-5">
      <button type="button" onClick={onNewRequest} className={`${supportButton} sm:self-end`}>
        <Plus className="h-5 w-5" aria-hidden="true" />
        Submit Support Request
      </button>

      <section className="overflow-hidden rounded-[12px] border border-[#CBD5E1] bg-white">
        <h2 className="px-5 py-[18px] text-[20px] font-semibold leading-[1.22] text-[#0F172A]">
          Recent Support Requests
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] border-collapse text-left">
            <thead>
              <tr className="bg-[#E2E8F0]">
                <th className={th}>Ticket ID</th>
                <th className={th}>Subject</th>
                <th className={th}>Topic</th>
                <th className={cn(th, "text-center")}>Status</th>
                <th className={cn(th, "text-center")}>Last Updated</th>
                <th className={cn(th, "text-center")}>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-14 text-center text-[14px] text-[#64748B]">
                    {isLoading ? (
                      "Loading your support requests..."
                    ) : isError ? (
                      <>
                        {error.message || "Failed to load your support requests."}{" "}
                        <button type="button" onClick={() => refetch()} className="cursor-pointer text-[#2563EB] underline">
                          Retry
                        </button>
                      </>
                    ) : (
                      "You have not sent any support requests yet."
                    )}
                  </td>
                </tr>
              )}
              {rows.map((ticket) => (
                <tr
                  key={ticket.id}
                  onClick={() => onSelectTicket(ticket.id)}
                  className="cursor-pointer border-b border-[#DDDDDE] transition last:border-b-0 hover:bg-[#F8FAFC]"
                >
                  <td className={cn(td, "whitespace-nowrap font-medium text-[#0F172A]")}>{ticket.ticketNumber}</td>
                  <td className={cn(td, "max-w-[280px]")}>
                    <p className="truncate font-medium text-[#0F172A]">{ticket.subject}</p>
                    <p className="mt-2 truncate text-[16px] text-[#475569]">Project: {ticket.project}</p>
                  </td>
                  <td className={td}>
                    <Pill className="bg-[#CBD5E1] text-[12px] font-medium text-[#475569]">{ticket.topic}</Pill>
                  </td>
                  <td className={cn(td, "text-center")}>
                    <Pill className={cn("text-[12px] font-medium", statusTone(ticket.status))}>{ticket.status}</Pill>
                  </td>
                  <td className={cn(td, "whitespace-nowrap text-center text-[12px] font-medium text-[#475569]")}>
                    {ticket.lastUpdated}
                  </td>
                  <td className={cn(td, "text-center")}>
                    <button
                      type="button"
                      aria-label={`View ${ticket.ticketNumber}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        onSelectTicket(ticket.id);
                      }}
                      className="cursor-pointer rounded-[6px] bg-[#FFFBEB] px-2 py-1 text-[12px] font-medium leading-none text-[#F59E0B] transition hover:bg-[#FEF3C7]"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <TablePager
          summary={`${tickets.length} ${tickets.length === 1 ? "request" : "requests"}`}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </section>
    </div>
  );
}
