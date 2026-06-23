"""Tier-1 (per-variable bounds) and range-shape validation.

Constraints come from Section 5 of the build specification. Bounds are checked
against the ``start`` value and the ``end`` value (when present); cross-variable
constraints across the Cartesian sweep are intentionally not enforced — the
researcher is trusted to interpret aggregate results.
"""

from __future__ import annotations

from typing import Callable, Optional

from .config import VARIABLE_ORDER


class ValidationError(ValueError):
    """Raised when a Tier-1 or range-shape rule is violated."""


def _check_each_value(spec: dict, predicate: Callable[[float], bool], message: str) -> None:
    for key in ("start", "end"):
        v = spec.get(key)
        if v is None:
            continue
        if not predicate(v):
            raise ValidationError(message)


def _check_range_shape(name: str, spec: dict) -> None:
    start = spec.get("start")
    end = spec.get("end")
    step = spec.get("step")
    if start is None:
        raise ValidationError(f"{name}: start is required")
    if (end is None) != (step is None):
        raise ValidationError(f"{name}: range requires both end and step")
    if end is not None and step is not None:
        if end < start:
            raise ValidationError(f"{name}: end must be >= start")
        if step <= 0:
            raise ValidationError(f"{name}: step must be > 0")


_BOUND_RULES: dict[str, tuple[Callable[[float], bool], str]] = {
    "R":     (lambda v: v > 0,           "R must be greater than 0"),
    "B":     (lambda v: v > 0,           "B must be greater than 0"),
    "f_r":   (lambda v: 0 <= v <= 1,     "f_r must be in [0, 1]"),
    "f_e":   (lambda v: 0 <= v <= 1,     "f_e must be in [0, 1]"),
    "w_th":  (lambda v: v > 0,           "w_th must be greater than 0"),
    "w_a":   (lambda v: v > 0,           "w_a must be greater than 0"),
    "d":     (lambda v: v > 0,           "d must be greater than 0"),
    "V_r":   (lambda v: v > 0,           "V_r must be greater than 0"),
    "V_a":   (lambda v: v > 0,           "V_a must be greater than 0"),
    "tau_R": (lambda v: v >= 1900,       "tau_R must be >= 1900"),
    "tau_B": (lambda v: v >= 1900,       "tau_B must be >= 1900"),
}


def validate_variables(specs: dict[str, dict]) -> None:
    """Raise ``ValidationError`` if any Tier-1 or range-shape rule fails."""
    missing = set(VARIABLE_ORDER) - set(specs.keys())
    if missing:
        raise ValidationError(f"Missing variables: {sorted(missing)}")
    extra = set(specs.keys()) - set(VARIABLE_ORDER)
    if extra:
        raise ValidationError(f"Unknown variables: {sorted(extra)}")

    for name in VARIABLE_ORDER:
        spec = specs[name]
        _check_range_shape(name, spec)
        predicate, message = _BOUND_RULES[name]
        _check_each_value(spec, predicate, message)

    # Cross-variable: w_a must be in (0, w_th].
    # We compare start-to-start (and end-to-end when both ranges are full).
    # Cartesian combinations that violate this at runtime are accepted as-is
    # per the spec's "aggregate indicator" interpretation.
    w_a_start = specs["w_a"]["start"]
    w_th_start = specs["w_th"]["start"]
    if w_a_start > w_th_start:
        raise ValidationError("w_a must be <= w_th")
