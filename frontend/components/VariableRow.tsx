"use client";

import type {
  VariableDef,
  VariableInput,
  VariableName,
} from "@/lib/types";
import { countValues } from "@/lib/countValues";
import { formatCount } from "@/lib/format";

interface Props {
  def: VariableDef;
  value: VariableInput;
  error: string | undefined;
  onChange: (key: VariableName, next: VariableInput) => void;
}

function parseOpt(s: string): number | null {
  const t = s.trim();
  if (t === "") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

function formatSymbol(symbol: string): JSX.Element {
  // Render "τ_R", "w_th", etc. with subscripts after the underscore.
  const idx = symbol.indexOf("_");
  if (idx === -1) return <span className="symbol">{symbol}</span>;
  const head = symbol.slice(0, idx);
  const sub = symbol.slice(idx + 1);
  return (
    <span className="symbol">
      {head}
      <sub className="text-[0.65em] tracking-tight">{sub}</sub>
    </span>
  );
}

export function VariableRow({ def, value, error, onChange }: Props) {
  const start = parseOpt(value.start);
  const end = parseOpt(value.end);
  const step = parseOpt(value.step);
  const localCount =
    start === null ? 0 : countValues(start, end, step);

  const update = (patch: Partial<VariableInput>) => {
    onChange(def.key, { ...value, ...patch });
  };

  return (
    <div className="grid grid-cols-12 gap-x-6 gap-y-1 py-3.5 border-b border-rule items-baseline">
      <div className="col-span-3 flex items-baseline gap-3">
        <span className="text-[1.4rem] leading-none">
          {formatSymbol(def.symbol)}
        </span>
        <span className="text-[0.875rem] text-ink-soft leading-snug">
          {def.name}
          <span className="text-ink-muted text-[0.78rem] ml-2">
            {def.unit}
          </span>
        </span>
      </div>

      <div className="col-span-2">
        <input
          type="text"
          inputMode="decimal"
          spellCheck={false}
          autoComplete="off"
          aria-label={`${def.name} start`}
          className={`field ${error && error.toLowerCase().includes("start") ? "is-invalid" : ""}`}
          value={value.start}
          onChange={(e) => update({ start: e.target.value })}
          placeholder="start"
        />
      </div>

      <div className="col-span-2">
        <input
          type="text"
          inputMode="decimal"
          spellCheck={false}
          autoComplete="off"
          aria-label={`${def.name} end`}
          className="field"
          value={value.end}
          onChange={(e) => update({ end: e.target.value })}
          placeholder="end"
        />
      </div>

      <div className="col-span-2">
        <input
          type="text"
          inputMode="decimal"
          spellCheck={false}
          autoComplete="off"
          aria-label={`${def.name} step`}
          className="field"
          value={value.step}
          onChange={(e) => update({ step: e.target.value })}
          placeholder="step"
        />
      </div>

      <div className="col-span-3 flex items-baseline justify-end">
        <span className="num text-[0.78rem] text-ink-muted">
          {localCount === 0
            ? "—"
            : `${formatCount(localCount)} val${localCount === 1 ? "" : "s"}`}
        </span>
      </div>

      {error ? (
        <div className="col-span-12 -mt-1 ml-[calc((100%/12)*3+1rem)]">
          <span className="err">{error}</span>
        </div>
      ) : null}
    </div>
  );
}
