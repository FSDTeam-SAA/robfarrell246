"use client";

import { Loader2, MapPin, Trash2 } from "lucide-react";
import { useEffect, useRef } from "react";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { ProjectItem } from "../types/project.types";

interface DeleteProjectModalProps {
  project: ProjectItem;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

/** Asks before a project is deleted for good. Stays open while the request runs. */
export function DeleteProjectModal({ project, isDeleting, onClose, onConfirm }: DeleteProjectModalProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  // Focus starts on Cancel, so a stray Enter never deletes, and goes back when the modal closes.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    cancelRef.current?.focus();
    return () => opener?.focus?.();
  }, []);

  return (
    <Dialog open onOpenChange={(open) => !open && !isDeleting && onClose()}>
      <DialogContent
        className="max-w-[440px] rounded-[12px] border-[#E2E8F0] p-6 sm:p-7"
        overlayClassName="bg-[#0F172A]/40"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF2F2] text-[#DC2626]">
          <Trash2 className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-[20px] font-bold text-[#0F172A]">Delete this project?</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-[#475569]">
          The property details, photos and analysis results will be removed. This cannot be undone.
        </p>

        <div className="mt-5 rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] p-4">
          <p className="truncate text-[16px] font-semibold text-[#0F172A]">{project.name}</p>
          <p className="mt-1.5 flex items-center gap-2 text-[14px] text-[#475569]">
            <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{project.address}</span>
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            ref={cancelRef}
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="h-12 cursor-pointer rounded-[4px] border border-[#CBD5E1] bg-white text-[16px] font-medium text-[#334155] transition hover:bg-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-[4px] bg-[#DC2626] text-[16px] font-medium text-white transition hover:bg-[#B91C1C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isDeleting && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
            {isDeleting ? "Deleting..." : "Delete Project"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
