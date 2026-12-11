# Week 75: Responsible AI - audit a dataset for bias and privacy
# SAMPLE DATA: invented applications to a (pretend) after-school coding club with limited places.
from collections import Counter

applicants = [
    # name, postcode, age, school, has_laptop, gender, mark, selected
    ("Ana Lopez", "AB1 2CD", 13, "North", True, "F", 78, True),
    ("Ben Okafor", "AB1 3EF", 14, "North", True, "M", 72, True),
    ("Chen Wei", "AB2 1GH", 13, "North", True, "M", 81, True),
    ("Dina Haddad", "AB9 8JK", 14, "South", False, "F", 80, False),
    ("Eli Brown", "AB1 4LM", 13, "North", True, "M", 65, True),
    ("Fay Novak", "AB9 7NP", 13, "South", False, "F", 77, False),
    ("Gus Patel", "AB2 5QR", 14, "North", True, "M", 70, True),
    ("Hana Sato", "AB9 6ST", 14, "South", True, "F", 74, True),
    ("Ivan Petrov", "AB1 9UV", 13, "North", False, "M", 83, False),
    ("Jo Kim", "AB2 2WX", 13, "North", True, "F", 69, True),
    ("Kai Silva", "AB9 5YZ", 14, "South", False, "M", 79, False),
    ("Lia Rossi", "AB1 1AB", 13, "North", True, "F", 62, True),
]
COLUMNS = ["name", "postcode", "age", "school", "has_laptop", "gender", "mark", "selected"]
rows = [dict(zip(COLUMNS, a)) for a in applicants]

print("1. Who is represented?")
for col in ["school", "gender", "has_laptop"]:
    print(f"   {col}: {dict(Counter(r[col] for r in rows))}")

print("\n2. Privacy: columns that identify a person or are not needed for the decision")
SENSITIVE = {"name": "identifies the person", "postcode": "can locate the person's home",
             "gender": "protected characteristic: must not decide selection"}
for col, why in SENSITIVE.items():
    print(f"   remove {col}: {why}")

print("\n3. Does the current rule treat groups evenly? (selection rate by group)")


def rate(rs):
    return sum(r["selected"] for r in rs) / len(rs)


for col in ["school", "has_laptop"]:
    for value in sorted({r[col] for r in rows}, key=str):
        group = [r for r in rows if r[col] == value]
        print(f"   {col}={value!s:5}  selected {rate(group):.0%}  (average mark {sum(r['mark'] for r in group) / len(group):.0f})")

print("\nFinding: students WITHOUT a laptop were never selected, even with the highest marks (83, 80, 79).")
print("The rule seems to use 'has a laptop', which mostly measures family income, not ability.")

print("\n4. Recommendations")
for i, rec in enumerate([
    "Remove name, postcode and gender before any decision is made.",
    "Do not use has_laptop; offer club laptops instead.",
    "Select by a fair, explained criterion (e.g. interest + a short task), then check rates by group.",
    "Collect more applications from South school before drawing conclusions about it.",
    "Keep a human in the loop: a teacher reviews every rejected application.",
], 1):
    print(f"   {i}. {rec}")
