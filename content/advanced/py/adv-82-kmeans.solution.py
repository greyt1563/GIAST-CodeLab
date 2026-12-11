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


def kmeans(points, k, rounds=20, seed=0):
    rng = random.Random(seed)
    centres = [list(p) for p in rng.sample(points, k)]
    for _ in range(rounds):
        # 1. assign each point to its nearest centre
        groups = [min(range(k), key=lambda c: dist(p, centres[c])) for p in points]
        # 2. move each centre to the mean of its points
        for c in range(k):
            members = [p for p, g in zip(points, groups) if g == c]
            if members:
                centres[c] = [statistics.mean(col) for col in zip(*members)]
    inertia = sum(dist(p, centres[g]) ** 2 for p, g in zip(points, groups))
    return groups, inertia


print("Elbow check (total squared distance to centres; look for where it stops falling fast):")
for k in [1, 2, 3, 4, 5]:
    _, inertia = kmeans(X, k)
    print(f"  k={k}: {inertia:6.1f} {'#' * round(inertia / 5)}")

K = 3
groups, _ = kmeans(X, K)
print()
print(f"k = {K} clusters, described in the ORIGINAL units:")
summaries = []
for c in range(K):
    members = [r for r, g in zip(df, groups) if g == c]
    avg = {f: statistics.mean(m[f] for m in members) for f in FEATURES}
    summaries.append((avg["mark"], c, len(members), avg))
for mark, c, n, avg in sorted(summaries):
    name = "High achievers" if mark >= 65 else "High screen time" if avg["screen_hours"] >= 4 else "Low study time"
    print(f"  {name:17} n={n:2}  study {avg['study_hours']:.1f} h, screen {avg['screen_hours']:.1f} h, mark {avg['mark']:.0f}")
print("The names are OUR interpretation: k-means only found the groups, it does not know what they mean.")
