# Week 82: Clustering - k-means finds groups without labels
# (scikit-learn: KMeans(n_clusters=k, random_state=0).fit(X_scaled))
import math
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
FEATURES = ["study_hours", "screen_hours", "mark"]
raw = [[r[f] for f in FEATURES] for r in df]


# Scale each feature to mean 0 and standard deviation 1 (StandardScaler),
# otherwise "mark" (0-100) would dominate the distances over hours (0-7).
means = [statistics.mean(col) for col in zip(*raw)]
sds = [statistics.stdev(col) for col in zip(*raw)]
X = [[(v - m) / s for v, m, s in zip(row, means, sds)] for row in raw]


def dist(a, b):
    return math.sqrt(sum((x - y) ** 2 for x, y in zip(a, b)))

print(f"Scaled {len(X)} students on {len(FEATURES)} features; first row: {[round(v, 2) for v in X[0]]}")

# TODO 1: kmeans(points, k): pick k starting centres, then repeat
#         (a) assign each point to its nearest centre, (b) move each centre to the mean of its points.
# TODO 2: try k = 1..5 and print the total squared distance (the elbow).
# TODO 3: with your chosen k, describe each cluster in the ORIGINAL units and give it a name.
