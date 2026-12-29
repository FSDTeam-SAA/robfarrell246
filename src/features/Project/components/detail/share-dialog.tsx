"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Check, Copy, Link2, Link2Off, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import { formatDate } from "@/lib/format";
import { createShareLink, removeShareLink } from "../../api/project.api";
import { ActionButton } from "./analysis-ui";

/** Public read-only report link: nothing is public until "Create Link" is pressed. */
export function ShareDialog({ projectId, onClose }: { projectId: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);

  const create = useMutation({
    mutationFn: () => createShareLink(projectId),
    onError: (error: Error) => toast.error(error.message || "Could not create the link."),
  });
  const remove = useMutation({
    mutationFn: () => removeShareLink(projectId),
    onSuccess: () => {
      toast.success("The link is turned off.");
      onClose();
    },
    onError: (error: Error) => toast.error(error.message || "Could not turn off the link."),
  });

  const url = create.data ? `${window.location.origin}/share/${create.data.token}` : "";
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Could not copy. Select the link and copy it by hand.");
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[560px] rounded-[8px]">
        <h2 className="text-[20px] font-bold text-[#0F172A]">Share Brief</h2>
        <p className="mt-2 text-[14px] leading-snug text-[#475569]">
          Anyone with the link can read the latest report for 30 days, without an account. Your email, landlord
          notes and AI instructions are not shown.
        </p>

        {create.data ? (
          <>
            <div className="mt-5 flex gap-2">
              <input
                readOnly
                value={url}
                aria-label="Report link"
                onFocus={(event) => event.target.select()}
                className="h-[50px] min-w-0 flex-1 rounded-[4px] border border-[#CBD5E1] px-3 text-[14px] text-[#0F172A] outline-none focus-visible:border-[#2563EB]"
              />
              <ActionButton tone="primary" onClick={copy} className="px-5 2xl:px-5">
                {copied ? <Check className="size-5" /> : <Copy className="size-5" />} {copied ? "Copied" : "Copy"}
              </ActionButton>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[14px] text-[#475569]">Works until {formatDate(create.data.expiresAt)}</p>
              <button
                type="button"
                onClick={() => remove.mutate()}
                disabled={remove.isPending}
                className="inline-flex cursor-pointer items-center gap-2 text-[14px] font-medium text-[#DC2626] hover:underline disabled:opacity-60"
              >
                <Link2Off className="size-4" aria-hidden /> Turn Off Link
              </button>
            </div>
          </>
        ) : (
          <div className="mt-6 flex justify-end gap-3">
            <ActionButton onClick={onClose}>Cancel</ActionButton>
            <ActionButton tone="primary" onClick={() => create.mutate()} disabled={create.isPending}>
              {create.isPending ? <Loader2 className="size-5 animate-spin" /> : <Link2 className="size-5" />}
              Create Link
            </ActionButton>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
