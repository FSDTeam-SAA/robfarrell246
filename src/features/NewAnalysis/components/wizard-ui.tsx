"use client";

import { ReactNode } from "react";
import { ArrowRight, Check, ChevronDown, ChevronsUpDown } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Option } from "../api/analysis.options";

/* Figma tokens: text-primary #0F172A · text-secondary #475569 · text-tertiary #64748B ·
   text-disabled #94A3B8 · brand #2563EB · border-strong #CBD5E1 · bg-canvas #F8FAFC · bg-subtle #F1F5F9 */

/** Glass "Table" card used by every step. */
export function StepCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={cn(
        "w-full overflow-hidden rounded-[4px] border border-[#CBD5E1] bg-white/80 backdrop-blur-[10px]",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function StepCardHeader({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <header className="border-b border-[#DDDDDE] px-3 py-2">
      <div className="flex flex-wrap items-center justify-between gap-4 p-2.5">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 className="text-[18px] font-semibold text-[#0F172A]">{title}</h2>
          {description && <p className="text-[14px] text-[#475569]">{description}</p>}
        </div>
        {children}
      </div>
    </header>
  );
}

export function StepCardBody({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex flex-col gap-4 p-5", className)}>{children}</div>;
}

export function Divider() {
  return <div className="h-px w-full bg-[#DDDDDE]" />;
}

// ─── Inputs ───

export function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("flex min-w-0 flex-1 flex-col gap-2", className)}>
      <span className="text-[16px] text-[#0F172A]">{label}</span>
      {children}
    </label>
  );
}

const inputBox =
  "flex w-full items-center gap-2 rounded-[4px] border border-[#64748B] bg-white p-4 text-[14px] font-medium text-[#0F172A] transition focus-within:border-[#2563EB] focus-within:ring-1 focus-within:ring-[#2563EB]";
const inputEl =
  "min-w-0 flex-1 bg-transparent outline-none placeholder:font-medium placeholder:text-[#94A3B8]";

export function TextInput({
  value,
  onChange,
  placeholder,
  icon,
  type = "text",
  inputMode,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  icon?: ReactNode;
  type?: "text" | "number";
  inputMode?: "decimal" | "numeric" | "text";
}) {
  return (
    <div className={inputBox}>
      <input
        type={type}
        value={value}
        inputMode={inputMode}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={cn(inputEl, type === "number" && "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none")}
      />
      {icon && <span className="shrink-0 text-[#64748B]">{icon}</span>}
    </div>
  );
}

/** Numeric input with the Figma "UP DOWN" stepper glyph. */
export function NumberInput({
  value,
  onChange,
  placeholder,
  step = 1,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  step?: number;
}) {
  const bump = (delta: number) => {
    const current = Number(value) || 0;
    onChange(String(Math.max(0, current + delta)));
  };
  return (
    <div className={inputBox}>
      <input
        type="number"
        min={0}
        step={step}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={cn(inputEl, "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none")}
      />
      <span className="relative size-4 shrink-0 text-[#64748B]">
        <ChevronsUpDown className="size-4" />
        <button
          type="button"
          aria-label="Increase"
          onClick={() => bump(step)}
          className="absolute inset-x-0 top-0 h-1/2 cursor-pointer"
        />
        <button
          type="button"
          aria-label="Decrease"
          onClick={() => bump(-step)}
          className="absolute inset-x-0 bottom-0 h-1/2 cursor-pointer"
        />
      </span>
    </div>
  );
}

/** Currency-style input with a trailing "$" badge (Figma lease fields). */
export function MoneyInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <TextInput
      value={value}
      onChange={(v) => onChange(v.replace(/[^0-9.]/g, ""))}
      placeholder={placeholder}
      inputMode="decimal"
      icon={
        <span className="flex size-4 items-center justify-center rounded-full border border-[#94A3B8] text-[9px] font-semibold text-[#94A3B8]">
          $
        </span>
      }
    />
  );
}

export function SelectInput({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  options: Option[] | string[];
  placeholder?: string;
}) {
  const items: Option[] = options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  return (
    <div className={cn(inputBox, "relative")}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          inputEl,
          "cursor-pointer appearance-none pr-6",
          !value && "font-medium text-[#94A3B8]",
        )}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {items.map((item) => (
          <option key={item.value} value={item.value} className="text-[#0F172A]">
            {item.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-4 size-4 text-[#0F172A]" />
    </div>
  );
}

export function TextArea({
  value,
  onChange,
  placeholder,
  rows = 4,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <textarea
      value={value}
      rows={rows}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="w-full resize-y rounded-[4px] border border-[#64748B] bg-white p-4 text-[14px] font-medium text-[#0F172A] outline-none transition placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
    />
  );
}

// ─── Choice controls ───

export function Question({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <div className="flex w-full items-center gap-2.5">
      <p className="flex-1 text-[18px] font-semibold text-[#0F172A]">{children}</p>
      {hint && <p className="shrink-0 text-[16px] text-[#475569]">{hint}</p>}
    </div>
  );
}

function RadioDot({ checked }: { checked: boolean }) {
  return (
    <span
      className={cn(
        "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-[1.5px]",
        checked ? "border-[#2563EB]" : "border-[#0F172A]",
      )}
    >
      {checked && <span className="size-2.5 rounded-full bg-[#2563EB]" />}
    </span>
  );
}

/** Radio card: bold title + description (system condition questions). */
export function OptionCard({
  title,
  description,
  checked,
  onSelect,
}: {
  title: string;
  description: string;
  checked: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onSelect}
      className={cn(
        "flex min-h-[124px] w-full items-start gap-2 rounded-[8px] border bg-[#F8FAFC] p-4 text-left transition hover:border-[#93C5FD]",
        checked ? "border-[#2563EB]" : "border-transparent",
      )}
    >
      <RadioDot checked={checked} />
      <span className="flex flex-1 flex-col gap-2">
        <span className="text-[18px] font-semibold text-[#0F172A]">{title}</span>
        <span className="text-[16px] text-[#475569]">{description}</span>
      </span>
    </button>
  );
}

export function CheckOption({
  label,
  checked,
  onToggle,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onToggle}
      className={cn(
        "flex w-full items-center gap-2 rounded-[8px] border bg-[#F8FAFC] p-4 text-left transition hover:border-[#93C5FD]",
        checked ? "border-[#2563EB]" : "border-transparent",
      )}
    >
      <span
        className={cn(
          "flex size-[18px] shrink-0 items-center justify-center rounded-[3px] border-[1.5px]",
          checked ? "border-[#2563EB] bg-[#2563EB] text-white" : "border-[#0F172A]",
        )}
      >
        {checked && <Check className="size-3" strokeWidth={3} />}
      </span>
      <span className={cn("flex-1 text-[16px]", checked ? "text-[#0F172A]" : "text-[#475569]")}>{label}</span>
    </button>
  );
}

/** Full-width segmented buttons (responsibility / yes-no / amperage). */
export function Segmented({
  options,
  value,
  onChange,
  tone = "solid",
}: {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  /** "soft": light-blue unselected buttons inside a canvas panel (Electrical preferred upgrade). */
  tone?: "solid" | "soft";
}) {
  return (
    <div
      role="radiogroup"
      className={cn(
        "flex w-full flex-wrap gap-1.5 rounded-[4px] sm:flex-nowrap",
        tone === "solid" ? "bg-[#F8FAFC] p-1.5" : "gap-4",
      )}
    >
      {options.map((option) => {
        const selected = option === value;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(selected ? "" : option)}
            className={cn(
              "min-w-[120px] flex-1 p-4 text-center font-medium transition",
              tone === "solid" ? "rounded-[4px] text-[20px]" : "rounded-[4px] p-3 text-[16px]",
              selected
                ? "rounded-[6px] bg-[#2563EB] text-white"
                : tone === "solid"
                  ? "bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]"
                  : "bg-[#EFF6FF] text-[#475569] hover:bg-[#DBEAFE]",
            )}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}

// ─── Buttons ───

export function PrimaryButton({
  children,
  onClick,
  disabled,
  icon = <ArrowRight className="size-5" />,
  leadingIcon,
  className,
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  icon?: ReactNode | null;
  leadingIcon?: ReactNode;
  className?: string;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-2.5 whitespace-nowrap rounded-[2px] bg-[#2563EB] px-8 py-4 text-[16px] font-medium text-[#F8FAFC] transition hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60",
        className,
      )}
    >
      {leadingIcon}
      {children}
      {icon}
    </button>
  );
}

export function SecondaryButton({
  children,
  onClick,
  disabled,
  className,
  leadingIcon,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  leadingIcon?: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-2.5 whitespace-nowrap rounded-[2px] border border-white bg-[#F1F5F9] px-8 py-4 text-[16px] font-medium text-[#0F172A] transition hover:bg-[#E2E8F0] disabled:cursor-not-allowed disabled:opacity-60",
        className,
      )}
    >
      {leadingIcon}
      {children}
    </button>
  );
}
