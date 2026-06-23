"""Vectorized implementation of Biddle (2004) Appendix A model equations.

Source: Stephen Biddle, *Military Power: Explaining Victory and Defeat in
Modern Battle* (Princeton University Press, 2004), Appendix A.

All equations are implemented literally as written in the build specification.
Edge cases produced by Cartesian sweeps are accepted as-is; the model is
interpreted as an aggregate indicator. Output clamps (Tier 4) are applied
silently and only to contained offensives (breakthrough = 0).
"""

from __future__ import annotations

import numpy as np
import pandas as pd

from .config import CSV_COLUMNS


def run_model(scenarios: pd.DataFrame, constants: dict[str, float]) -> pd.DataFrame:
    """Run Biddle's model on every row of ``scenarios``.

    ``scenarios`` must contain the 11 input columns. ``constants`` must contain
    keys k1..k9. Returns a DataFrame in the canonical CSV column order.
    """
    R = scenarios["R"].to_numpy(dtype=np.float64)
    B = scenarios["B"].to_numpy(dtype=np.float64)
    tau_R = scenarios["tau_R"].to_numpy(dtype=np.float64)
    tau_B = scenarios["tau_B"].to_numpy(dtype=np.float64)
    w_th = scenarios["w_th"].to_numpy(dtype=np.float64)
    w_a = scenarios["w_a"].to_numpy(dtype=np.float64)
    d = scenarios["d"].to_numpy(dtype=np.float64)
    f_r = scenarios["f_r"].to_numpy(dtype=np.float64)
    f_e = scenarios["f_e"].to_numpy(dtype=np.float64)
    V_r = scenarios["V_r"].to_numpy(dtype=np.float64)
    V_a = scenarios["V_a"].to_numpy(dtype=np.float64)

    k1 = float(constants["k1"])
    k2 = float(constants["k2"])
    k3 = float(constants["k3"])
    k4 = float(constants["k4"])
    k5 = float(constants["k5"])
    k6 = float(constants["k6"])
    k7 = float(constants["k7"])
    k8 = float(constants["k8"])
    k9 = float(constants["k9"])

    with np.errstate(divide="ignore", invalid="ignore", over="ignore"):
        # A.1, A.2 — technology indices
        T_R = (tau_R - 1900.0) / 10.0
        T_B = (tau_B - 1900.0) / 10.0

        # A.3, A.4 — dyadic technological balance
        T_C = T_B**2 / T_R
        T_rho = T_R**2 / T_B

        # A.5 — reserve survival fraction
        P_S = T_R ** (-k2 * V_r)

        # A.6 — critical force ratio
        H = k1 * (1.0 - f_e)

        # A.7, A.8 — required force densities
        rho_1 = (k9 * B * f_r * P_S) / (T_rho**k4)
        rho_2 = (k3 * B * (1.0 - f_r)) / w_th

        # A.9, A.10 — initial strengths at point of attack
        r_0 = R - rho_2 * (w_th - w_a)
        b_0 = (B * (1.0 - f_r) * w_a) / (w_th * d)

        # A.11 — invader casualties per km gained
        C_a = k7 * (1.0 - f_e) * T_C * b_0 * (V_a + k8)

        # A.12 — invader strength decay rate
        Delta_r = C_a * V_a + 2.0 * rho_1 * V_a

        # A.14 — defender accumulation rate (constant; cutoff captured in t* branching)
        Delta_b = (B * f_r * V_r * P_S) / w_th

        # A.17 — campaign duration t* (piecewise)
        candidate_t = (r_0 - H * b_0) / (Delta_r + H * Delta_b)
        threshold = w_th / V_r
        branch_2_mask = candidate_t >= threshold
        t_branch_2 = (r_0 - H * b_0 - H * B * f_r * P_S) / Delta_r
        t_star = np.where(branch_2_mask, t_branch_2, candidate_t)
        t_star_branch = np.where(branch_2_mask, 2, 1).astype(np.int64)

        # A.18, A.19 — penetration depth and breakthrough
        G = t_star * V_a
        breakthrough = (G > d).astype(np.int64)
        contained = breakthrough == 0

        # A.20, A.21 — casualties (contained offensives only; NaN otherwise)
        C_R_raw = C_a * G + k5
        C_B_raw = b_0 * G + (1.0 - P_S) * Delta_b * t_star + k6
        C_R = np.where(contained, C_R_raw, np.nan)
        C_B = np.where(contained, C_B_raw, np.nan)

        # Tier 4 — silent output clamps (contained offensives only)
        # G clamped to [0, d]; for breakthroughs, leave G uncapped.
        G = np.where(contained, np.minimum(np.maximum(G, 0.0), d), G)
        t_star = np.where(contained, np.maximum(t_star, 0.0), t_star)
        C_R = np.where(contained, np.minimum(np.maximum(C_R, 0.0), R), C_R)
        C_B = np.where(contained, np.minimum(np.maximum(C_B, 0.0), B), C_B)

    output = pd.DataFrame({
        "R": R, "B": B,
        "tau_R": tau_R, "tau_B": tau_B,
        "w_th": w_th, "w_a": w_a, "d": d,
        "f_r": f_r, "f_e": f_e,
        "V_r": V_r, "V_a": V_a,
        "T_R": T_R, "T_B": T_B, "T_C": T_C, "T_rho": T_rho,
        "P_S": P_S, "H": H,
        "rho_1": rho_1, "rho_2": rho_2,
        "r_0": r_0, "b_0": b_0, "C_a": C_a,
        "Delta_r": Delta_r, "Delta_b": Delta_b,
        "t_star_branch": t_star_branch,
        "G": G, "t_star": t_star,
        "C_R": C_R, "C_B": C_B,
        "breakthrough": breakthrough,
    })
    return output[list(CSV_COLUMNS)]
