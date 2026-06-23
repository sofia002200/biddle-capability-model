"use client";

import { formatCount } from "@/lib/format";

interface Props {
  checked: boolean;
  onChange: (next: boolean) => void;
  count: number;
  disabled: boolean;
}

export function AgreementCheckbox({ checked, onChange, count, disabled }: Props) {
  return (
    <label className="flex items-start gap-3 max-w-[34rem] cursor-pointer select-none">
      <input
        type="checkbox"
        className="check mt-0.5"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled}
      />
      <span className="text-[0.875rem] leading-snug text-ink-soft">
        I understand this will generate{" "}
        <span className="num font-medium text-ink">
          {formatCount(count)}
        </span>{" "}
        scenario{count === 1 ? "" : "s"} and proceed to run the simulation.
      </span>
    </label>
  );
}
