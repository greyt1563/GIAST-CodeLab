# Week 84: Checkpoint 6 - clean, explore and model a supplied dataset
# DEBUGGING TASK: this program runs, but it has a WRONG DATA TYPE bug and a DATA LEAKAGE bug.
# PRACTICAL TEST: after fixing, add 2 text charts and report the k-NN test accuracy for k = 3 and 5.
import csv
import math
import random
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


# The supplied dataset arrives as a CSV file (every value is text when read back).
sample = make_students()
with Path("checkpoint.csv").open("w", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=list(sample[0]))
    writer.writeheader()
    writer.writerows(sample)
with Path("checkpoint.csv").open() as f:
    df = list(csv.DictReader(f))

hard_workers = [r for r in df if r["study_hours"] > "4"]
print(f"Students studying more than 4 h/week: {len(hard_workers)}")

FEATURES = ["study_hours", "practice", "mark"]
X = [[float(r[f]) for f in FEATURES] for r in df]
y = [r["passed"] for r in df]
order = list(range(len(df)))
random.Random(1).shuffle(order)
train, test = order[:48], order[48:]


def predict(p, k):
    near = sorted(train, key=lambda i: math.dist(p, X[i]))[:k]
    return Counter(y[i] for i in near).most_common(1)[0][0]


acc = sum(predict(X[i], 3) == y[i] for i in test) / len(test)
print(f"k-NN test accuracy (k=3): {acc:.0%}")
