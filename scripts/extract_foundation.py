"""Extract the 64 weekly session slides of the GIAST Foundation Program PDF.

Usage (any Python with pdfplumber 0.11):
    python scripts/extract_foundation.py Foundation_Program_Presentation.pdf content/source/foundation.pdf-extract.json

Every weekly slide uses a two-column grid with bold 11 pt section headers
(CONCEPTS, LIVE CODING, BUILD STEPS, ...). Each column is cropped separately
and its lines are grouped under the nearest header above them. Bullets (U+25CF)
start new list items; wrapped lines are joined to the item above.
The PDF holds no speaker notes, so none are extracted.
"""
import json
import re
import sys

import pdfplumber

SPLIT_X = 505      # left column ends / right column starts (points)
BODY_TOP = 150     # below the title/objective band
BODY_BOTTOM = 522  # above the footer "Foundation Program -- Week N"

HEADERS = {
    'CONCEPTS': 'concepts', 'LIVE CODING': 'liveCoding', 'GUIDED PRACTICE': 'guidedPractice',
    'ASSIGNMENT': 'assignment', 'LEARNING OUTCOME': 'learningOutcome',
    'BUILD STEPS (Plan + Code)': 'buildSteps', 'TEST & DEBUG': 'testDebug',
    'PRESENT & PEER REVIEW': 'presentReview', 'REVISION TOPICS': 'revisionTopics',
    'PRACTICE PROBLEMS': 'practiceProblems', 'CODING CHALLENGES': 'codingChallenges',
    'MOCK REVIEW / Q&A': 'mockReview', 'THEORY REVIEW': 'theoryReview',
    'PRACTICAL CODING TEST': 'practicalTest', 'LIVE CODING CHALLENGE': 'liveChallenge',
    'QUIZ QUESTIONS': 'quizQuestions', 'EVALUATION RUBRIC': 'rubric',
}
LIST_KEYS = {'concepts', 'guidedPractice', 'buildSteps', 'revisionTopics', 'practiceProblems',
             'codingChallenges', 'theoryReview', 'quizQuestions'}
BULLET = '●'
ARROW = '→'


def clean(s):
    s = s.replace('’', "'").replace('‘', "'").replace('“', '"').replace('”', '"')
    return re.sub(r'\s+', ' ', s).strip()


def is_header(line):
    c = line['chars'][0]
    return c['fontname'].endswith('Calibri-Bold') and abs(c['size'] - 11) < 0.6 and clean(line['text']) in HEADERS


def column(page, x0, x1):
    crop = page.crop((x0, BODY_TOP, x1, BODY_BOTTOM))
    return crop.extract_text_lines(return_chars=True)


def parse_column(lines, out):
    key = None
    for ln in lines:
        text = clean(ln['text'])
        if not text:
            continue
        if is_header(ln):
            key = HEADERS[text]
            out.setdefault(key, [] if key in LIST_KEYS else '')
            continue
        if key is None:
            continue
        if key in LIST_KEYS:
            if text.startswith(BULLET):
                out[key].append(text[1:].strip())
            elif out[key]:
                out[key][-1] += ' ' + text
            else:
                out[key].append(text)
        else:
            out[key] = (out[key] + ' ' + text).strip()


def split_live(txt):
    """'Problem: ... Steps: a -> b Expected Output: ...' into parts."""
    res = {}
    m = re.match(r'Problem:\s*(.*?)\s*(Steps:\s*(.*?))?\s*Expected Output:\s*(.*)$', txt)
    if not m:
        return {'raw': txt}
    res['problem'] = m.group(1)
    if m.group(3):
        res['steps'] = [clean(s) for s in m.group(3).split(ARROW) if clean(s)]
    res['expectedOutput'] = m.group(4)
    return res


FOOTER = re.compile(r'\s*Foundation Program\s*[\u2014-]+\s*Week \d+\s*')


def scrub(obj, page):
    """Remove footer text and the slide number that pdfplumber attaches to the last line."""
    if isinstance(obj, dict):
        return {k: scrub(v, page) for k, v in obj.items()}
    if isinstance(obj, list):
        return [scrub(v, page) for v in obj]
    if isinstance(obj, str):
        s = FOOTER.sub(' ', obj).strip()
        s = re.sub(r'\s+%d$' % page, '', s)
        s = re.sub(r'\s*\u2014\s*', ' \u2014 ', s)
        return re.sub(r'\s+', ' ', s).strip()
    return obj


def main(src, dst):
    weeks = []
    grades = []
    with pdfplumber.open(src) as pdf:
        for i, page in enumerate(pdf.pages):
            full = page.extract_text() or ''
            head = re.search(r'GRADE (\d) \S MONTH (\d+) \S WEEK (\d+)', full)
            if not head:
                g = re.search(r'WEEKLY TEACHING PLAN \S GRADE (\d)', full)
                if g:
                    grades.append({'grade': int(g.group(1)), 'sourcePage': i + 1, 'text': clean(full)})
                continue
            top = page.crop((0, 0, page.width, BODY_TOP + 8)).extract_text_lines(return_chars=True)
            title_parts = [clean(l['text']) for l in top if l['chars'][0]['size'] > 20]
            intro = ''
            for l in top:
                t = clean(l['text'])
                if re.match(r'^(Objective|Session Focus|Project Goal|Assessment Focus):', t) or (intro and l['chars'][0]['size'] < 14 and not t.startswith('GRADE')):
                    if l['chars'][0]['size'] < 20:
                        intro = (intro + ' ' + t).strip()
            label, _, intro_text = intro.partition(':')
            w = {
                'grade': int(head.group(1)), 'month': int(head.group(2)), 'week': int(head.group(3)),
                'sourcePage': i + 1, 'title': clean(' '.join(title_parts)),
                'introLabel': label.strip(), 'intro': intro_text.strip(),
            }
            body = {}
            parse_column(column(page, 0, SPLIT_X), body)
            parse_column(column(page, SPLIT_X, page.width), body)
            if 'liveCoding' in body:
                body['liveCoding'] = split_live(body['liveCoding'])
            # Week 64 carries an extra FINAL SUBMISSION line after the outcome.
            lo = body.get('learningOutcome', '')
            if 'FINAL SUBMISSION:' in lo:
                lo, _, fs = lo.partition('FINAL SUBMISSION:')
                body['learningOutcome'] = lo.strip()
                body['finalSubmission'] = fs.strip()
            w.update(body)
            weeks.append(scrub(w, i + 1))
    weeks.sort(key=lambda x: x['week'])
    json.dump({'source': 'Foundation_Program_Presentation.pdf', 'pages': 91, 'speakerNotes': None,
               'grades': grades, 'weeks': weeks}, open(dst, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    print(len(weeks), 'weeks;', [x['week'] for x in weeks if 'learningOutcome' not in x and 'rubric' not in x])


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
