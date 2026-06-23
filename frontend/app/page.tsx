"use client";

import { useCallback, useMemo, useState } from "react";
import { ConstantsPanel } from "@/components/ConstantsPanel";
import { VariableRow } from "@/components/VariableRow";
import { ScenarioCounter } from "@/components/ScenarioCounter";
import { AgreementCheckbox } from "@/components/AgreementCheckbox";
import { ProgressScreen } from "@/components/ProgressScreen";
import { CompleteScreen } from "@/components/CompleteScreen";
import { simulate, triggerDownload, type SimulateError } from "@/lib/api";
import { buildRequestBody, validate } from "@/lib/validation";
import {
  CONSTANT_DEFS,
  VARIABLE_DEFS,
  type ConstantName,
  type ConstantsState,
  type Screen,
  type VariableInput,
  type VariableName,
  type VariablesState,
} from "@/lib/types";

const MAX_SCENARIOS = 250_000;

function defaultVariables(): VariablesState {
  const out = {} as VariablesState;
  for (const def of VARIABLE_DEFS) {
    out[def.key] = { start: def.defaultStart, end: "", step: "" };
  }
  return out;
}

function defaultConstants(): ConstantsState {
  const out = {} as ConstantsState;
  for (const def of CONSTANT_DEFS) {
    out[def.key] = def.defaultValue;
  }
  return out;
}

export default function Page() {
  const [variables, setVariables] = useState<VariablesState>(defaultVariables);
  const [constants, setConstants] = useState<ConstantsState>(defaultConstants);
  const [agreed, setAgreed] = useState(false);
  const [screen, setScreen] = useState<Screen>("configure");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [responseStarted, setResponseStarted] = useState(false);
  const [doneCount, setDoneCount] = useState(0);
  const [downloadResult, setDownloadResult] = useState<{
    blob: Blob;
    filename: string;
  } | null>(null);

  const validation = useMemo(
    () => validate(variables, constants),
    [variables, constants],
  );

  const capExceeded = validation.totalCount > MAX_SCENARIOS;

  const canRun =
    !validation.hasAnyError &&
    !capExceeded &&
    validation.totalCount > 0 &&
    agreed &&
    screen === "configure";

  const onVariableChange = useCallback(
    (key: VariableName, next: VariableInput) => {
      setVariables((prev) => ({ ...prev, [key]: next }));
    },
    [],
  );

  const onConstantChange = useCallback((key: ConstantName, value: string) => {
    setConstants((prev) => ({ ...prev, [key]: value }));
  }, []);

  const onResetConstants = useCallback(() => {
    setConstants(defaultConstants());
  }, []);

  const onRun = useCallback(async () => {
    setErrorMessage(null);
    setResponseStarted(false);
    setDoneCount(validation.totalCount);
    setScreen("running");
    try {
      const body = buildRequestBody(variables, constants);
      // Mark response started shortly into the run; this is a UX hint, not
      // a real backend signal. The fetch resolves once the body is fully read.
      const responseTimer = window.setTimeout(() => setResponseStarted(true), 600);
      const result = await simulate(body);
      window.clearTimeout(responseTimer);
      setDownloadResult(result);
      // Auto-trigger download once.
      triggerDownload(result);
      setScreen("complete");
    } catch (err) {
      const apiErr = err as SimulateError;
      setErrorMessage(apiErr.message ?? "Simulation failed");
      setScreen("error");
    }
  }, [variables, constants, validation.totalCount]);

  const onNewSimulation = useCallback(() => {
    setScreen("configure");
    setDownloadResult(null);
    setErrorMessage(null);
    // Variables/constants are intentionally preserved for iteration.
  }, []);

  const onRedownload = useCallback(() => {
    if (downloadResult) triggerDownload(downloadResult);
  }, [downloadResult]);

  return (
    <main className="min-h-dvh bg-paper">
      <div className="max-w-[68rem] mx-auto px-8 sm:px-12 py-12 sm:py-16">
        <Header />

        {screen === "configure" && (
          <Configure
            variables={variables}
            variableErrors={validation.variableErrors}
            constants={constants}
            constantErrors={validation.constantErrors}
            onVariableChange={onVariableChange}
            onConstantChange={onConstantChange}
            onResetConstants={onResetConstants}
            totalCount={validation.totalCount}
            capExceeded={capExceeded}
            agreed={agreed}
            setAgreed={setAgreed}
            canRun={canRun}
            hasErrors={validation.hasAnyError}
            onRun={onRun}
          />
        )}

        {screen === "running" && (
          <ProgressScreen
            count={doneCount}
            responseStarted={responseStarted}
            done={false}
          />
        )}

        {screen === "complete" && downloadResult && (
          <CompleteScreen
            count={doneCount}
            filename={downloadResult.filename}
            onDownload={onRedownload}
            onNew={onNewSimulation}
          />
        )}

        {screen === "error" && (
          <ErrorScreen
            message={errorMessage ?? "Simulation failed"}
            onBack={() => setScreen("configure")}
          />
        )}

        <Footer />
      </div>
    </main>
  );
}

/* ── Header ─────────────────────────────────────────────────────────────── */

function Header() {
  return (
    <header className="mb-12 sm:mb-14">
      <div className="label-eyebrow">A research simulator</div>
      <h1 className="font-display text-[2.6rem] sm:text-[3.4rem] leading-[1.05] mt-3 tracking-tight">
        The Biddle Capability Model.
      </h1>
      <p className="mt-4 text-[0.95rem] text-ink-soft max-w-[40rem] leading-relaxed">
        Vectorised Cartesian sweeps over the formal model in Stephen Biddle&rsquo;s{" "}
        <em>Military Power: Explaining Victory and Defeat in Modern Battle</em>{" "}
        (Princeton, 2004), Appendix A. Output is a CSV of{" "}
        <span className="italic">aggregate indicators</span>, not forecasts —
        analyse it in pandas, R, or Stata.
      </p>
      <hr className="rule mt-10" />
    </header>
  );
}

interface ConfigureProps {
  variables: VariablesState;
  variableErrors: Record<VariableName, string | undefined>;
  constants: ConstantsState;
  constantErrors: Record<ConstantName, string | undefined>;
  onVariableChange: (k: VariableName, v: VariableInput) => void;
  onConstantChange: (k: ConstantName, v: string) => void;
  onResetConstants: () => void;
  totalCount: number;
  capExceeded: boolean;
  agreed: boolean;
  setAgreed: (v: boolean) => void;
  canRun: boolean;
  hasErrors: boolean;
  onRun: () => void;
}

function Configure(props: ConfigureProps) {
  const {
    variables,
    variableErrors,
    constants,
    constantErrors,
    onVariableChange,
    onConstantChange,
    onResetConstants,
    totalCount,
    capExceeded,
    agreed,
    setAgreed,
    canRun,
    hasErrors,
    onRun,
  } = props;

  return (
    <>
      <ConstantsPanel
        values={constants}
        errors={constantErrors}
        onChange={onConstantChange}
        onReset={onResetConstants}
      />

      <section className="mt-12">
        <div className="flex items-baseline justify-between mb-3">
          <h2 className="label-eyebrow">Scenario variables</h2>
          <div className="grid grid-cols-12 gap-x-6 w-[58%]">
            <span className="col-span-2 col-start-4 label-eyebrow text-right sm:text-left">
              Start
            </span>
            <span className="col-span-2 label-eyebrow">End</span>
            <span className="col-span-2 label-eyebrow">Step</span>
            <span className="col-span-2 label-eyebrow text-right">Count</span>
          </div>
        </div>
        <div className="border-t-2 border-ink">
          {VARIABLE_DEFS.map((def) => (
            <VariableRow
              key={def.key}
              def={def}
              value={variables[def.key]}
              error={variableErrors[def.key]}
              onChange={onVariableChange}
            />
          ))}
        </div>
      </section>

      <section className="mt-10 flex flex-col gap-6 max-w-[44rem]">
        <ScenarioCounter count={totalCount} capExceeded={capExceeded} />

        {hasErrors ? (
          <p className="err">
            Resolve the highlighted errors above before running the simulation.
          </p>
        ) : null}

        <AgreementCheckbox
          checked={agreed}
          onChange={setAgreed}
          count={totalCount}
          disabled={hasErrors || capExceeded || totalCount === 0}
        />

        <div>
          <button
            type="button"
            className="btn-primary"
            disabled={!canRun}
            onClick={onRun}
          >
            Run simulation →
          </button>
          {!canRun && !hasErrors && !capExceeded && totalCount > 0 && !agreed ? (
            <p className="mt-3 text-[0.78rem] text-ink-muted">
              Confirm the agreement above to enable the run button.
            </p>
          ) : null}
        </div>
      </section>
    </>
  );
}

function ErrorScreen({ message, onBack }: { message: string; onBack: () => void }) {
  return (
    <section className="max-w-[44rem]">
      <div className="label-eyebrow text-signal-red">Run failed</div>
      <h2 className="font-display text-[2rem] mt-2 leading-tight">
        The simulation could not complete.
      </h2>
      <pre className="mt-6 p-5 surface text-[0.85rem] text-ink-soft whitespace-pre-wrap font-mono leading-relaxed">
        {message}
      </pre>
      <div className="mt-8">
        <button className="btn-ghost" onClick={onBack}>
          Back to configuration
        </button>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="mt-20 pt-6 border-t border-rule">
      <p className="text-[0.72rem] text-ink-muted leading-relaxed max-w-[40rem]">
        Implementation faithful to Biddle (2004), Appendix A. Default constants
        are placeholders awaiting Table A.1 values. The cap of 250,000
        scenarios reflects the model&rsquo;s epistemic resolution, not just hardware.
      </p>
    </footer>
  );
}
