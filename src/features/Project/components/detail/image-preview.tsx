"use client";

import { Dialog, DialogContent } from "@/components/ui/dialog";

export function ImagePreview({ src, alt, onClose }: { src: string | null; alt: string; onClose: () => void }) {
  return (
    <Dialog open={!!src} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[1300px] rounded-[4px] p-6 pt-14">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {src && <img src={src} alt={alt} className="max-h-[78vh] w-full object-contain" />}
      </DialogContent>
    </Dialog>
  );
}
