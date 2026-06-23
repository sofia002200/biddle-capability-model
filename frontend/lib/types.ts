export type VariableName =
  | "R" | "B"
  | "tau_R" | "tau_B"
  | "w_th" | "w_a" | "d"
  | "f_r" | "f_e"
  | "V_r" | "V_a";

export const VARIABLE_ORDER: readonly VariableName[] = [
  "R", "B", "tau_R", "tau_B",
  "w_th", "w_a", "d",
  "f_r", "f_e",
  "V_r", "V_a",
] as const;

export type ConstantName =
  | "k1" | "k2" | "k3" | "k4"
  | "k5" | "k6" | "k7" | "k8" | "k9";

export const CONSTANT_ORDER: readonly ConstantName[] = [
  "k1", "k2", "k3", "k4", "k5", "k6", "k7", "k8", "k9",
] as const;

/**
 * A user-entered range. Empty strings are preserved (instead of being parsed
 * eagerly) so the UI can distinguish "user has not typed anything" from
 * "user typed and then deleted". Validation happens against parsed numbers.
 */
export interface VariableInput {
  start: string;
  end: string;
  step: string;
}

export type VariablesState = Record<VariableName, VariableInput>;

export interface ParsedRange {
  start: number;
  end: number | null;
  step: number | null;
}

export type ConstantsState = Record<ConstantName, string>;

/** API request payload. */
export interface SimulateRequestBody {
  variables: Record<VariableName, ParsedRange>;
  constants: Record<ConstantName, number>;
}

/** UI screen states. */
export type Screen = "configure" | "running" | "complete" | "error";

/** Variable display metadata used by the form. */
export interface VariableDef {
  key: VariableName;
  symbol: string;          // R, B, τ_R, τ_B, w_th, ...
  symbolHtml?: string;     // optional HTML-rich rendering for sub-scripts
  name: string;
  unit: string;
  defaultStart: string;
}

export const VARIABLE_DEFS: readonly VariableDef[] = [
  { key: "R",     symbol: "R",      name: "Invader troop strength",   unit: "personnel",       defaultStart: "100000" },
  { key: "B",     symbol: "B",      name: "Defender troop strength",  unit: "personnel",       defaultStart: "90000"  },
  { key: "tau_R", symbol: "τ_R",    name: "Invader weapon mean year", unit: "year",            defaultStart: "1985"   },
  { key: "tau_B", symbol: "τ_B",    name: "Defender weapon mean year",unit: "year",            defaultStart: "1985"   },
  { key: "w_th",  symbol: "w_th",   name: "Theater frontage",         unit: "km",              defaultStart: "500"    },
  { key: "w_a",   symbol: "w_a",    name: "Assault frontage",         unit: "km, ≤ w_th",      defaultStart: "25"     },
  { key: "d",     symbol: "d",      name: "Defender forward depth",   unit: "km",              defaultStart: "15"     },
  { key: "f_r",   symbol: "f_r",    name: "Reserve fraction",         unit: "in [0, 1]",       defaultStart: "0.3"    },
  { key: "f_e",   symbol: "f_e",    name: "Exposure fraction",        unit: "in [0, 1]",       defaultStart: "0.1"    },
  { key: "V_r",   symbol: "V_r",    name: "Reserve velocity",         unit: "km/day",          defaultStart: "50"     },
  { key: "V_a",   symbol: "V_a",    name: "Assault velocity",         unit: "km/day",          defaultStart: "3"      },
] as const;

export interface ConstantDef {
  key: ConstantName;
  symbol: string;
  description: string;
  defaultValue: string;
  constraint: string;
}

export const CONSTANT_DEFS: readonly ConstantDef[] = [
  { key: "k1", symbol: "k₁", description: "Invaders one defender can halt when fully reinforced and concealed", defaultValue: "1.5",    constraint: "> 0" },
  { key: "k2", symbol: "k₂", description: "Reserve survival exponent multiplier",                                 defaultValue: "0.05",   constraint: "> 0" },
  { key: "k3", symbol: "k₃", description: "Invaders needed to pin one defender away from point of attack",        defaultValue: "0.5",    constraint: "> 0" },
  { key: "k4", symbol: "k₄", description: "Tech-imbalance exponent for flank density",                            defaultValue: "1.0",    constraint: "> 0" },
  { key: "k5", symbol: "k₅", description: "Invader off-axis casualties (KIA + WIA)",                              defaultValue: "5000",   constraint: "≥ 0" },
  { key: "k6", symbol: "k₆", description: "Defender off-axis casualties (KIA + WIA)",                             defaultValue: "5000",   constraint: "≥ 0" },
  { key: "k7", symbol: "k₇", description: "Casualty rate scalar",                                                 defaultValue: "0.0001", constraint: "> 0" },
  { key: "k8", symbol: "k₈", description: "Invader casualties per defender per day at zero assault velocity",     defaultValue: "0.5",    constraint: "≥ 0" },
  { key: "k9", symbol: "k₉", description: "Flank defenders required per km per defensive reserve soldier",        defaultValue: "0.05",   constraint: "> 0" },
] as const;
