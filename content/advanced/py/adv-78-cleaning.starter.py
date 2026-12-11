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

# TODO 2: standardise school names (strip spaces, Title Case) and log each change.
# TODO 3: turn '64%' into 64.   TODO 4: remove exact duplicate rows.
# TODO 5: impossible marks (outside 0-100) and negative study hours become missing.
# TODO 6: fill missing study_hours with the median; drop rows with no mark; save clean.csv; print the log.
