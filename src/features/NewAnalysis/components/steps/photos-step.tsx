"use client";

import { DragEvent, useEffect, useRef, useState } from "react";
import { CloudUpload, Trash2, X, XCircle } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import type { UploadedAsset } from "../../types/analysis.types";
import type { StepProps } from "./step-props";
import { Divider, StepCard, StepCardBody, StepCardHeader } from "../wizard-ui";

/** Same limits as the upload API. */
const MB = 1024 * 1024;
const MAX_PHOTO_MB = 20;
const MAX_PLAN_MB = 25;
const MAX_ADDITIONAL = 10;
const IMAGE_TYPES = ["image/jpeg", "image/png"];
const PLAN_ACCEPT = ".pdf,.png,.jpg,.jpeg,.dwg,.dxf";

function toAssets(files: FileList | File[], accept: (file: File) => boolean, maxMb: number): UploadedAsset[] {
  const out: UploadedAsset[] = [];
  for (const file of Array.from(files)) {
    if (!accept(file)) {
      toast.error(`${file.name}: unsupported file type.`);
      continue;
    }
    if (file.size > maxMb * MB) {
      toast.error(`${file.name} is larger than ${maxMb}MB.`);
      continue;
    }
    out.push({
      id: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
      name: file.name,
      size: file.size,
      url: URL.createObjectURL(file),
      file,
    });
  }
  return out;
}

/** Frees a local preview; stored files have nothing to free. */
const release = (asset: UploadedAsset) => {
  if (asset.file) URL.revokeObjectURL(asset.url);
};

const isImage = (file: File) => IMAGE_TYPES.includes(file.type);
const isPlan = (file: File) => isImage(file) || /\.(pdf|dwg|dxf)$/i.test(file.name);

function formatSize(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function DropZone({
  onFiles,
  multiple,
  accept,
  hint,
  className,
}: {
  onFiles: (files: FileList) => void;
  multiple?: boolean;
  accept: string;
  hint: string;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files);
  };

  return (
    <button
      type="button"
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={cn(
        "flex w-full flex-col items-center justify-center gap-3 rounded-[8px] border border-dashed px-6 py-10 transition",
        dragging ? "border-[#2563EB] bg-[#EFF6FF]" : "border-[#94A3B8] bg-white/40 hover:bg-white",
        className,
      )}
    >
      <CloudUpload className="size-9 text-[#475569]" strokeWidth={1.5} />
      <span className="text-[18px] font-semibold text-[#0F172A]">Upload files or drag and drop</span>
      <span className="text-[12px] text-[#475569]">{hint}</span>
      <input
        ref={inputRef}
        type="file"
        hidden
        multiple={multiple}
        accept={accept}
        onChange={(e) => {
          if (e.target.files?.length) onFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </button>
  );
}

function Thumbnails({
  items,
  onRemove,
  onOpen,
}: {
  items: UploadedAsset[];
  onRemove: (id: string) => void;
  onOpen: (asset: UploadedAsset) => void;
}) {
  if (!items.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <div key={item.id} className="relative size-[84px] overflow-hidden rounded-[4px] border border-[#CBD5E1]">
          <button type="button" onClick={() => onOpen(item)} className="size-full cursor-zoom-in">
            {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
            <img src={item.url} alt={item.name} className="size-full object-cover" />
          </button>
          <button
            type="button"
            aria-label={`Remove ${item.name}`}
            onClick={() => onRemove(item.id)}
            className="absolute right-1 top-1 rounded-full bg-white/80 text-[#475569] hover:text-[#DC2626]"
          >
            <XCircle className="size-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

export function ImagePreviewModal({ asset, onClose }: { asset: UploadedAsset | null; onClose: () => void }) {
  useEffect(() => {
    if (!asset) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [asset, onClose]);

  if (!asset) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-[#0F172A]/40 backdrop-blur-[6px]" onClick={onClose} />
      <div className="relative z-10 flex max-h-[92vh] w-full max-w-[1300px] flex-col gap-6 rounded-[4px] bg-white p-12">
        <div className="flex items-center justify-between gap-4">
          <h3 className="truncate text-[24px] font-semibold text-[#0F172A]">{asset.name}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="flex size-8 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#0F172A] text-[#0F172A] hover:bg-[#F1F5F9]"
          >
            <X className="size-4" />
          </button>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
        <img src={asset.url} alt={asset.name} className="max-h-[75vh] w-full object-contain" />
      </div>
    </div>
  );
}

export function PhotosStep({ form, update }: StepProps) {
  const [preview, setPreview] = useState<UploadedAsset | null>(null);

  const remove = (key: "mainPhotos" | "additionalPhotos" | "floorPlans", id: string) => {
    form[key].filter((a) => a.id === id).forEach(release);
    update({ [key]: form[key].filter((a) => a.id !== id) });
  };

  const setMain = (files: FileList) => {
    const [first] = toAssets(files, isImage, MAX_PHOTO_MB);
    if (!first) return;
    form.mainPhotos.forEach(release);
    update({ mainPhotos: [first] });
  };

  const addAdditional = (files: FileList) => {
    const assets = [...form.additionalPhotos, ...toAssets(files, isImage, MAX_PHOTO_MB)];
    if (assets.length > MAX_ADDITIONAL) toast.error(`Up to ${MAX_ADDITIONAL} additional photos can be added.`);
    assets.slice(MAX_ADDITIONAL).forEach(release);
    update({ additionalPhotos: assets.slice(0, MAX_ADDITIONAL) });
  };

  const setPlan = (files: FileList) => {
    const [first] = toAssets(files, isPlan, MAX_PLAN_MB);
    if (!first) return;
    form.floorPlans.forEach(release);
    update({ floorPlans: [first] });
  };

  const plan = form.floorPlans[0];

  return (
    <>
      <StepCard>
        <StepCardHeader
          title="Step 3 — Property Photos & Floor Plan"
          description="Upload existing property imagery and architectural floor plans for AI transformation."
        />
        <StepCardBody>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-4">
              <p className="text-[16px] font-semibold text-[#0F172A]">Property Upload main photo (JPG, PNG)</p>
              <DropZone
                onFiles={setMain}
                accept="image/jpeg,image/png"
                hint={`Supports high-res JPG, PNG up to ${MAX_PHOTO_MB}MB each`}
                className="min-h-[270px]"
              />
              <Thumbnails
                items={form.mainPhotos}
                onRemove={(id) => remove("mainPhotos", id)}
                onOpen={setPreview}
              />
            </div>
            <div className="flex flex-col gap-4">
              <p className="text-[16px] font-semibold text-[#0F172A]">Upload Additional Photos (Optional)</p>
              <DropZone
                onFiles={addAdditional}
                multiple
                accept="image/jpeg,image/png"
                hint={`Supports high-res JPG, PNG up to ${MAX_PHOTO_MB}MB each`}
                className="min-h-[270px]"
              />
              <Thumbnails
                items={form.additionalPhotos}
                onRemove={(id) => remove("additionalPhotos", id)}
                onOpen={setPreview}
              />
            </div>
          </div>

          <Divider />

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <p className="text-[16px] font-semibold text-[#0F172A]">Architectural Floor Plan (Optional)</p>
              <p className="text-[14px] text-[#475569]">CAD/PDF/Image plans improve zoning and fixture spatial accuracy.</p>
            </div>
            <span className="rounded-[2px] bg-[#F1F5F9] px-8 py-3 text-[16px] font-medium text-[#64748B]">Optional</span>
          </div>

          <DropZone
            onFiles={setPlan}
            accept={PLAN_ACCEPT}
            hint={`Supports PDF, DWG, DXF, JPG, PNG up to ${MAX_PLAN_MB}MB`}
            className="min-h-[270px]"
          />

          {plan && (
            <div className="flex flex-wrap items-center gap-4 rounded-[4px] border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-[4px] bg-[#FEF2F2] text-[10px] font-bold text-[#DC2626]">
                {(plan.name.split(".").pop() ?? "FILE").toUpperCase().slice(0, 4)}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="truncate text-[18px] font-semibold text-[#0F172A]">{plan.name}</p>
                <p className="text-[14px] text-[#475569]">{formatSize(plan.size)} • {plan.file ? "Ready to upload" : "Uploaded"}</p>
              </div>
              <button
                type="button"
                onClick={() => remove("floorPlans", plan.id)}
                className="inline-flex items-center gap-2 rounded-[2px] border border-[#94A3B8] bg-[#F1F5F9] px-8 py-3 text-[16px] font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
              >
                <Trash2 className="size-4" />
                Remove
              </button>
            </div>
          )}
        </StepCardBody>
      </StepCard>

      <ImagePreviewModal asset={preview} onClose={() => setPreview(null)} />
    </>
  );
}
