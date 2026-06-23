"use client";

import {
  CONSTANT_DEFS,
  type ConstantName,
  type ConstantsState,
} from "@/lib/types";
import { WarningBanner } from "./WarningBanner";

interface Props {
  values: ConstantsState;
  errors: Record<ConstantName, string | undefined>;
  onChange: (key: ConstantName, value: string) => void;
  onReset: () => void;
}

export function ConstantsPanel({ values, errors, onChange, onReset }: Props) {
  return (
    <details className="surface">
      <summary className="disclosure flex items-center justify-between px-6 py-4">
        <span className="flex items-baseline gap-3">
          <span className="disclosure-marker" aria-hidden />
          <span className="label-eyebrow">Constants</span>
          <span className="text-[0.95rem] text-ink-soft">
            <span className="symbol">k</span>
            <sub className="text-[0.7em]">1..9</sub>
          </span>
        </span>
        <span className="text-[0.78rem] text-ink-muted">click to expand</span>
      </summary>

      <div className="px-6 pb-6">
        <WarningBanner />

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4">
          {CONSTANT_DEFS.map((def) => {
            const err = errors[def.key];
            return (
              <div key={def.key} className="grid grid-cols-12 gap-x-3 items-baseline">
                <div className="col-span-2 text-[1.05rem] leading-none">
                  <span className="symbol">{def.symbol}</span>
                </div>
                <div className="col-span-4">
                  <input
                    type="text"
                    inputMode="decimal"
                    spellCheck={false}
                    autoComplete="off"
                    aria-label={def.symbol}
                    className={`field ${err ? "is-invalid" : ""}`}
                    value={values[def.key]}
                    onChange={(e) => onChange(def.key, e.target.value)}
                  />
                </div>
                <div className="col-span-6 text-[0.75rem] text-ink-muted leading-snug">
                  <span className="block">{def.description}</span>
                  <span className="block num">{def.constraint}</span>
                </div>
                {err ? (
                  <div className="col-span-12 -mt-0.5">
                    <span className="err">{err}</span>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <span className="text-[0.78rem] text-ink-muted">
            Calibrated values: replace with Biddle (2004) Table A.1.
          </span>
          <button
            type="button"
            className="text-[0.72rem] tracking-smallcaps uppercase border-b border-ink-muted text-ink-soft hover:text-accent hover:border-accent transition-colors"
            onClick={onReset}
          >
            Reset to placeholders
          </button>
        </div>
      </div>
    </details>
  );
}
