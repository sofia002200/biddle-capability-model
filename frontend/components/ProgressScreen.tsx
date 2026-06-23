"use client";

import { useEffect, useState } from "react";
import { formatCount } from "@/lib/format";

interface Props {
  count: number;
  /** True once the backend response begins to arrive — switch to "Generating CSV" */
  responseStarted: boolean;
  /** True after the blob is fully received and download has been triggered. */
  done: boolean;
}

const STAGES = [
  { pct: 6,  label: "Validating inputs" },
  { pct: 18, label: "Building scenario grid" },
  { pct: 58, label: "Running model" },
  { pct: 88, label: "Generating CSV" },
  { pct: 100, label: "Ready for download" },
] as const;

const FIRST_STAGE = STAGES[0];
const LAST_STAGE = STAGES[STAGES.length - 1] ?? FIRST_STAGE;

/** Estimate run duration from scenario count. Tiny floor so 1-scenario runs
 * don't snap to 100% before the user can read the first label. */
function estimateMs(count: number): number {
  const lo = 1500;
  const hi = 25_000;
  const fraction = Math.min(1, count / 250_000);
  return Math.round(lo + (hi - lo) * fraction);
}

export function ProgressScreen({ count, responseStarted, done }: Props) {
  const total = estimateMs(count);
  const [pct, setPct] = useState(2);
  const [stage, setStage] = useState<string>(FIRST_STAGE.label);

  useEffect(() => {
    if (done) {
      setPct(100);
      setStage(LAST_STAGE.label);
      return;
    }
    const start = Date.now();
    const id = window.setInterval(() => {
      const elapsed = Date.now() - start;
      // Cap progress at 88% until response actually starts arriving.
      const ceiling = responseStarted ? 99 : 88;
      const projected = Math.min(ceiling, Math.round((elapsed / total) * 95) + 2);
      setPct(projected);
      // Choose the largest stage label whose pct <= projected
      const next =
        STAGES.filter((s) => s.pct <= Math.min(projected, ceiling)).at(-1) ?? FIRST_STAGE;
      setStage(next.label);
    }, 90);
    return () => window.clearInterval(id);
  }, [total, responseStarted, done]);

  return (
    <section className="max-w-[44rem]">
      <div className="label-eyebrow">In progress</div>
      <h2 className="font-display text-[2.2rem] leading-tight mt-2">
        Generating <span className="num">{formatCount(count)}</span>{" "}
        scenario{count === 1 ? "" : "s"}
      </h2>

      <div className="mt-10">
        <div className="flex items-baseline justify-between mb-2">
          <span className="text-[0.85rem] text-ink-soft">{stage}</span>
          <span className="num text-[0.85rem] text-ink-muted">{pct}%</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <p className="mt-8 text-[0.8rem] text-ink-muted leading-relaxed max-w-[36rem]">
        Once the response begins streaming, your browser&rsquo;s native download
        UI takes over for the actual file transfer.
      </p>
    </section>
  );
}
