# Week 89: From notebook to application - save a model and predict on new input
# (On a computer: joblib.dump(model, "model.joblib") / joblib.load(...). Here the tree is plain data,
#  so it is saved as JSON, which is also safer: JSON can never run code when it is loaded.)
import importlib
import json
import random
import sys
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


def gini(labels):
    """Impurity: 0 = all the same label, 0.5 = a 50/50 mix of two labels."""
    n = len(labels)
    return 1 - sum((labels.count(v) / n) ** 2 for v in set(labels)) if n else 0.0


def best_split(rows, labels, features):
    """Try every feature and threshold; keep the question that makes the groups purest."""
    best = None
    for f in features:
        for t in sorted({r[f] for r in rows}):
            left = [l for r, l in zip(rows, labels) if r[f] <= t]
            right = [l for r, l in zip(rows, labels) if r[f] > t]
            if not left or not right:
                continue
            impurity = (len(left) * gini(left) + len(right) * gini(right)) / len(labels)
            if best is None or impurity < best[0]:
                best = (impurity, f, t)
    return best


def build(rows, labels, features, depth, importance):
    majority = max(sorted(set(labels)), key=labels.count)
    split = best_split(rows, labels, features) if depth > 0 and gini(labels) > 0 else None
    if split is None:
        return {"leaf": majority, "n": len(labels), "yes": labels.count("yes")}
    impurity, f, t = split
    importance[f] = importance.get(f, 0) + (gini(labels) - impurity) * len(labels)
    left = [(r, l) for r, l in zip(rows, labels) if r[f] <= t]
    right = [(r, l) for r, l in zip(rows, labels) if r[f] > t]
    return {
        "feature": f,
        "threshold": t,
        "left": build([r for r, _ in left], [l for _, l in left], features, depth - 1, importance),
        "right": build([r for r, _ in right], [l for _, l in right], features, depth - 1, importance),
    }


def predict(node, row):
    while "leaf" not in node:
        node = node["left"] if row[node["feature"]] <= node["threshold"] else node["right"]
    return node["leaf"]


# ---------- 1. Train (the "notebook" part) ----------
df = make_students()
FEATURES = ["study_hours", "attendance", "practice"]
order = list(range(len(df)))
random.Random(1).shuffle(order)
train = [df[i] for i in order[:48]]
test = [df[i] for i in order[48:]]
tree = build(train, [r["passed"] for r in train], FEATURES, 3, {})
test_acc = sum(predict(tree, r) == r["passed"] for r in test) / len(test)

# ---------- 2. Save the model WITH its notes (model versioning) ----------
model_file = {
    "version": "1.0",
    "trained_on": "60 invented sample students (seed 19), 48 for training",
    "features": FEATURES,
    "ranges": {"study_hours": [0, 40], "attendance": [0, 100], "practice": [0, 10]},
    "test_accuracy": round(test_acc, 2),
    "tree": tree,
}
Path("model.json").write_text(json.dumps(model_file))
print(f"Saved model.json (version {model_file['version']}, test accuracy {test_acc:.0%})")

# TODO 3: write predictor.py with load_model(), validate() and predict() that returns
#         the label, a confidence and how many training rows it is based on.
# TODO 4: import it, check the reloaded model gives identical predictions, and test it with
#         valid and invalid inputs ("lots", attendance 120, a missing field).
