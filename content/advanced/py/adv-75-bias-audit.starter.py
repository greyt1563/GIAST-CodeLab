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

# TODO 2: list columns that identify a person or should never decide selection, and why.
# TODO 3: selection rate (selected / total) for each school and for has_laptop True/False.
# TODO 4: write 5 recommendations.
