/**
 * Frontend Tier-1 (per-variable bounds) and Tier-2 (constants) validation.
 *
 * Constraints come from Section 5 of the build specification. The Run button
 * stays disabled until all inputs validate.
 */
import type {
  ConstantName,
  ConstantsState,
  ParsedRange,
  VariableInput,
  VariableName,
  VariablesState,
} from "./types";
import { CONSTANT_ORDER, VARIABLE_ORDER } from "./types";
import { countValues } from "./countValues";

export type FieldError = string;

export type VariableErrors = Record<VariableName, FieldError | undefined>;
export type ConstantErrors = Record<ConstantName, FieldError | undefined>;

export interface ValidationResult {
  variableErrors: VariableErrors;
  constantErrors: ConstantErrors;
  totalCount: number;        // 0 if any invalid
  hasAnyError: boolean;
}

/** Parse a string field, returning null for empty input. */
function parseOptional(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed === "") return null;
  const n = Number(trimmed);
  if (!Number.isFinite(n)) return null;
  return n;
}

function parseRequired(value: string): number | null {
  const n = parseOptional(value);
  return n;
}

/** Returns null if not a valid range shape, else a parsed structure. */
export function parseRange(input: VariableInput): ParsedRange | string {
  const startNum = parseRequired(input.start);
  if (startNum === null) return "Start is required";

  const endTrim = input.end.trim();
  const stepTrim = input.step.trim();

  const endFilled = endTrim !== "";
  const stepFilled = stepTrim !== "";

  if (endFilled !== stepFilled) {
    return "Range requires both End and Step";
  }
  if (!endFilled) {
    return { start: startNum, end: null, step: null };
  }

  const endNum = parseRequired(endTrim);
  const stepNum = parseRequired(stepTrim);
  if (endNum === null) return "End must be a number";
  if (stepNum === null) return "Step must be a number";
  if (endNum < startNum) return "End must be ≥ Start";
  if (stepNum <= 0) return "Step must be > 0";
  return { start: startNum, end: endNum, step: stepNum };
}

interface BoundRule {
  predicate: (n: number) => boolean;
  message: string;
}

const BOUND_RULES: Record<VariableName, BoundRule> = {
  R:     { predicate: (v) => v > 0,         message: "R must be greater than 0" },
  B:     { predicate: (v) => v > 0,         message: "B must be greater than 0" },
  f_r:   { predicate: (v) => v >= 0 && v <= 1, message: "f_r must be in [0, 1]" },
  f_e:   { predicate: (v) => v >= 0 && v <= 1, message: "f_e must be in [0, 1]" },
  w_th:  { predicate: (v) => v > 0,         message: "w_th must be greater than 0" },
  w_a:   { predicate: (v) => v > 0,         message: "w_a must be greater than 0" },
  d:     { predicate: (v) => v > 0,         message: "d must be greater than 0" },
  V_r:   { predicate: (v) => v > 0,         message: "V_r must be greater than 0" },
  V_a:   { predicate: (v) => v > 0,         message: "V_a must be greater than 0" },
  tau_R: { predicate: (v) => v >= 1900,     message: "τ_R must be ≥ 1900" },
  tau_B: { predicate: (v) => v >= 1900,     message: "τ_B must be ≥ 1900" },
};

interface ConstantRule {
  predicate: (n: number) => boolean;
  message: string;
}

const CONSTANT_RULES: Record<ConstantName, ConstantRule> = {
  k1: { predicate: (v) => v > 0,  message: "k₁ must be > 0" },
  k2: { predicate: (v) => v > 0,  message: "k₂ must be > 0" },
  k3: { predicate: (v) => v > 0,  message: "k₃ must be > 0" },
  k4: { predicate: (v) => v > 0,  message: "k₄ must be > 0" },
  k5: { predicate: (v) => v >= 0, message: "k₅ must be ≥ 0" },
  k6: { predicate: (v) => v >= 0, message: "k₆ must be ≥ 0" },
  k7: { predicate: (v) => v > 0,  message: "k₇ must be > 0" },
  k8: { predicate: (v) => v >= 0, message: "k₈ must be ≥ 0" },
  k9: { predicate: (v) => v > 0,  message: "k₉ must be > 0" },
};

function checkBound(name: VariableName, value: number): FieldError | undefined {
  const rule = BOUND_RULES[name];
  return rule.predicate(value) ? undefined : rule.message;
}

export function validate(
  variables: VariablesState,
  constants: ConstantsState,
): ValidationResult {
  const variableErrors = {} as VariableErrors;
  let totalCount = 1;
  let anyVarInvalid = false;

  for (const name of VARIABLE_ORDER) {
    const parsed = parseRange(variables[name]);
    if (typeof parsed === "string") {
      variableErrors[name] = parsed;
      anyVarInvalid = true;
      continue;
    }
    const startError = checkBound(name, parsed.start);
    if (startError) {
      variableErrors[name] = startError;
      anyVarInvalid = true;
      continue;
    }
    if (parsed.end !== null) {
      const endError = checkBound(name, parsed.end);
      if (endError) {
        variableErrors[name] = endError;
        anyVarInvalid = true;
        continue;
      }
    }
    const n = countValues(parsed.start, parsed.end, parsed.step);
    if (n === 0) {
      variableErrors[name] = "Range produces no values";
      anyVarInvalid = true;
      continue;
    }
    totalCount *= n;
    variableErrors[name] = undefined;
  }

  // Cross-variable: w_a start must be ≤ w_th start (matches backend rule).
  if (!anyVarInvalid) {
    const waStart = parseRequired(variables.w_a.start);
    const wthStart = parseRequired(variables.w_th.start);
    if (waStart !== null && wthStart !== null && waStart > wthStart) {
      variableErrors.w_a = "w_a must be ≤ w_th";
      anyVarInvalid = true;
    }
  }

  const constantErrors = {} as ConstantErrors;
  let anyConstInvalid = false;
  for (const name of CONSTANT_ORDER) {
    const v = parseRequired(constants[name]);
    if (v === null) {
      constantErrors[name] = `${name} is required`;
      anyConstInvalid = true;
      continue;
    }
    const rule = CONSTANT_RULES[name];
    if (!rule.predicate(v)) {
      constantErrors[name] = rule.message;
      anyConstInvalid = true;
      continue;
    }
    constantErrors[name] = undefined;
  }

  return {
    variableErrors,
    constantErrors,
    totalCount: anyVarInvalid ? 0 : totalCount,
    hasAnyError: anyVarInvalid || anyConstInvalid,
  };
}

/** Produce the parsed payload, assuming validate() returned no errors. */
export function buildRequestBody(
  variables: VariablesState,
  constants: ConstantsState,
) {
  const vars: Record<string, ParsedRange> = {};
  for (const name of VARIABLE_ORDER) {
    const parsed = parseRange(variables[name]);
    if (typeof parsed === "string") {
      throw new Error(`Cannot build payload — ${name}: ${parsed}`);
    }
    vars[name] = parsed;
  }
  const ks: Record<string, number> = {};
  for (const name of CONSTANT_ORDER) {
    const n = parseRequired(constants[name]);
    if (n === null) throw new Error(`Constant ${name} is invalid`);
    ks[name] = n;
  }
  return { variables: vars, constants: ks };
}
