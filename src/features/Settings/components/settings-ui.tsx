import type { ReactNode } from "react";

export const fieldLabel = "text-[16px] leading-[1.22] text-[#0F172A]";
export const fieldInput =
  "h-[50px] w-full rounded-[4px] border border-[#64748B] bg-white px-4 text-[14px] font-medium text-[#0F172A] outline-none transition placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] read-only:bg-[#F8FAFC] read-only:text-[#64748B]";
export const primaryButton =
  "inline-flex h-[52px] cursor-pointer items-center justify-center rounded-[2px] bg-[#2563EB] px-8 text-[16px] font-medium text-[#F8FAFC] transition hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60";

export function SettingsCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-[12px] border border-[#CBD5E1] bg-white">
      <h2 className="border-b border-[#CBD5E1] px-5 py-[18px] text-[20px] font-semibold leading-[1.22] text-[#0F172A]">
        {title}
      </h2>
      <div className="flex flex-col gap-4 p-5">{children}</div>
    </section>
  );
}

/** Grey row with a title, a line below it and an action on the right. */
export function SettingsRow({ title, text, action }: { title: string; text: ReactNode; action: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-[4px] bg-[#F1F5F9] p-4">
      <div className="flex min-w-0 flex-col gap-1.5">
        <p className="text-[18px] font-semibold leading-[1.22] text-[#475569]">{title}</p>
        <div className="text-[16px] leading-[1.22] text-[#64748B]">{text}</div>
      </div>
      {action}
    </div>
  );
}
