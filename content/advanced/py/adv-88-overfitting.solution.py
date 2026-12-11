# Week 88: Overfitting and feature engineering - improving a model honestly
# (scikit-learn: DecisionTreeClassifier(max_depth=d); compare model.score on train and test)
import random


def make_students(n=120, seed=19):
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
        return {"leaf": majority, "n": len(labels)}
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


df = make_students()  # 120 invented students this time
SPLITS = range(1, 11)  # repeat with 10 different random 90/30 splits and average: one split can be lucky


def scores(features, depth):
    train_acc, test_acc = [], []
    for seed in SPLITS:
        order = list(range(len(df)))
        random.Random(seed).shuffle(order)
        train = [df[i] for i in order[:90]]
        test = [df[i] for i in order[90:]]
        tree = build(train, [r["passed"] for r in train], features, depth, {})
        train_acc.append(sum(predict(tree, r) == r["passed"] for r in train) / len(train))
        test_acc.append(sum(predict(tree, r) == r["passed"] for r in test) / len(test))
    return sum(train_acc) / len(train_acc), sum(test_acc) / len(test_acc)


BASE = ["study_hours", "attendance", "practice"]
print("depth  train  test   gap  (averages over 10 splits)")
for depth in [1, 2, 3, 6, 10, 30]:
    tr, te = scores(BASE, depth)
    print(f"{depth:>5}  {tr:5.0%}  {te:4.0%}  {tr - te:4.0%}")
print("Deeper trees reach 100% on the rows they trained on, but the test score stops improving:")
print("the growing gap is overfitting (memorising). Depth 3 is the simplest tree with the best test score.")

# Feature engineering: new columns built from existing ones (no peeking at the label or the test set)
for r in df:
    r["focus"] = round(r["study_hours"] - 0.3 * r["screen_hours"], 2)  # study time, minus a share of screen time

ENGINEERED = BASE + ["screen_hours", "focus"]
print("\nExperiment log (depth 3, averages over 10 splits)")
print("features                                   train  test")
for name, feats in [("baseline: study, attendance, practice", BASE), ("+ screen_hours + focus", ENGINEERED)]:
    tr, te = scores(feats, 3)
    print(f"{name:42} {tr:5.0%}  {te:4.0%}")
print("\nOnly a better TEST score counts as an honest improvement. If it did not improve, say so.")
print("Leakage warning: a feature like 'mark' (which decides 'passed') would give 100% and mean nothing.")
