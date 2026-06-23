"""Cartesian scenario expansion.

The ``count_values`` function MUST be byte-equivalent to the TypeScript
implementation in ``apps/frontend/lib/countValues.ts``. A shared JSON test
vector is used to keep the two in sync.

Range expansion uses the explicit list-comprehension form rather than
``np.arange`` because ``np.arange`` has unstable endpoint behaviour for
floating-point steps (e.g. start=0.1, end=0.5, step=0.05).
"""

from __future__ import annotations

import itertools
from typing import Iterable, Optional

import pandas as pd

from .config import VARIABLE_ORDER


def count_values(start: float, end: Optional[float], step: Optional[float]) -> int:
    """Return how many values a (start, end, step) range expands to.

    A single-value scenario is represented by ``end is None and step is None``.
    Returns 0 for invalid ranges (end < start, step <= 0). Matches the
    TypeScript implementation exactly.
    """
    if end is None or step is None:
        return 1
    if end < start:
        return 0
    if step <= 0:
        return 0
    if step > (end - start):
        return 1
    return int(round((end - start) / step)) + 1


def expand_variable(
    start: float, end: Optional[float], step: Optional[float]
) -> list[float]:
    """Expand a (start, end, step) range to its concrete list of values."""
    n = count_values(start, end, step)
    if n == 0:
        return []
    if n == 1:
        return [start]
    assert end is not None and step is not None
    return [start + i * step for i in range(n)]


def total_count(specs: dict[str, dict]) -> int:
    """Multiply per-variable counts. Returns 0 if any variable is invalid."""
    total = 1
    for var in VARIABLE_ORDER:
        spec = specs[var]
        n = count_values(spec.get("start"), spec.get("end"), spec.get("step"))
        if n == 0:
            return 0
        total *= n
    return total


def build_scenarios(specs: dict[str, dict]) -> pd.DataFrame:
    """Materialise the Cartesian product of all 11 variables as a DataFrame."""
    expanded: dict[str, list[float]] = {
        var: expand_variable(specs[var].get("start"), specs[var].get("end"), specs[var].get("step"))
        for var in VARIABLE_ORDER
    }
    rows: Iterable[tuple] = itertools.product(*[expanded[v] for v in VARIABLE_ORDER])
    return pd.DataFrame(rows, columns=list(VARIABLE_ORDER))
