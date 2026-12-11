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

# TODO 1: find missing, impossible (outside 0-16) and duplicate responses.
# TODO 2: build a clean list (convert types) and add a derived column sleep_band.
# TODO 3: write a data dictionary, then compare average focus for each sleep_band.
