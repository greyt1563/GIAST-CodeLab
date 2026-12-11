# Week 81: How machines learn - k-nearest neighbours with a train/test split
# scikit-learn is not available in CodeLab's browser Python, so we build k-NN ourselves.
# (scikit-learn: KNeighborsClassifier(n_neighbors=k).fit(X_train, y_train).score(X_test, y_test))
import math
import random
from collections import Counter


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
# Features X and label y
X = [(r["study_hours"], r["practice"]) for r in df]
y = [r["passed"] for r in df]

# Train/test split 80/20 with a fixed shuffle (train_test_split(X, y, test_size=0.2, random_state=1))
order = list(range(len(df)))
random.Random(1).shuffle(order)
cut = int(len(order) * 0.8)
train_idx, test_idx = order[:cut], order[cut:]
X_train, y_train = [X[i] for i in train_idx], [y[i] for i in train_idx]
X_test, y_test = [X[i] for i in test_idx], [y[i] for i in test_idx]
print(f"train {len(X_train)} rows, test {len(X_test)} rows (the model never sees the test rows while learning)")


def distance(a, b):
    """Straight-line distance (Pythagoras)."""
    return math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)


def predict(point, k):
    nearest = sorted(range(len(X_train)), key=lambda i: distance(point, X_train[i]))[:k]
    votes = Counter(y_train[i] for i in nearest)
    return votes.most_common(1)[0][0]


def accuracy(k, Xs, ys):
    return sum(predict(p, k) == label for p, label in zip(Xs, ys)) / len(ys)


print(f"distance from (1, 2) to (4, 6) = {distance((1, 2), (4, 6))}")
print()
print(" k  train accuracy  test accuracy")
for k in [1, 3, 5, 9]:
    print(f"{k:>2}  {accuracy(k, X_train, y_train):>14.0%}  {accuracy(k, X_test, y_test):>13.0%}")
print("k = 1 scores 100% on the training rows because each point is its own nearest neighbour:")
print("that is memorising. The TEST accuracy shows how well the model works on new students.")

new_student = (4.5, 7)
print()
print(f"New student studying {new_student[0]} h/week with {new_student[1]} practice quizzes -> passed? {predict(new_student, 5)} (k = 5)")
