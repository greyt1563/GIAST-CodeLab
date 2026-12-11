# Week 76: Build your own dataset - check, document and extend survey data
# Question: "Do students who sleep more feel more focused in class?"
# Hypothesis: more sleep -> higher focus rating.
# SAMPLE DATA: 32 invented, ANONYMOUS survey responses (no names, ages only as year group).
# Consent note shown on the survey: "Answers are anonymous, used only for our class project,
# and you can skip any question or stop at any time."
import csv
import random
from collections import Counter
from pathlib import Path

rng = random.Random(76)
responses = []
for i in range(1, 31):
    sleep = round(rng.uniform(6.0, 10.0) * 2) / 2
    screen_before_bed = rng.choice(["none", "under 30 min", "30-60 min", "over 1 hour"])
    focus = max(1, min(5, round(1 + (sleep - 6) * 0.8 + rng.gauss(0, 0.7))))
    responses.append([f"R{i:02}", rng.choice(["Year 8", "Year 9"]), sleep, screen_before_bed, focus])
responses.append(["R31", "Year 9", 25, "none", 4])        # impossible value (typo?)
responses.append(["R32", "Year 8", "", "30-60 min", 3])   # missing answer
responses.append(responses[4][:])                         # accidental double submission

COLUMNS = ["response_id", "year_group", "sleep_hours", "screen_before_bed", "focus_1_to_5"]
with Path("survey.csv").open("w", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(COLUMNS)
    writer.writerows(responses)
with Path("survey.csv").open() as f:
    data = list(csv.DictReader(f))
print(f"Loaded {len(data)} responses")

# --- Test & debug the data ---
missing = [r["response_id"] for r in data if r["sleep_hours"] == ""]
impossible = [r["response_id"] for r in data if r["sleep_hours"] and not 0 <= float(r["sleep_hours"]) <= 16]
ids = Counter(r["response_id"] for r in data)
duplicates = [k for k, v in ids.items() if v > 1]
print(f"missing sleep_hours: {missing}")
print(f"impossible sleep_hours (outside 0-16): {impossible}")
print(f"duplicate submissions: {duplicates}")
print(f"year groups: {dict(Counter(r['year_group'] for r in data))}  (is the class fairly represented?)")

seen, clean = set(), []
for r in data:
    if r["response_id"] in seen or r["response_id"] in missing + impossible:
        continue
    seen.add(r["response_id"])
    r["sleep_hours"] = float(r["sleep_hours"])
    r["focus_1_to_5"] = int(r["focus_1_to_5"])
    # Improve: a derived column
    r["sleep_band"] = "under 7.5 h" if r["sleep_hours"] < 7.5 else "7.5-9 h" if r["sleep_hours"] <= 9 else "over 9 h"
    clean.append(r)
print(f"\nClean rows: {len(clean)}")

print("\nData dictionary")
for col, meaning in [
    ("response_id", "text, anonymous code R01..R32 (not a name)"),
    ("year_group", "category: Year 8 / Year 9"),
    ("sleep_hours", "number, hours slept on a school night (0-16)"),
    ("screen_before_bed", "category: none / under 30 min / 30-60 min / over 1 hour"),
    ("focus_1_to_5", "number, self-rated focus in class (1 = low, 5 = high)"),
    ("sleep_band", "derived category from sleep_hours"),
]:
    print(f"  {col:18} {meaning}")

print("\nFirst observation:")
for band in ["under 7.5 h", "7.5-9 h", "over 9 h"]:
    group = [r["focus_1_to_5"] for r in clean if r["sleep_band"] == band]
    if group:
        print(f"  {band:12} average focus {sum(group) / len(group):.1f} (n={len(group)})")
print("This supports the hypothesis for this sample, but it is small and self-reported.")
