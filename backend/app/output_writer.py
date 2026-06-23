"""DataFrame → streaming CSV serialiser.

NaN values (breakthrough rows' casualties) are written as empty cells, never
the literal string ``NaN`` or ``N/A``. Output is streamed in chunks so that
250k-row downloads do not materialise the entire CSV in memory.
"""

from __future__ import annotations

from typing import Iterable

import pandas as pd


CHUNK_ROWS = 10_000


def stream_csv(df: pd.DataFrame) -> Iterable[str]:
    """Yield CSV text, header first, then body in fixed-row chunks."""
    yield ",".join(df.columns) + "\n"
    for start in range(0, len(df), CHUNK_ROWS):
        chunk = df.iloc[start : start + CHUNK_ROWS]
        yield chunk.to_csv(header=False, index=False, na_rep="")
