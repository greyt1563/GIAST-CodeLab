# Week 78: Cleaning a messy dataset, with a change log
# SAMPLE DATA: invented and deliberately messy (typos, gaps, duplicates).
import csv
import statistics
from pathlib import Path

MESSY = """student,school,study_hours,mark
S01,North,4.2,76
S02,north,3.7,73
S03, South ,5.8,78
S04,NORTH,5.3,
S05,North,5.3,61
S05,North,5.3,61
S06,South,2.1,48
S07,North,,55
S08,north,1.2,920
S09,South,3.3,64%
S10,North,-1,52
S11,North,4.8,80
S12,South,2.6,58
"""
Path("messy.csv").write_text(MESSY)

with Path("messy.csv").open() as f:
    rows = list(csv.DictReader(f))
log = []
print(f"Loaded {len(rows)} rows")

# 1. Missing values per column  (pandas: df.isna().sum())
for col in rows[0]:
    missing = sum(1 for r in rows if r[col].strip() == "")
    print(f"  missing {col}: {missing}")

# 2. Standardise text  (pandas: df["school"].str.strip().str.title())
for r in rows:
    clean = r["school"].strip().title()
    if clean != r["school"]:
        log.append(f"{r['student']}: school '{r['school']}' -> '{clean}'")
        r["school"] = clean

# 3. Fix types: '64%' -> 64  (pandas: pd.to_numeric)
for r in rows:
    if r["mark"].endswith("%"):
        log.append(f"{r['student']}: mark '{r['mark']}' -> '{r['mark'][:-1]}' (removed %)")
        r["mark"] = r["mark"][:-1]

# 4. Remove exact duplicates  (pandas: df.drop_duplicates())
seen, unique = set(), []
for r in rows:
    key = tuple(r.values())
    if key in seen:
        log.append(f"{r['student']}: duplicate row removed")
        continue
    seen.add(key)
    unique.append(r)
rows = unique

# 5. Impossible values become missing (and are logged)
for r in rows:
    if r["mark"] and not 0 <= float(r["mark"]) <= 100:
        log.append(f"{r['student']}: mark {r['mark']} is impossible (0-100) -> treated as missing")
        r["mark"] = ""
    if r["study_hours"] and float(r["study_hours"]) < 0:
        log.append(f"{r['student']}: study_hours {r['study_hours']} is impossible -> treated as missing")
        r["study_hours"] = ""

# 6. Missing values: rule = fill study_hours with the median; drop rows with no mark (the label)
hours = [float(r["study_hours"]) for r in rows if r["study_hours"]]
median_hours = statistics.median(hours)
for r in rows:
    if not r["study_hours"]:
        log.append(f"{r['student']}: study_hours filled with the median {median_hours}")
        r["study_hours"] = str(median_hours)
dropped = [r["student"] for r in rows if not r["mark"]]
rows = [r for r in rows if r["mark"]]
log.append(f"dropped rows with no mark: {', '.join(dropped)}")

with Path("clean.csv").open("w", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=list(rows[0]))
    writer.writeheader()
    writer.writerows(rows)

print()
print("Change log:")
for line in log:
    print("  -", line)
marks = [float(r["mark"]) for r in rows]
print()
print(f"Saved clean.csv: {len(rows)} rows, schools {sorted({r['school'] for r in rows})}, mean mark {statistics.mean(marks):.1f}")
