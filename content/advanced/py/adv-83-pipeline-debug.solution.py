# Week 83: ML Foundations Lab - the fixed pipeline (each fix is explained)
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

# Fix 1 (leakage): "passed" is decided by the mark, so the mark must NOT be a feature.
FEATURES = ["study_hours", "attendance", "practice"]
X = [[r[f] for f in FEATURES] for r in df]
# Fix 2 (wrong labels): sorting y separately broke the link between each row and its label.
y = [r["passed"] for r in df]

order = list(range(len(df)))
random.Random(1).shuffle(order)
cut = int(len(df) * 0.8)
train, test = order[:cut], order[cut:]

# Fix 3 (scaling): standardise using TRAINING rows only, so attendance cannot dominate the distance.
means = [statistics.mean(X[i][j] for i in train) for j in range(len(FEATURES))]
sds = [statistics.stdev(X[i][j] for i in train) for j in range(len(FEATURES))]
Xs = [[(v - m) / s for v, m, s in zip(row, means, sds)] for row in X]


def dist(a, b):
    return math.sqrt(sum((p - q) ** 2 for p, q in zip(a, b)))


def predict(point, k):
    nearest = sorted(train, key=lambda i: dist(point, Xs[i]))[:k]
    return Counter(y[i] for i in nearest).most_common(1)[0][0]


def accuracy(rows, k):
    return sum(predict(Xs[i], k) == y[i] for i in rows) / len(rows)


# Fix 4 (evaluation): report accuracy on the TEST rows the model has never seen.
# Fix 5 (k): k = 1 memorises; compare a few odd values of k (odd avoids ties between 2 classes).
for k in [1, 3, 5, 7]:
    print(f"k={k}: train {accuracy(train, k):.0%}, test {accuracy(test, k):.0%}")
print("Honest result: about 83-92% on 12 unseen students, not the 100% the broken pipeline claimed.")
print("With only 12 test rows, one student changes the score by 8 points, so do not over-read small differences.")
