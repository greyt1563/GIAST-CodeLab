# Week 80: Data Story - question, evidence, conclusion
# SAMPLE DATA (invented). Replace make_students() with your own CSV from Week 76.
import random
import statistics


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


def pass_rate(rows):
    return sum(r["passed"] == "yes" for r in rows) / len(rows) if rows else 0.0


def bar(value, scale=40):
    return "#" * round(value * scale)


print("DATA STORY: What helps students pass?")
print(f"Dataset: {len(df)} invented students, pass mark 60. Overall pass rate {pass_rate(df):.0%}.")

print()
print("Q1. Do practice quizzes help?")
groups = {"0-3 quizzes": [r for r in df if r["practice"] <= 3],
          "4-6 quizzes": [r for r in df if 4 <= r["practice"] <= 6],
          "7-10 quizzes": [r for r in df if r["practice"] >= 7]}
for name, rows in groups.items():
    print(f"  {name:13} {bar(pass_rate(rows))} {pass_rate(rows):.0%} (n={len(rows)})")

print()
print("Q2. Does attendance matter?")
for low, high in [(70, 79), (80, 89), (90, 100)]:
    rows = [r for r in df if low <= r["attendance"] <= high]
    avg = statistics.mean(r["mark"] for r in rows)
    label = f'{low}-{high}%'
    print(f"  {label:8} average mark {avg:5.1f} (n={len(rows)})")

print()
print("Q3. Which single habit is most linked to the mark?")
for col in ["study_hours", "practice", "attendance", "screen_hours"]:
    r = statistics.correlation([row[col] for row in df], [row["mark"] for row in df])
    print(f"  {col:13} {r:+.2f}")

print()
print("Check by hand (verify 5 numbers): ")
print("  first 3 marks:", [r["mark"] for r in df[:3]], " number of passes:", sum(r["passed"] == "yes" for r in df))
print()
print("Conclusion: study hours show the strongest link with marks; practice quizzes also help.")
print("Limitations and next questions: invented data, small groups, correlation is not causation.")
print("Next: does the effect of study hours differ between schools?")
