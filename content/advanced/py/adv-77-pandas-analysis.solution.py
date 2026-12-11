# Week 77: Analysing data with Python - the ideas behind pandas DataFrames
# pandas is not available in CodeLab's in-browser Python, so we use csv + statistics.
# The matching pandas line is shown in a comment above each step.
import csv
import random
import statistics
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


# Write the sample CSV file (in Colab you would upload yours).
sample = make_students()
with Path("study_habits.csv").open("w", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=list(sample[0]))
    writer.writeheader()
    writer.writerows(sample)

# df = pd.read_csv("study_habits.csv")
with Path("study_habits.csv").open() as f:
    df = list(csv.DictReader(f))
NUMERIC = ["study_hours", "attendance", "practice", "screen_hours", "mark"]
for row in df:  # csv gives text: convert the numeric columns (pandas does this for you)
    for col in NUMERIC:
        row[col] = float(row[col])

# df.shape
print("shape:", (len(df), len(df[0])))
# df.head()
print("head:")
for row in df[:5]:
    print("  ", row["student"], row["school"], row["study_hours"], row["mark"], row["passed"])
# df.info()  (column names and types)
print("columns:", ", ".join(f"{c}({'number' if c in NUMERIC else 'text'})" for c in df[0]))
# df["mark"].describe()
marks = [r["mark"] for r in df]
print(f"mark: count {len(marks)}, mean {statistics.mean(marks):.1f}, min {min(marks):.0f}, max {max(marks):.0f}")

# df[df["mark"] > df["mark"].mean()]
average = statistics.mean(marks)
above = [r for r in df if r["mark"] > average]
print(f"{len(above)} students scored above the average of {average:.1f}")

# df.groupby("school")["mark"].mean()
print("mean mark by school:")
for school in sorted({r["school"] for r in df}):
    group = [r["mark"] for r in df if r["school"] == school]
    print(f"   {school}: {statistics.mean(group):.1f} (n={len(group)})")

# df.sort_values("mark", ascending=False).head(5)
print("top 5 by mark:")
for r in sorted(df, key=lambda r: r["mark"], reverse=True)[:5]:
    print(f"   {r['student']} {r['mark']:.0f} (studied {r['study_hours']} h/week)")

print()
print("Findings (write yours in words):")
print(" 1. About half the students pass (60+).")
print(" 2. 4 of the top 5 students study more than 4.5 hours a week.")
print(" 3. South has far fewer students, so its average is less certain.")
