"""FastAPI application entry-point.

Two endpoints:
  POST /api/simulate         → streamed text/csv with full simulation output
  POST /api/scenario-count   → JSON {"count": N} (frontend cross-check)

CORS is open to the production Vercel domain (configured via env var) and
http://localhost:3000 for local development.
"""

from __future__ import annotations

import os
from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from .config import MAX_SCENARIOS
from .model_engine import run_model
from .output_writer import stream_csv
from .scenario_generator import build_scenarios, total_count
from .schemas import ScenarioCountResponse, SimulateRequest
from .validation import ValidationError, validate_variables


app = FastAPI(
    title="Biddle Capability Model Simulator",
    description="Vectorised Cartesian sweep over Biddle (2004) Appendix A.",
    version="0.1.0",
)


_default_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
_extra_origin = os.environ.get("FRONTEND_ORIGIN")
if _extra_origin:
    _default_origins.append(_extra_origin)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_default_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/scenario-count", response_model=ScenarioCountResponse)
def scenario_count(req: SimulateRequest) -> ScenarioCountResponse:
    specs = req.variable_specs()
    try:
        validate_variables(specs)
    except ValidationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return ScenarioCountResponse(count=total_count(specs))


@app.post("/api/simulate")
def simulate(req: SimulateRequest) -> StreamingResponse:
    specs = req.variable_specs()
    try:
        validate_variables(specs)
    except ValidationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    n = total_count(specs)
    if n == 0:
        raise HTTPException(status_code=400, detail="Scenario count is 0; check ranges")
    if n > MAX_SCENARIOS:
        raise HTTPException(
            status_code=400,
            detail=f"Scenario count {n} exceeds maximum {MAX_SCENARIOS}",
        )

    scenarios = build_scenarios(specs)
    output = run_model(scenarios, req.constants.model_dump())

    timestamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    filename = f"biddle_simulation_{timestamp}.csv"

    return StreamingResponse(
        stream_csv(output),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
