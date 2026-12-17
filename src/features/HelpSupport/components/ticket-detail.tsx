"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { ArrowRight, CircleCheck, MessageSquareMore, Paperclip, X } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { addFiles, formatFileSize } from "../api/support.api";
import { useTicket } from "../hooks/use-support";
import type { TicketMessage } from "../types/support.types";
import { ATTACHMENT_TYPES, Breadcrumb, Pill, statusTone, supportButton } from "./support-ui";

const card = "rounded-[12px] bg-white p-4";

export function TicketDetail({ ticketId, onBack }: { ticketId: string; onBack: () => void }) {
  const { query, reply, resolve } = useTicket(ticketId);
  const ticket = query.data;

  if (!ticket) {
    return (
      <div className="flex flex-col gap-4">
        <Breadcrumb current="Support Request" onBack={onBack} />
        <p className={`${card} py-16 text-center text-[14px] text-[#475569]`}>
          {query.isLoading ? "Loading your request..." : query.error?.message || "This request was not found."}
        </p>
      </div>
    );
  }

  const facts = [
    { label: "Submitted By", value: ticket.submittedBy, note: ticket.submittedEmail },
    { label: "Created On", value: ticket.createdOn },
    { label: "Assigned Agent", value: ticket.assignedAgent },
    { label: "Related Project", value: ticket.project },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-[4px] bg-white/60 px-4 py-2">
        <Breadcrumb current={`#${ticket.ticketNumber}`} onBack={onBack} />
      </div>

      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <Pill className="bg-[#F0F9FF] text-[12px] font-medium text-[#3157D5]">#{ticket.ticketNumber}</Pill>
            <Pill className={cn("text-[12px] font-medium", statusTone(ticket.status))}>
              <span className="h-2.5 w-2.5 rounded-full bg-current" />
              {ticket.status}
            </Pill>
            <Pill className="bg-[#CBD5E1] text-[14px] text-[#475569]">{ticket.topic}</Pill>
            <Pill className="bg-[#CBD5E1] text-[14px] text-[#475569]">{ticket.priority}</Pill>
          </div>
          {ticket.status !== "Resolved" && (
            <button
              type="button"
              disabled={resolve.isPending}
              onClick={() => resolve.mutate()}
              className="inline-flex h-[50px] cursor-pointer items-center gap-2.5 rounded-[2px] bg-[#F0FDF4] px-8 text-[16px] font-medium text-[#16A34A] transition hover:bg-[#DCFCE7] disabled:opacity-60"
            >
              <CircleCheck className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
              Mark as Resolved
            </button>
          )}
        </div>
        <h2 className="mt-4 break-words border-b border-[#CBD5E1] pb-4 text-[20px] font-bold leading-[1.22] text-[#0F172A]">
          {ticket.subject}
        </h2>
        <dl className="grid grid-cols-1 gap-6 px-2.5 pb-2 pt-6 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.label} className="min-w-0">
              <dt className="text-[12px] font-medium text-[#475569]">{fact.label}</dt>
              <dd className="mt-2 break-words text-[16px] font-medium leading-[1.22] text-[#0F172A]">{fact.value}</dd>
              {fact.note && <dd className="mt-2 truncate text-[12px] text-[#64748B]">{fact.note}</dd>}
            </div>
          ))}
        </dl>
      </section>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-4">
          {ticket.messages.map((message) => (
            <MessageCard key={message.id} message={message} />
          ))}
          <ReplyForm
            isClosed={ticket.isClosed}
            isSending={reply.isPending}
            onSend={(message, files) => reply.mutateAsync({ message, files })}
          />
        </div>

        <aside className={`${card} flex flex-col gap-4`}>
          <div className="border-b border-[#CBD5E1] pb-4">
            <h3 className="text-[20px] font-semibold leading-[1.22] text-[#475569]">Request Information</h3>
            <p className="mt-2 text-[16px] leading-[1.22] text-[#475569]">
              You are viewing your active support inquiry. Updates and responses from our staff appear here in real-time.
            </p>
          </div>
          <div>
            <h3 className="text-[20px] font-semibold leading-[1.22] text-[#0F172A]">Need to add more details?</h3>
            <p className="mt-2 text-[16px] leading-[1.22] text-[#475569]">
              Use the reply form to submit screenshots or clarify your inquiry.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function MessageCard({ message }: { message: TicketMessage }) {
  return (
    <article className={card}>
      <header className="flex items-center gap-2 border-b border-[#CBD5E1] pb-4">
        <span
          aria-hidden="true"
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[14px] font-semibold text-white",
            message.isSupport ? "bg-[#2563EB]" : "bg-[#0F172A]",
          )}
        >
          {message.initials}
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[20px] font-bold leading-[1.22] text-[#0F172A]">{message.author}</span>
            <Pill
              className={cn(
                "text-[14px]",
                message.isSupport ? "bg-[#DBEAFE] text-[#2563EB]" : "bg-[#CBD5E1] text-[#475569]",
              )}
            >
              {message.role}
            </Pill>
          </div>
          <p className="mt-1 text-[12px] text-[#475569]">{message.timestamp}</p>
        </div>
      </header>
      <p className="whitespace-pre-wrap break-words pt-4 text-[16px] leading-[1.25] text-[#475569]">{message.content}</p>
      {message.attachments.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {message.attachments.map((file) => (
            <li key={file.url} className="min-w-0">
              <a
                href={file.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-w-0 items-center gap-2 rounded-[4px] border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#2563EB] transition hover:bg-[#EFF6FF]"
              >
                <Paperclip className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{file.name}</span>
                {file.size > 0 && (
                  <span className="shrink-0 text-[12px] text-[#64748B]">{formatFileSize(file.size)}</span>
                )}
              </a>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

function ReplyForm({
  isClosed,
  isSending,
  onSend,
}: {
  isClosed: boolean;
  isSending: boolean;
  onSend: (message: string, files: File[]) => Promise<unknown>;
}) {
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState<File[]>([]);

  const pick = (event: ChangeEvent<HTMLInputElement>) => {
    const result = addFiles(files, Array.from(event.target.files ?? []));
    event.target.value = "";
    setFiles(result.files);
    if (result.problem) toast.error(result.problem);
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!message.trim()) return void toast.error("Write your reply first.");
    try {
      await onSend(message.trim(), files);
      setMessage("");
      setFiles([]);
    } catch {
      // The hook shows the error; keep the text so it can be sent again.
    }
  };

  return (
    <form onSubmit={submit} className={`${card} flex flex-col gap-4`}>
      <h3 className="flex items-center gap-2 border-b border-[#CBD5E1] pb-4 text-[20px] font-bold text-[#0F172A]">
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#475569] text-[#475569]">
          <MessageSquareMore className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
        </span>
        Post a Reply
      </h3>
      <textarea
        value={message}
        disabled={isClosed}
        aria-label="Your reply"
        onChange={(event) => setMessage(event.target.value)}
        placeholder={
          isClosed
            ? "This request is closed. Submit a new one if you still need help."
            : "Please describe what happened, the steps to reproduce, or the specific question you have regarding the data..."
        }
        className="min-h-[114px] w-full resize-y rounded-[4px] border border-[#64748B] bg-white p-4 text-[14px] font-medium text-[#0F172A] outline-none transition placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] disabled:bg-[#F8FAFC]"
      />
      {files.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${index}`}
              className="flex min-w-0 items-center gap-2 rounded-[4px] border border-[#CBD5E1] px-3 py-2 text-[14px] text-[#475569]"
            >
              <span className="truncate">{file.name}</span>
              <button
                type="button"
                aria-label={`Remove ${file.name}`}
                onClick={() => setFiles(files.filter((_, position) => position !== index))}
                className="cursor-pointer text-[#DC2626]"
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <label
          className={cn(
            "flex items-center gap-2 rounded-[4px] text-[16px] text-[#475569] focus-within:ring-2 focus-within:ring-[#2563EB]",
            isClosed ? "opacity-50" : "cursor-pointer hover:text-[#0F172A]",
          )}
        >
          <Paperclip className="h-6 w-6" strokeWidth={1.6} aria-hidden="true" />
          Attach file
          <input type="file" multiple accept={ATTACHMENT_TYPES} disabled={isClosed} onChange={pick} className="sr-only" />
        </label>
        <button type="submit" disabled={isClosed || isSending} className={supportButton}>
          {isSending ? "Sending..." : "Submit Report"}
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
