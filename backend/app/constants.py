"""Default placeholder values for the 9 model constants k1..k9.

These are NOT Biddle's calibrated values from Table A.1. They are illustrative
placeholders. Replace with Biddle (2004) Table A.1 values before drawing any
substantive conclusions.
"""

DEFAULT_CONSTANTS: dict[str, float] = {
    "k1": 1.5,
    "k2": 0.05,
    "k3": 0.5,
    "k4": 1.0,
    "k5": 5000.0,
    "k6": 5000.0,
    "k7": 0.0001,
    "k8": 0.5,
    "k9": 0.05,
}
