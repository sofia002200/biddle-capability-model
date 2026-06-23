# Biddle Capability Model — Simulator

A research tool that runs **vectorised Cartesian parameter sweeps** over the
formal "modern-system" capability model from Stephen Biddle's *Military Power:
Explaining Victory and Defeat in Modern Battle* (Princeton University Press,
2004), **Appendix A**.

You define ranges for the model's input variables, the app expands the full
Cartesian product of every combination, evaluates Biddle's Appendix A equations
over the whole grid at once (NumPy/Pandas), and streams the result back as a
CSV you can analyse in **pandas, R, or Stata**.

The output is a table of **aggregate indicators**, *not* forecasts of specific
battles. It is a tool for exploring how the model behaves across a parameter
space, not a predictor of real-world outcomes.

> ⚠️ **Academic note:** the 9 model constants (`k1…k9`) ship with *placeholder*
> default values, **not** Biddle's calibrated Table A.1 figures. Replace them
> with the real Table A.1 values before drawing any substantive conclusions.

---

## Architecture

A small two-service app:

| Service | Stack | Role | Deployed on |
|---|---|---|---|
| `frontend/` | Next.js 14 (App Router), TypeScript, Tailwind | Configure variables/constants, live scenario count, validation, triggers the run and downloads the CSV | Vercel |
| `backend/` | FastAPI (Python 3.11), NumPy, Pandas, Pydantic v2 | Validates input, expands the Cartesian grid, runs the model, streams CSV | Fly.io |

The frontend talks to the backend over HTTP via `NEXT_PUBLIC_API_URL`.

### The model at a glance

- **11 input variables** — invader/defender troop strength (`R`, `B`), weapon
  mean-years (`tau_R`, `tau_B`), theatre/assault widths and depth
  (`w_th`, `w_a`, `d`), reserve/exposure fractions (`f_r`, `f_e`), and
  reserve/assault velocities (`V_r`, `V_a`). Each can be a single value or a
  `start / end / step` range.
- **9 constants** — `k1…k9` (calibration coefficients).
- **CSV output, 30 columns** — the 11 inputs, 14 intermediates
  (`T_R, T_B, T_C, T_rho, P_S, H, rho_1, rho_2, r_0, b_0, C_a, Delta_r, Delta_b, t_star_branch`),
  and 5 outputs (`G` penetration depth, `t_star` campaign duration,
  `C_R`/`C_B` casualties, `breakthrough` flag). Casualties are blank for
  breakthrough rows (NaN → empty cell, never the literal `"NaN"`).
- A hard cap of **250,000 scenarios** per run.

### API

| Method & path | Purpose |
|---|---|
| `GET  /api/health` | Liveness check → `{"status":"ok"}` |
| `POST /api/scenario-count` | Cross-check the number of scenarios a config expands to → `{"count": N}` |
| `POST /api/simulate` | Run the sweep; streams `text/csv` as a file download |

Interactive API docs are available at `http://localhost:8000/docs` when the
backend is running.

---

## Running locally

You need **two terminals** — one for the backend, one for the frontend.
Requires Python 3.11+ and Node.js 18.17+.

### 1. Backend (FastAPI) — port 8000

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

The backend is now serving at `http://localhost:8000` (docs at `/docs`).

### 2. Frontend (Next.js) — port 3000

```bash
cd frontend
npm install
cp .env.local.example .env.local      # NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev
```

Open **http://localhost:3000**. Set a range on any variable, tick the
agreement box, and click **Run simulation** — the CSV downloads automatically.

> The frontend defaults to `http://localhost:8000` if `NEXT_PUBLIC_API_URL`
> is unset, so the `.env.local` step is optional for local development.

### Tests

```bash
# Frontend
cd frontend && npm test          # vitest: scenario-count parity + validation
npm run typecheck                # tsc --noEmit
npm run lint

# Backend
cd backend && pytest             # (add tests under backend/tests/)
```

> Note: one frontend test (`tests/countValues.test.ts`) imports a shared
> fixture (`count_values_vectors.json`) that keeps the TypeScript and Python
> scenario-count implementations byte-identical. That fixture isn't included
> here; regenerate it (or skip that test) if you run the full suite.

---

## Deployment

- **Frontend → Vercel.** Set `NEXT_PUBLIC_API_URL` to the deployed backend URL.
- **Backend → Fly.io.** `fly deploy` from `backend/`. Set the CORS allow-list:
  `fly secrets set FRONTEND_ORIGIN=https://<your-frontend>.vercel.app`.

CORS on the backend always allows `http://localhost:3000` plus whatever
`FRONTEND_ORIGIN` is set to.

---

## Project layout

```
biddle-capability-model/
├── frontend/                # Next.js 14 app (App Router)
│   ├── app/                 # layout, page, global styles
│   ├── components/          # ConstantsPanel, VariableRow, ScenarioCounter, …
│   ├── lib/                 # api client, types, validation, formatting
│   └── tests/               # vitest
└── backend/                 # FastAPI service
    ├── app/
    │   ├── main.py          # FastAPI app + routes
    │   ├── schemas.py       # Pydantic v2 request models
    │   ├── validation.py    # per-variable bound + range-shape checks
    │   ├── scenario_generator.py  # Cartesian expansion
    │   ├── model_engine.py  # vectorised Appendix A equations
    │   ├── output_writer.py # streaming CSV serialiser
    │   └── config.py        # variable order, column order, caps
    ├── Dockerfile
    ├── fly.toml
    └── requirements.txt
```

---

## Reference

Stephen Biddle, *Military Power: Explaining Victory and Defeat in Modern
Battle* (Princeton University Press, 2004) — Appendix A.
