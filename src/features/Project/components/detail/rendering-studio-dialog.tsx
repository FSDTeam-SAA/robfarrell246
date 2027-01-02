"use client";

import { useState } from "react";
import { Check, Loader2, Sparkles } from "lucide-react";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { Workspace, WorkspaceConcept } from "../../api/workspace.mappers";
import { ActionButton } from "./analysis-ui";

/** Pick the concept and the photos, then start one rendering job. */
export function RenderingStudioDialog({
  onClose,
  concepts,
  conceptId,
  photos,
  isBusy,
  onStart,
}: {
  onClose: () => void;
  concepts: WorkspaceConcept[];
  conceptId: string;
  photos: Workspace["photos"];
  isBusy: boolean;
  onStart: (conceptId: string, photos: Workspace["photos"]) => void;
}) {
  const [concept, setConcept] = useState(conceptId);
  const busy = isBusy || concepts.some((item) => item.conceptId === concept && item.rendering?.status === "running");
  const [chosen, setChosen] = useState<string[]>(photos[0] ? [photos[0].id] : []);

  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-[720px] overflow-y-auto rounded-[8px]">
        <h2 className="text-[20px] font-bold text-[#0F172A]">AI Rendering Studio</h2>
        <p className="mt-2 text-[14px] text-[#475569]">
          Choose a concept and the photos to transform. One photo gives you a few versions; several photos give one
          picture each. Renderings use AI credits.
        </p>

        <label className="mt-5 flex flex-col gap-2 text-[14px] font-medium text-[#0F172A]">
          Concept
          <select
            value={concept}
            onChange={(event) => setConcept(event.target.value)}
            className="h-11 rounded-[4px] border border-[#CBD5E1] bg-white px-3 text-[14px] outline-none focus-visible:border-[#2563EB]"
          >
            {concepts.map((item) => (
              <option key={item.conceptId} value={item.conceptId}>
                #{item.rank} {item.name}
              </option>
            ))}
          </select>
        </label>

        <fieldset className="mt-5">
          <legend className="text-[14px] font-medium text-[#0F172A]">Photos</legend>
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {photos.map((photo) => {
              const selected = chosen.includes(photo.id);
              return (
                <button
                  key={photo.id}
                  type="button"
                  aria-pressed={selected}
                  aria-label={`Use photo ${photo.name}`}
                  onClick={() =>
                    setChosen((ids) => (selected ? ids.filter((id) => id !== photo.id) : [...ids, photo.id]))
                  }
                  className={cn(
                    "relative aspect-[3/2] cursor-pointer overflow-hidden rounded-[8px] border-2",
                    selected ? "border-[#2563EB]" : "border-[#CBD5E1]",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.url} alt="" className="size-full object-cover" />
                  {selected && (
                    <span className="absolute right-2 top-2 flex size-6 items-center justify-center rounded-full bg-[#2563EB] text-white">
                      <Check className="size-4" aria-hidden="true" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-6 flex justify-end gap-3">
          <ActionButton onClick={onClose}>Cancel</ActionButton>
          <ActionButton
            tone="primary"
            disabled={busy || !chosen.length}
            onClick={() =>
              onStart(
                concept,
                photos.filter((photo) => chosen.includes(photo.id)),
              )
            }
          >
            {busy ? <Loader2 className="size-5 animate-spin" /> : <Sparkles className="size-5" />}
            {busy ? "Rendering..." : `Render ${chosen.length} ${chosen.length === 1 ? "Photo" : "Photos"}`}
          </ActionButton>
        </div>
      </DialogContent>
    </Dialog>
  );
}
