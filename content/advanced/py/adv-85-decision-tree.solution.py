# Week 85: Classification with a decision tree (built from scratch)
# (scikit-learn: DecisionTreeClassifier(max_depth=2).fit(X_train, y_train); model.feature_importances_)
import random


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


def show(node, depth=0, answer=""):
    pad = "    " * depth
    if "leaf" in node:
        print(f"{pad}{answer}-> {node['leaf']} ({node['n']} students)")
        return
    print(f"{pad}{answer}Is {node['feature']} <= {node['threshold']}?")
    show(node["left"], depth + 1, "yes: ")
    show(node["right"], depth + 1, "no:  ")


df = make_students()
FEATURES = ["study_hours", "attendance", "practice"]
order = list(range(len(df)))
random.Random(1).shuffle(order)
train = [df[i] for i in order[:48]]
test = [df[i] for i in order[48:]]

importance = {}
tree = build(train, [r["passed"] for r in train], FEATURES, depth=2, importance=importance)
print("The tree learned these questions:")
show(tree)

accuracy = sum(predict(tree, r) == r["passed"] for r in test) / len(test)
print(f"\nTest accuracy: {accuracy:.0%} on {len(test)} unseen students")

total = sum(importance.values())
print("\nFeature importance (share of the impurity removed):")
for f in sorted(FEATURES, key=lambda f: importance.get(f, 0), reverse=True):
    print(f"  {f:12} {importance.get(f, 0) / total:.0%}")

print("\nNew students:")
for new in [{"study_hours": 5.0, "attendance": 90, "practice": 6},
            {"study_hours": 1.5, "attendance": 95, "practice": 9},
            {"study_hours": 3.0, "attendance": 75, "practice": 2}]:
    print(f"  {new} -> passed? {predict(tree, new)}")
