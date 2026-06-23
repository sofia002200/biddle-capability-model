"""Pydantic v2 request schemas for the simulation API.

Tier-2 (constants) validation is enforced declaratively via ``Field``
constraints. Tier-1 (per-variable bounds) cannot be expressed declaratively
because of cross-variable rules and range semantics; it is enforced by
``app.validation.validate_variables``.
"""

from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from .config import VARIABLE_ORDER


class VariableRange(BaseModel):
    """A single variable's range specification.

    A pure single-value scenario has ``end`` and ``step`` both null. A range
    requires both filled. Mixed/partial ranges are rejected by validation.
    """

    model_config = ConfigDict(extra="forbid")

    start: float
    end: Optional[float] = None
    step: Optional[float] = None


class Constants(BaseModel):
    """The 9 model constants k1..k9 with their declarative bounds.

    Defaults intentionally not provided here — the frontend always sends
    explicit values, and the placeholder defaults in app.constants exist so
    the frontend can show its warning banner alongside them.
    """

    model_config = ConfigDict(extra="forbid")

    k1: float = Field(gt=0)
    k2: float = Field(gt=0)
    k3: float = Field(gt=0)
    k4: float = Field(gt=0)
    k5: float = Field(ge=0)
    k6: float = Field(ge=0)
    k7: float = Field(gt=0)
    k8: float = Field(ge=0)
    k9: float = Field(gt=0)


class SimulateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    variables: dict[str, VariableRange]
    constants: Constants

    def variable_specs(self) -> dict[str, dict]:
        """Return the variable specs as plain dicts in canonical order."""
        return {var: self.variables[var].model_dump() for var in VARIABLE_ORDER}


class ScenarioCountResponse(BaseModel):
    count: int
