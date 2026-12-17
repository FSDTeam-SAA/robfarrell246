"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MapPin } from "lucide-react";

import { useDebounce } from "@/hooks/use-debounce";
import { suggestAddresses } from "@/lib/google-maps";
import { TextInput } from "./wizard-ui";

/** Address field with Google suggestions. Without a Maps key it is a plain text field. */
export function AddressInput({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  const term = useDebounce(value, 300);
  const { data: suggestions = [] } = useQuery({
    queryKey: ["address-suggestions", term],
    queryFn: () => suggestAddresses(term),
    enabled: open,
  });

  return (
    <div
      className="relative w-full"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <TextInput
        value={value}
        onChange={(next) => {
          onChange(next);
          setOpen(true);
        }}
        placeholder="1601 S Congress Ave, Austin, TX 78704"
        icon={<MapPin className="size-4" />}
      />
      {open && suggestions.length > 0 && (
        <ul className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-[4px] border border-[#CBD5E1] bg-white shadow-lg">
          {suggestions.map((suggestion) => (
            <li key={suggestion}>
              <button
                type="button"
                onClick={() => {
                  onChange(suggestion.replace(/, USA$/, ""));
                  setOpen(false);
                }}
                className="w-full px-4 py-3 text-left text-[14px] text-[#0F172A] hover:bg-[#F1F5F9]"
              >
                {suggestion}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
