"""
Extract the 96 weekly sessions of the GIAST NextGen Coders Lab Advanced Program
(ages 13-14) from the text of the 124-page presentation PDF.

Usage:  python scripts/extract_advanced.py <pdf-text-file> <out.json>

The text file is the plain-text extraction of
"GIAST NextGen Coders Lab Advanced Program Age 13 -14.pdf" (one block per slide,
each slide ending with a footer "... N / 124"). Every week slide starts with a
header such as:
  MODULE 1 • MONTH 1 • WEEK 4 PROJECT SESSION Advanced Python Foundations
The script keeps the PDF wording; it only re-joins lines that the PDF wrapped.
"""
import json
import re
import sys

HEADER = re.compile(r"^MODULE (\d) • MONTH (\d+) • WEEK (\d+) (CLASS SESSION|PROJECT SESSION|REVISION SESSION|ASSESSMENT) (.+)$")
FOOTER = re.compile(r"^GIAST • NextGen Coders Lab • Advanced Program • Ages 13–14 Module (\d) (\d+) / 124$")
TYPE = {"CLASS SESSION": "class", "PROJECT SESSION": "project", "REVISION SESSION": "revision", "ASSESSMENT": "assessment"}

SECTIONS = [
    "OBJECTIVE", "CONCEPTS", "GUIDED PRACTICE", "LIVE CODING / BUILD", "ASSIGNMENT",
    "PROJECT GOAL", "PLAN", "BUILD", "TEST & DEBUG", "IMPROVE", "PRESENT",
    "REVISION TOPICS", "PRACTICE PROBLEMS", "CODING CHALLENGES", "MOCK REVIEW / Q&A",
    "ASSESSMENT FOCUS", "THEORY REVIEW", "PRACTICAL CODING TEST", "LIVE CODING CHALLENGE",
    "DEBUGGING TASK", "EVALUATION RUBRIC",
]


def join_lines(lines):
    """Join wrapped lines into one string, mending words split with a hyphen."""
    out = ""
    for ln in lines:
        ln = ln.strip()
        if not ln:
            continue
        if not out:
            out = ln
        elif out.endswith("-") and not out.endswith(" -"):
            out += ln  # "Variable-" + "Length" -> "Variable-Length"
        else:
            out += " " + ln
    return re.sub(r"\s+", " ", out).strip()


def bullets(lines):
    items, cur = [], []
    for ln in lines:
        s = ln.strip()
        if not s:
            continue
        if s.startswith("• "):
            if cur:
                items.append(join_lines(cur))
            cur = [s[2:]]
        else:
            cur.append(s)
    if cur:
        items.append(join_lines(cur))
    return items


def numbered(lines):
    items, cur = [], []
    for ln in lines:
        s = ln.strip()
        if not s:
            continue
        m = re.match(r"^(\d+)\. (.*)$", s)
        if m:
            if cur:
                items.append(join_lines(cur))
            cur = [m.group(2)]
        else:
            cur.append(s)
    if cur:
        items.append(join_lines(cur))
    return items


def parse_block(head, body, page):
    mod, month, week, typ, month_name = head
    week = int(week)
    # Title: lines before the first section header. The PDF prints the 2-digit week number at the end of a title line.
    i = 0
    title_lines = []
    while i < len(body) and body[i].strip() not in SECTIONS and not body[i].startswith("LEARNING OUTCOME"):
        title_lines.append(body[i])
        i += 1
    tnum = f"{week:02d}"
    cleaned = []
    for ln in title_lines:
        ln = ln.strip()
        ln = re.sub(rf"\s{tnum}$", "", ln)
        if ln == tnum:
            continue
        cleaned.append(ln)
    title = join_lines(cleaned)
    title = re.sub(r"\s+—\s+", " — ", title)

    sections = {}
    current = None
    outcome = None
    for ln in body[i:]:
        s = ln.strip()
        if s in SECTIONS:
            current = s
            sections[current] = []
            continue
        if s.startswith("LEARNING OUTCOME"):
            current = "LEARNING OUTCOME"
            sections[current] = [s[len("LEARNING OUTCOME"):].strip()]
            continue
        if current:
            sections[current].append(ln)

    w = {
        "module": int(mod),
        "month": int(month),
        "monthName": month_name.strip(),
        "week": week,
        "type": TYPE[typ],
        "sourcePage": page,
        "title": title,
    }
    if "OBJECTIVE" in sections:
        text = join_lines(sections["OBJECTIVE"])
        m = re.match(r"^(.*?)\s*Why it matters:\s*(.*)$", text)
        if m:
            w["objective"], w["whyItMatters"] = m.group(1).strip(), m.group(2).strip()
        else:
            w["objective"] = text
    if "CONCEPTS" in sections:
        w["concepts"] = bullets(sections["CONCEPTS"])
    if "GUIDED PRACTICE" in sections:
        w["guidedPractice"] = bullets(sections["GUIDED PRACTICE"])
    if "LIVE CODING / BUILD" in sections:
        text_lines = sections["LIVE CODING / BUILD"]
        joined = "\n".join(text_lines)
        pm = re.search(r"Problem:(.*?)(?:\nSteps:|\nExpected output:|$)", joined, re.S)
        sm = re.search(r"Steps:\n(.*?)(?:\nExpected output:|$)", joined, re.S)
        em = re.search(r"Expected output:(.*)$", joined, re.S)
        w["liveCoding"] = {
            "problem": join_lines(pm.group(1).splitlines()) if pm else join_lines(text_lines),
            "steps": numbered(sm.group(1).splitlines()) if sm else [],
            "expectedOutput": join_lines(em.group(1).splitlines()) if em else "",
        }
    simple = {
        "ASSIGNMENT": "assignment",
        "PROJECT GOAL": "projectGoal",
        "IMPROVE": "improve",
        "PRESENT": "present",
        "ASSESSMENT FOCUS": "assessmentFocus",
        "PRACTICAL CODING TEST": "practicalTest",
        "LIVE CODING CHALLENGE": "liveChallenge",
        "DEBUGGING TASK": "debuggingTask",
        "LEARNING OUTCOME": "learningOutcome",
    }
    for k, f in simple.items():
        if k in sections:
            w[f] = join_lines(sections[k])
    lists = {
        "PLAN": "plan",
        "TEST & DEBUG": "testDebug",
        "REVISION TOPICS": "revisionTopics",
        "PRACTICE PROBLEMS": "practiceProblems",
        "CODING CHALLENGES": "codingChallenges",
        "MOCK REVIEW / Q&A": "mockReview",
        "THEORY REVIEW": "theoryReview",
    }
    for k, f in lists.items():
        if k in sections:
            w[f] = bullets(sections[k])
    if "BUILD" in sections:
        w["build"] = numbered(sections["BUILD"])
    if "EVALUATION RUBRIC" in sections:
        rub = []
        for ln in sections["EVALUATION RUBRIC"]:
            m = re.match(r"^(.*?)\s+(\d+)%$", ln.strip())
            if m:
                rub.append({"criterion": m.group(1).strip(), "weight": int(m.group(2))})
        w["rubric"] = rub
    return w


def main(src, dst):
    lines = open(src, encoding="utf-8").read().splitlines()
    weeks = []
    i = 0
    while i < len(lines):
        m = HEADER.match(lines[i].strip())
        if not m:
            i += 1
            continue
        j = i + 1
        body = []
        page = None
        while j < len(lines):
            f = FOOTER.match(lines[j].strip())
            if f:
                page = int(f.group(2))
                if int(f.group(1)) != int(m.group(1)):
                    raise SystemExit(f"Footer module mismatch at line {j + 1}")
                break
            body.append(lines[j])
            j += 1
        if page is None:
            raise SystemExit(f"No footer for week starting line {i + 1}")
        weeks.append(parse_block(m.groups(), body, page))
        i = j + 1
    nums = [w["week"] for w in weeks]
    assert nums == list(range(1, 97)), nums
    json.dump({"source": "GIAST NextGen Coders Lab Advanced Program Age 13 -14.pdf", "pages": 124, "weeks": weeks}, open(dst, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    counts = {}
    for w in weeks:
        counts[w["type"]] = counts.get(w["type"], 0) + 1
    print(len(weeks), "weeks", counts)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
