# Week 93: Capstone data preparation - quality report, cleaning and a baseline
# Replace the SAMPLE data with your capstone dataset (upload or paste a CSV with an adult's help;
# never include names, addresses or other personal details).
import csv
import random
import statistics
from collections import Counter
from pathlib import Path


def make_students(n=60, seed=19):
    """SAMPLE DATA: invented students for practice (not real people)."""
    rng = random.Random(seed)
    rows = []
    for i in range(1, n + 1):
        study = round(rng.uniform(0.5, 6.0), 1)
        attendance = rng.randint(70, 100)
        practice = rng.randint(0, 10)
        screen = round(rng.uniform(1.0, 7.0), 1)
        school = "North" if rng.random() < 0.75 else "South"
        mark = 5 + 7 * study + 0.35 * attendance + 2 * practice - 2 * screen + rng.gauss(0, 6)
        mark = round(max(0, min(100, mark)))
        rows.append({"student": f"S{i:02}", "school": school, "study_hours": study, "attendance": attendance,
                     "practice": practice, "screen_hours": screen, "mark": mark, "passed": "yes" if mark >= 60 else "no"})
    return rows


# --- 1. Load (here: write the sample, then read it back like a real file) ---
rows = make_students()
rows.append(dict(rows[3]))                      # a duplicate, to show the check working
rows[7]["study_hours"] = ""                     # a missing value
with Path("capstone_raw.csv").open("w", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=list(rows[0]))
    writer.writeheader()
    writer.writerows(rows)
with Path("capstone_raw.csv").open() as f:
    data = list(csv.DictReader(f))

LABEL = "passed"                                # what your product predicts
FEATURES = ["study_hours", "attendance", "practice", "screen_hours"]
GROUP = "school"                                # a column to check fairness with

# --- 2. Data quality report ---
print(f"rows: {len(data)}")
for col in FEATURES + [LABEL]:
    print(f"  missing {col}: {sum(1 for r in data if r[col] == '')}")
dupes = len(data) - len({tuple(r.values()) for r in data})
print(f"  duplicate rows: {dupes}")
print(f"  label balance: {dict(Counter(r[LABEL] for r in data))}")
print(f"  {GROUP} balance: {dict(Counter(r[GROUP] for r in data))}")

# TODO 3: remove duplicates and rows with missing values (write down each decision).
# TODO 4: split 80/20 and compute the BASELINE: always predicting the most common label.
# TODO 5: summarise each feature and save capstone_clean.csv.
