import { bandFor, formatCount } from "@/lib/format";

interface Props {
  count: number;
  capExceeded: boolean;
}

export function ScenarioCounter({ count, capExceeded }: Props) {
  const band = capExceeded ? "red" : bandFor(count);
  return (
    <div className="flex items-baseline gap-3">
      <span className="label-eyebrow">Total scenarios</span>
      <span className="chip num" data-band={band}>
        <span>{formatCount(count)}</span>
      </span>
      {capExceeded ? (
        <span className="err num">exceeds 250,000 cap</span>
      ) : null}
    </div>
  );
}
