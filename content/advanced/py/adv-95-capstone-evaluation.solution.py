# Week 95: Capstone testing - evidence before and after your improvement
# Swap in your own model and data. The checks stay the same.
import random
from collections import Counter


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


df = make_students()
order = list(range(len(df)))
random.Random(5).shuffle(order)
train = [df[i] for i in order[:90]]
held_out = [df[i] for i in order[90:]]  # touched only for the final evaluation


def evaluate(name, features, depth):
    tree = build(train, [r["passed"] for r in train], features, depth, {})
    acc = lambda rows: sum(predict(tree, r) == r["passed"] for r in rows) / len(rows)
    by_group = {g: acc([r for r in held_out if r["school"] == g]) for g in ["North", "South"]}
    n_group = Counter(r["school"] for r in held_out)
    print(f"{name:37} train {acc(train):4.0%}  held-out {acc(held_out):4.0%}  "
          f"North {by_group['North']:4.0%} (n={n_group['North']})  South {by_group['South']:4.0%} (n={n_group['South']})")
    return acc(held_out), by_group


print("Model checks (functionality and model quality)")
before, before_groups = evaluate("v1: study_hours only, depth 1", ["study_hours"], 1)
after, after_groups = evaluate("v2: + practice + attendance, depth 3", ["study_hours", "practice", "attendance"], 3)
print(f"Change on held-out data: {after - before:+.0%}")
if after > before:
    print("v2 is better on held-out data: keep it, and check the groups below did not get worse.")
else:
    print("v2 scores higher on TRAINING data but not on held-out data: that is overfitting.")
    print("Honest decision: keep v1, or try a different change. Reporting this is good science, not failure.")
for g in before_groups:
    if after_groups[g] < before_groups[g]:
        print(f"Fairness warning: v2 is worse than v1 for {g} ({before_groups[g]:.0%} -> {after_groups[g]:.0%}).")
print("Remember: South has very few test rows, so its scores are uncertain.")

print("\nUser tests (SAMPLE log from 3 testers)")
issues = [
    ("Tester A", "Did not understand 'confidence'", "major", "fixed: plain-words explanation"),
    ("Tester B", "Typed '3 hours' and got an error", "major", "fixed: accepts '3' and explains the format"),
    ("Tester C", "Result card hard to read on a phone", "minor", "fixed: larger text"),
    ("Tester A", "Wanted to know WHY the result", "major", "added: top features panel"),
]
for who, issue, severity, status in issues:
    print(f"  [{severity:5}] {who}: {issue} -> {status}")
print(f"Fixed {sum(1 for i in issues if i[3].startswith(('fixed', 'added')))} of {len(issues)} issues.")

print("\nChecklist: [x] every main scenario retested  [x] held-out test kept separate  [x] privacy and fairness checklist reviewed")
