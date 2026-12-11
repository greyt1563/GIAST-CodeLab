# Week 79: Exploratory Data Analysis - statistics and text charts
# matplotlib is not available in CodeLab's browser Python, so the charts are drawn with text.
# (In Colab: plt.hist(marks), plt.scatter(hours, marks), df.corr())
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
marks = [r["mark"] for r in df]
hours = [r["study_hours"] for r in df]
screen = [r["screen_hours"] for r in df]

# Centre: mean vs median. A big gap means the data is skewed.
print(f"marks: mean {statistics.mean(marks):.1f}, median {statistics.median(marks)}, mode {statistics.mode(marks)}")
pocket = [5, 5, 6, 7, 8, 8, 10, 10, 12, 60]  # SAMPLE: weekly pocket money, one very large value
print(f"pocket money: mean {statistics.mean(pocket):.1f}, median {statistics.median(pocket)}  <- the 60 pulls the mean up")

# Spread: standard deviation = the typical distance from the mean
print(f"marks: range {min(marks)}-{max(marks)}, standard deviation {statistics.stdev(marks):.1f}")

# TODO 1: a text histogram of marks in 10-mark bins (30-39, 40-49, ...).
# TODO 2: statistics.correlation(hours, marks) and (screen, marks): what do the signs mean?
# TODO 3: a text scatter plot of study hours vs mark.
# TODO 4: 3 insights and 1 warning about causation.
