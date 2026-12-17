"use client";

import { useState, type ChangeEvent, type DragEvent, type FormEvent, type ReactNode } from "react";
import { ArrowRight, ChevronDown, CloudUpload } from "lucide-react";
import { toast } from "sonner";

import { toProjectItem } from "@/features/Project/api/project.api";
import { useUserAnalyses } from "@/features/Project/hooks/use-projects";
import { cn } from "@/lib/utils";
import { addFiles, TOPIC_OPTIONS } from "../api/support.api";
import { useCreateTicket } from "../hooks/use-support";
import type { BackendTicketPriority, BackendTicketTopic } from "../types/support.types";
import { ATTACHMENT_TYPES, Breadcrumb, FileRow, supportButton } from "./support-ui";

const PRIORITIES: { value: BackendTicketPriority; label: string; text: string }[] = [
  { value: "LOW", label: "Low", text: "General question or feature idea" },
  { value: "NORMAL", label: "Normal", text: "Standard support or inquiry" },
  { value: "HIGH", label: "High", text: "Impacting client deal or export" },
];

const label = "text-[16px] leading-[1.22] text-[#0F172A]";
const input =
  "w-full rounded-[4px] border border-[#64748B] bg-white px-4 text-[14px] font-medium text-[#0F172A] outline-none transition placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]";

interface NewRequestFormProps {
  onBack: () => void;
  onCreated: (ticketId: string) => void;
}

export function NewRequestForm({ onBack, onCreated }: NewRequestFormProps) {
  const create = useCreateTicket(onCreated);
  const projects = (useUserAnalyses().data?.items ?? []).map(toProjectItem);
  const [topic, setTopic] = useState<BackendTicketTopic>("ANALYSIS");
  const [project, setProject] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<BackendTicketPriority>("NORMAL");
  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const add = (picked: File[]) => {
    const result = addFiles(files, picked);
    setFiles(result.files);
    if (result.problem) toast.error(result.problem);
  };
  const pick = (event: ChangeEvent<HTMLInputElement>) => {
    add(Array.from(event.target.files ?? []));
    event.target.value = "";
  };
  const drop = (event: DragEvent) => {
    event.preventDefault();
    setIsDragging(false);
    add(Array.from(event.dataTransfer.files));
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!subject.trim() || !description.trim()) return void toast.error("Fill in the subject and the description.");
    create.mutate({
      topic,
      project: project || undefined,
      subject: subject.trim(),
      description: description.trim(),
      priority,
      files,
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[4px] border border-[#CBD5E1] bg-white px-4 py-5 sm:px-6">
        <Breadcrumb current="Submit Support Request" onBack={onBack} />
        <div className="flex flex-wrap gap-4">
          <button
            type="button"
            onClick={onBack}
            className="h-[52px] cursor-pointer rounded-[2px] bg-[#F8FAFC] px-8 text-[16px] font-medium text-[#475569] transition hover:bg-[#F1F5F9]"
          >
            Cancel
          </button>
          <button type="submit" disabled={create.isPending} className={supportButton}>
            {create.isPending ? "Sending..." : "Submit Report"}
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <section className="rounded-[4px] border border-[#CBD5E1] bg-white">
        <div className="border-b border-[#CBD5E1] px-5 py-[18px]">
          <h2 className="text-[18px] font-semibold leading-[1.22] text-[#0F172A]">Submit a Support Request</h2>
          <p className="mt-1 text-[14px] leading-[1.22] text-[#475569]">
            Our support team is here to assist with feasibility analyses, Fit Scores, reports, and platform technical
            inquiries.
          </p>
        </div>

        <div className="flex flex-col gap-4 p-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="flex min-w-0 flex-col gap-2">
              <span className={label}>Topic</span>
              <Select value={topic} onChange={(value) => setTopic(value as BackendTicketTopic)}>
                {TOPIC_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </label>
            <label className="flex min-w-0 flex-col gap-2">
              <span className={label}>Related Project (Optional)</span>
              <Select value={project} onChange={setProject}>
                <option value="">None / General Inquiry</option>
                {projects.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.code})
                  </option>
                ))}
              </Select>
              <span className="text-[12px] leading-[1.22] text-[#64748B]">
                Linking your project tells our support engineers which property to look at.
              </span>
            </label>
          </div>

          <label className="flex flex-col gap-2">
            <span className={label}>Subject</span>
            <input
              required
              maxLength={200}
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              placeholder="e.g., Report PDF export page break issue on Competition Map"
              className={cn(input, "h-[50px]")}
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className={label}>Description</span>
            <textarea
              required
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Please describe what happened, the steps to reproduce, or the specific question you have regarding the data..."
              className={cn(input, "min-h-[154px] resize-y py-4")}
            />
          </label>

          <fieldset>
            <legend className={cn(label, "mb-2")}>Impact Priority Level</legend>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {PRIORITIES.map((option) => (
                <label
                  key={option.value}
                  className={cn(
                    "flex cursor-pointer flex-col gap-2 rounded-[4px] p-[18px] ring-inset transition has-focus-visible:ring-[#2563EB]",
                    priority === option.value
                      ? "bg-[#F1F5F9] ring-2 ring-[#0F172A]"
                      : "bg-white ring-1 ring-[#94A3B8] hover:bg-[#F8FAFC]",
                  )}
                >
                  <input
                    type="radio"
                    name="priority"
                    value={option.value}
                    checked={priority === option.value}
                    onChange={() => setPriority(option.value)}
                    className="sr-only"
                  />
                  <span className="text-[16px] font-semibold leading-[1.22] text-[#0F172A]">{option.label}</span>
                  <span className="text-[12px] leading-[1.22] text-[#475569]">{option.text}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <p className="text-[18px] font-semibold leading-[1.22] text-[#0F172A]">
            Attachments (Screenshots, exported PDFs up to 10MB)
          </p>
          <label
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={drop}
            className={cn(
              "flex cursor-pointer flex-col items-center gap-2 rounded-[8px] border border-dashed px-4 py-6 text-center transition focus-within:border-[#2563EB]",
              isDragging ? "border-[#2563EB] bg-[#EFF6FF]" : "border-[#94A3B8] bg-[#F8FAFC] hover:border-[#2563EB]",
            )}
          >
            <CloudUpload className="h-10 w-10 text-[#475569]" strokeWidth={1.2} aria-hidden="true" />
            <span className="text-[20px] font-semibold leading-[1.22] text-[#0F172A]">Upload files or drag and drop</span>
            <span className="text-[12px] text-[#475569]">JPG, PNG or PDF, up to 10MB each, 5 files at most</span>
            <input type="file" multiple accept={ATTACHMENT_TYPES} onChange={pick} className="sr-only" />
          </label>
          {files.map((file, index) => (
            <FileRow
              key={`${file.name}-${index}`}
              file={file}
              onRemove={() => setFiles(files.filter((_, position) => position !== index))}
            />
          ))}
        </div>
      </section>
    </form>
  );
}

function Select({
  value,
  onChange,
  children,
}: {
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <span className="relative">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(input, "h-[50px] cursor-pointer appearance-none pr-11")}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#475569]"
        aria-hidden="true"
      />
    </span>
  );
}
