# Week 84: Checkpoint 6 - the fixed and completed program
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


sample = make_students()
with Path("checkpoint.csv").open("w", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=list(sample[0]))
    writer.writeheader()
    writer.writerows(sample)
with Path("checkpoint.csv").open() as f:
    df = list(csv.DictReader(f))

# Fix 1 (data type): CSV values are TEXT. "10.5" > "4" is False and "5" > "4.5" is True
# because text is compared letter by letter. Convert numeric columns first.
for r in df:
    for col in ["study_hours", "attendance", "practice", "screen_hours", "mark"]:
        r[col] = float(r[col])

hard_workers = [r for r in df if r["study_hours"] > 4]
print(f"Students studying more than 4 h/week: {len(hard_workers)}")

# Chart 1: pass rate by practice band
print()
print("Pass rate by practice quizzes")
for low, high in [(0, 3), (4, 6), (7, 10)]:
    rows = [r for r in df if low <= r["practice"] <= high]
    rate = sum(r["passed"] == "yes" for r in rows) / len(rows)
    print(f"  {low}-{high:<3} {'#' * round(rate * 30)} {rate:.0%}")

# Chart 2: histogram of study hours
print("Study hours per week")
for low in range(0, 6):
    n = sum(1 for r in df if min(int(r["study_hours"]), 5) == low)  # 6.0 goes in the last bin
    print(f"  {low}-{low + 1} h {'#' * n} {n}")

# Fix 2 (leakage): "passed" is mark >= 60, so using mark as a feature gives away the answer.
FEATURES = ["study_hours", "practice"]
X = [[r[f] for f in FEATURES] for r in df]
y = [r["passed"] for r in df]
order = list(range(len(df)))
random.Random(1).shuffle(order)
train, test = order[:48], order[48:]


def predict(p, k):
    near = sorted(train, key=lambda i: math.dist(p, X[i]))[:k]
    return Counter(y[i] for i in near).most_common(1)[0][0]


print()
for k in [3, 5]:
    acc = sum(predict(X[i], k) == y[i] for i in test) / len(test)
    print(f"k-NN test accuracy (k={k}): {acc:.0%}")
print("Next step: more data and a check of which mistakes matter (Week 87).")
