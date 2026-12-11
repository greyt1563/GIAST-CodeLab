# Week 83: ML Foundations Lab - debug a broken pipeline
# This pipeline RUNS, but it has 5 planted ML mistakes, so its 100% score is a lie.
# Find them: leakage, a mismatched label list, missing scaling, testing on the training data,
# and a poor choice of k. Fix one at a time and re-run.
import math
import random
import statistics
from collections import Counter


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


df = make_students()

# Step 1: features and label
FEATURES = ["study_hours", "attendance", "mark"]           # mistake? (what decides "passed"?)
X = [[r[f] for f in FEATURES] for r in df]
y = sorted(r["passed"] for r in df)                        # mistake? (does y still line up with X?)

# Step 2: split
order = list(range(len(df)))
random.Random(1).shuffle(order)
cut = int(len(df) * 0.8)
train, test = order[:cut], order[cut:]


# Step 3: model
def dist(a, b):
    return math.sqrt(sum((p - q) ** 2 for p, q in zip(a, b)))   # mistake? (attendance is 70-100, hours 0-6)


def predict(point, k):
    nearest = sorted(train, key=lambda i: dist(point, X[i]))[:k]
    return Counter(y[i] for i in nearest).most_common(1)[0][0]


K = 1                                                        # mistake?

# Step 4: evaluate
score = sum(predict(X[i], K) == y[i] for i in train) / len(train)   # mistake? (which rows?)
print(f"accuracy: {score:.0%}")
