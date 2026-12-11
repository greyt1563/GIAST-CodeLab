# Week 74: Designing a dataset - features, labels and bias
# Question: can we predict whether a student passes the end-of-term test?
import csv
from collections import Counter
from pathlib import Path

# SAMPLE DATA: 15 invented students (not real people). One row = one example.
columns = ["student", "study_hours", "attendance_pct", "practice_quizzes", "device", "school", "passed"]
rows = [
    ["S01", 5.0, 96, 8, "laptop", "North", "yes"],
    ["S02", 1.5, 78, 2, "phone", "North", "no"],
    ["S03", 3.5, 90, 6, "laptop", "North", "yes"],
    ["S04", 0.5, 72, 1, "phone", "North", "no"],
    ["S05", 4.0, 88, 5, "tablet", "North", "yes"],
    ["S06", 2.5, 85, 4, "laptop", "North", "yes"],
    ["S07", 2.0, 80, 3, "phone", "North", "no"],
    ["S08", 6.0, 98, 9, "laptop", "North", "yes"],
    ["S09", 3.0, 91, 5, "laptop", "North", "yes"],
    ["S10", 1.0, 75, 2, "phone", "North", "no"],
    ["S11", 4.5, 94, 7, "laptop", "North", "yes"],
    ["S12", 3.0, 86, 4, "tablet", "North", "yes"],
    ["S13", 2.5, 83, 3, "phone", "South", "no"],
    ["S14", 4.0, 92, 6, "laptop", "South", "yes"],
    ["S15", 1.0, 70, 1, "phone", "South", "no"],
]

path = Path("students.csv")
with path.open("w", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(columns)
    writer.writerows(rows)
print(f"Saved {len(rows)} rows to {path} ({len(columns)} columns)")

print("TODO: name the label and the features")
# TODO 1: LABEL = the column we predict; FEATURES = every useful column (is 'student' a feature?).
# TODO 2: for each column, decide numeric, categorical or boolean (try float() on the values).
# TODO 3: bias check: count rows per school and per device. Who is missing or under-represented?
