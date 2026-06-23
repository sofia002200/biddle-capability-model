/**
 * Backend API client.
 *
 * The /api/simulate endpoint streams text/csv. We download the response as
 * a Blob and trigger a browser download via an object URL — the browser's
 * native download UI takes over from there.
 */

import type { SimulateRequestBody } from "./types";

function apiBase(): string {
  const fromEnv = process.env.NEXT_PUBLIC_API_URL;
  return fromEnv && fromEnv.length > 0 ? fromEnv : "http://localhost:8000";
}

export interface SimulateError {
  status: number;
  message: string;
}

export interface SimulateResult {
  blob: Blob;
  filename: string;
}

function filenameFromHeader(header: string | null): string {
  if (!header) {
    const ts = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    return `biddle_simulation_${ts}.csv`;
  }
  // Match attachment; filename="biddle_simulation_20250508T101314Z.csv"
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(header);
  return match?.[1] ?? "biddle_simulation.csv";
}

export async function simulate(body: SimulateRequestBody): Promise<SimulateResult> {
  const res = await fetch(`${apiBase()}/api/simulate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    let message = `Request failed: HTTP ${res.status}`;
    try {
      const data = await res.json();
      if (data && typeof data.detail === "string") {
        message = data.detail;
      } else if (Array.isArray(data?.detail)) {
        message = data.detail.map((d: { msg?: string }) => d.msg ?? JSON.stringify(d)).join("; ");
      }
    } catch {
      // Body wasn't JSON; keep the generic message.
    }
    const err: SimulateError = { status: res.status, message };
    throw err;
  }
  const blob = await res.blob();
  const filename = filenameFromHeader(res.headers.get("content-disposition"));
  return { blob, filename };
}

export function triggerDownload(result: SimulateResult): void {
  const url = URL.createObjectURL(result.blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = result.filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Defer revoke so the browser has time to start the download
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function fetchScenarioCount(body: SimulateRequestBody): Promise<number> {
  const res = await fetch(`${apiBase()}/api/scenario-count`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`scenario-count failed: ${res.status}`);
  }
  const data = (await res.json()) as { count: number };
  return data.count;
}
