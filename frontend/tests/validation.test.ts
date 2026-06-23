import { describe, expect, test } from "vitest";
import { validate } from "../lib/validation";
import {
  CONSTANT_DEFS,
  VARIABLE_DEFS,
  type ConstantsState,
  type VariablesState,
} from "../lib/types";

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

describe("validate", () => {
  test("default values pass", () => {
    const r = validate(defaultVariables(), defaultConstants());
    expect(r.hasAnyError).toBe(false);
    expect(r.totalCount).toBe(1);
  });

  test("range expansion is reflected in totalCount", () => {
    const v = defaultVariables();
    v.R = { start: "100000", end: "200000", step: "5000" }; // 21
    v.f_r = { start: "0.1", end: "0.5", step: "0.05" };     // 9
    const r = validate(v, defaultConstants());
    expect(r.hasAnyError).toBe(false);
    expect(r.totalCount).toBe(21 * 9);
  });

  test("partial range (end without step) flags error", () => {
    const v = defaultVariables();
    v.R = { start: "100", end: "200", step: "" };
    const r = validate(v, defaultConstants());
    expect(r.variableErrors.R).toMatch(/range requires both/i);
    expect(r.totalCount).toBe(0);
    expect(r.hasAnyError).toBe(true);
  });

  test("f_r out of [0, 1] flags error", () => {
    const v = defaultVariables();
    v.f_r = { start: "1.5", end: "", step: "" };
    const r = validate(v, defaultConstants());
    expect(r.variableErrors.f_r).toMatch(/f_r/);
  });

  test("R must be greater than zero", () => {
    const v = defaultVariables();
    v.R = { start: "0", end: "", step: "" };
    const r = validate(v, defaultConstants());
    expect(r.variableErrors.R).toMatch(/greater than 0/);
  });

  test("w_a > w_th flags cross-variable error", () => {
    const v = defaultVariables();
    v.w_a = { start: "600", end: "", step: "" };
    const r = validate(v, defaultConstants());
    expect(r.variableErrors.w_a).toMatch(/w_a/);
  });

  test("invalid k constant", () => {
    const c = defaultConstants();
    c.k1 = "-1";
    const r = validate(defaultVariables(), c);
    expect(r.constantErrors.k1).toBeTruthy();
    expect(r.hasAnyError).toBe(true);
  });

  test("end < start in range produces zero count", () => {
    const v = defaultVariables();
    v.R = { start: "200", end: "100", step: "10" };
    const r = validate(v, defaultConstants());
    expect(r.variableErrors.R).toMatch(/End/i);
  });
});
