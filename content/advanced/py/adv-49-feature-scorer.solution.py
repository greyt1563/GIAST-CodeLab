# Week 49: From idea to product - score features by impact and effort
# Product: Student Productivity App
# Problem statement: Students aged 13-14 miss homework deadlines because tasks are
# scattered across notebooks, chats and websites.

# (feature, impact 1-5, effort 1-5)
features = [
    ("Add homework with a due date", 5, 2),
    ("See tasks sorted by due date", 5, 1),
    ("Tick tasks off", 4, 1),
    ("Reminder 2 days before a deadline", 4, 3),
    ("Colour per subject", 2, 1),
    ("Share tasks with classmates", 3, 5),
    ("Focus timer (25 minutes)", 3, 2),
    ("Progress percentage per subject", 4, 2),
    ("Dark mode", 2, 2),
    ("Upload photos of worksheets", 3, 4),
    ("Weekly summary", 3, 3),
    ("Chat with a tutor", 4, 5),
]


def score(impact, effort):
    """Higher impact and lower effort give a higher score."""
    return round(impact / effort, 2)


def bucket(impact, effort):
    if impact >= 4 and effort <= 2:
        return "MUST"
    if impact >= 4:
        return "SHOULD"
    if effort <= 2:
        return "LATER"
    return "SKIP"


ranked = sorted(features, key=lambda f: (score(f[1], f[2]), f[1]), reverse=True)

print(f"{'Feature':38} Impact Effort Score Bucket")
for name, impact, effort in ranked:
    print(f"{name:38} {impact:>6} {effort:>6} {score(impact, effort):>5} {bucket(impact, effort)}")

mvp = [f[0] for f in ranked if bucket(f[1], f[2]) == "MUST"]
should = [f[0] for f in ranked if bucket(f[1], f[2]) == "SHOULD"]
print()
print(f"MVP ({len(mvp)} features):")
for i, name in enumerate(mvp, 1):
    print(f"  {i}. {name}")
print("Next version (SHOULD):", ", ".join(should))
