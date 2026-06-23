"use client";

import { formatCount } from "@/lib/format";

interface Props {
  count: number;
  filename: string;
  onDownload: () => void;
  onNew: () => void;
}

export function CompleteScreen({ count, filename, onDownload, onNew }: Props) {
  return (
    <section className="max-w-[44rem]">
      <div className="label-eyebrow">Complete</div>
      <h2 className="font-display text-[2.2rem] leading-tight mt-2">
        <span className="num">{formatCount(count)}</span>{" "}
        scenario{count === 1 ? "" : "s"} computed
      </h2>

      <p className="mt-4 text-[0.95rem] text-ink-soft leading-relaxed max-w-[34rem]">
        Output file:{" "}
        <span className="font-mono text-[0.875rem] text-ink">{filename}</span>
      </p>

      <div className="mt-10 flex items-center gap-4 flex-wrap">
        <button type="button" className="btn-primary" onClick={onDownload}>
          Download CSV
        </button>
        <button type="button" className="btn-ghost" onClick={onNew}>
          New simulation
        </button>
      </div>

      <hr className="rule mt-12" />

      <p className="mt-6 text-[0.8rem] text-ink-muted leading-relaxed max-w-[36rem]">
        The CSV contains 30 columns: 11 inputs, 14 intermediates
        (<span className="font-mono text-[0.78rem]">T_R, T_B, T_C, T_ρ, P_S, H, ρ₁, ρ₂, r₀, b₀, C_a, Δr, Δb, t*_branch</span>),
        and 5 outputs (<span className="font-mono text-[0.78rem]">G, t*, C_R, C_B, breakthrough</span>).
        NaN appears as an empty cell &mdash; never the literal string &ldquo;NaN&rdquo;.
      </p>
    </section>
  );
}
