"""Backend configuration constants."""

MAX_SCENARIOS: int = 250_000

VARIABLE_ORDER: tuple[str, ...] = (
    "R",
    "B",
    "tau_R",
    "tau_B",
    "w_th",
    "w_a",
    "d",
    "f_r",
    "f_e",
    "V_r",
    "V_a",
)

CONSTANT_ORDER: tuple[str, ...] = (
    "k1",
    "k2",
    "k3",
    "k4",
    "k5",
    "k6",
    "k7",
    "k8",
    "k9",
)

CSV_COLUMNS: tuple[str, ...] = (
    # Inputs (11)
    "R", "B", "tau_R", "tau_B", "w_th", "w_a", "d", "f_r", "f_e", "V_r", "V_a",
    # Intermediates (14)
    "T_R", "T_B", "T_C", "T_rho", "P_S", "H",
    "rho_1", "rho_2", "r_0", "b_0", "C_a",
    "Delta_r", "Delta_b", "t_star_branch",
    # Outputs (5)
    "G", "t_star", "C_R", "C_B", "breakthrough",
)
