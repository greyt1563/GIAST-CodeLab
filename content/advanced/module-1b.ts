import type { GitSimActivity, RubricActivity } from '../../src/activities/types';
import type { AdvancedLessonContent } from '../../src/courses/types';
import { bug, checklist, match, mc, order, q, quiz, sort, tf } from '../helpers';
import { FILES_ADAPTATION, GIT_ADAPTATION, MODULES_ADAPTATION, py } from './shared';

/** Module 1 · Python & Problem Solving, Months 4–6 (Weeks 13–24). Source PDF pages 21–32. */

const rubric = (title: string, criteria: [string, number][]): RubricActivity => ({
  type: 'rubric',
  title,
  prompt: 'Score your own work honestly against the PDF rubric (points = the rubric percentage). Then show it to your teacher.',
  criteria: criteria.map(([label, max]) => ({ label, max })),
  bands: [
    { min: 85, label: 'Excellent: ready to move on, add an extension challenge.' },
    { min: 65, label: 'Secure: revise the lowest criterion once more.' },
    { min: 0, label: 'Developing: plan a revision session on the lowest two criteria.' },
  ],
});

const GIT_21: GitSimActivity = {
  type: 'git-sim',
  title: 'Git simulator: records/README.md',
  prompt: 'Edit the README, then git add, git commit with a message that explains WHY, and look at git log. Make at least 4 commits.',
  fileName: 'README.md',
  starterContent: '# Student Records\n\nA command-line tool to search and update student records.\n',
  minCommits: 4,
};

export const lessons: AdvancedLessonContent[] = [
  {
    week: 13,
    platform: 'python',
    activityLabel: 'Python Lab: Word Finder (linear search returning every index, with a comparison counter)',
    hook: 'Before writing fast code you need to know what your code is really doing. Today you trace an algorithm by hand and count every comparison it makes.',
    explain: [
      'Decomposition: break a problem into smaller steps you can each solve. Write them as pseudocode (structured English) or a flowchart before coding.',
      'Tracing (a dry run) means stepping through code by hand with a table of variable values. It shows what code really does, not what you hope it does.',
      'Linear search checks items one at a time from the start. It works on any list, sorted or not.',
      'Count comparisons to judge an algorithm: best case 1 (target is first), worst case n (target is last or missing), about n/2 on average.',
      'Decide what a search returns: the first index, every index, -1 for “not found”, or simply True/False.',
    ],
    vocab: {
      Algorithm: 'A precise, step-by-step method for solving a problem.',
      Pseudocode: 'Structured plain-language steps written before code.',
      'Trace table': 'A table recording each variable’s value at each step.',
      'Linear search': 'Check every item in order until the target is found.',
      'Worst case': 'The input that makes an algorithm do the most work.',
    },
    handsOn: {
      intro: 'Put the linear-search pseudocode in order.',
      activity: order('Linear search pseudocode', 'Arrange the steps.', [
        'SET comparisons TO 0',
        'FOR each index i in the list',
        '    ADD 1 TO comparisons',
        '    IF list[i] equals target THEN RETURN i',
        'END FOR',
        'RETURN -1 (not found)',
      ]),
    },
    environment: py(
      'adv-13-word-finder.py',
      `# Week 13: Word Finder (linear search)
import random

def linear_search(items, target):
    """Return (first index or -1, number of comparisons)."""
    comparisons = 0
    for i in range(len(items)):
        comparisons += 1
        if items[i] == target:
            return i, comparisons
    return -1, comparisons


def find_all(items, target):
    """Return every index where target appears."""
    return [i for i, item in enumerate(items) if item == target]


words = ["cat", "dog", "owl", "cat", "fox", "bee", "cat", "emu"]
print(linear_search(words, "fox"))   # (4, 5)
print(linear_search(words, "yak"))   # (-1, 8): worst case
print(find_all(words, "cat"))        # [0, 3, 6]

random.seed(1)
for size in (10, 100, 1000):
    data = [random.randint(1, 10_000) for _ in range(size)]
    index, count = linear_search(data, -1)      # -1 is never in the list
    print(f"n = {size:>4}: {count} comparisons (worst case)")

# YOUR TURN
# 1. Write second_largest(nums) WITHOUT sorting (one pass, two variables).
# 2. Trace it on [4, 9, 2, 9, 7] in a comment table: step | n | largest | second.
# 3. What should second_largest([5, 5]) return? Decide, then handle it.
`,
      `def second_largest(nums):
    """Return the second-largest DISTINCT value, or None if there is none."""
    largest = second = None
    for n in nums:
        if largest is None or n > largest:
            if largest is not None:
                second = largest
            largest = n
        elif n != largest and (second is None or n > second):
            second = n
    return second

# Trace on [4, 9, 2, 9, 7]:
# n | largest | second
# 4 |    4    | None
# 9 |    9    |   4
# 2 |    9    |   4
# 9 |    9    |   4   (equal to largest: ignored)
# 7 |    9    |   7
print(second_largest([4, 9, 2, 9, 7]))  # 7
print(second_largest([5, 5]))           # None: no second distinct value
print(second_largest([]))               # None
`,
      '(4, 5), (-1, 8) and [0, 3, 6], then the worst-case comparison counts 10, 100 and 1000: the work grows in step with the list size.',
    ),
    challenge: {
      criteria: [
        'second_largest() works without sorting.',
        'A variable trace table is written for one example.',
        'Edge cases (duplicates, one item, empty list) are decided and handled.',
        'You can state the best and worst case number of comparisons.',
      ],
    },
    debug: {
      intro: 'This search always says “not found”, even when the word is in the list.',
      activity: bug(
        'Return too early',
        'Which line is wrong?',
        ['def linear_search(items, target):', '    for i in range(len(items)):', '        if items[i] == target:', '            return i', '        return -1'],
        4,
        ['Un-indent it so return -1 runs after the loop finishes', 'Change it to return 0', 'Delete line 4'],
        'return -1 is inside the loop, so the function gives up after checking only the first item.',
        true,
      ),
    },
    check: quiz([
      q('Linear search on 1000 items: worst-case comparisons?', ['1000', '10', '500', '1'], 0),
      q('Does linear search need sorted data?', ['No, it works on any list', 'Yes, always', 'Only for numbers', 'Only for strings'], 0),
      q('What is a trace table for?', ['Following variable values step by step by hand', 'Making code run faster', 'Drawing charts', 'Storing data in a file'], 0),
    ]),
  },
  {
    week: 14,
    platform: 'python',
    activityLabel: 'Python Lab: Guess-the-Number Solver with binary search and step printing',
    hook: 'I am thinking of a number from 1 to 1,000,000. You can find it in 20 guesses or fewer, if you use the right algorithm.',
    explain: [
      'Binary search works on SORTED data. Look at the middle item; if the target is smaller, throw away the right half, otherwise throw away the left half. Repeat.',
      'Three pointers: low, high and mid = (low + high) // 2. The loop runs while low <= high.',
      'Loop invariant: if the target is in the list, it is always between low and high.',
      'Each step halves the search space, so at most about log₂(n) steps are needed: 1,000,000 items need about 20 steps.',
      'Off-by-one errors are the classic bug: using low < high, or setting high = mid instead of mid - 1.',
    ],
    vocab: {
      'Binary search': 'Find a target in sorted data by repeatedly halving the search range.',
      'Divide and conquer': 'Solve a problem by splitting it into smaller parts.',
      Precondition: 'Something that must be true before an algorithm runs (here: sorted data).',
      Invariant: 'A fact that stays true on every loop step.',
      'log₂(n)': 'How many times n can be halved before reaching 1.',
      'Off-by-one error': 'A loop or index that is wrong by exactly one.',
    },
    handsOn: {
      intro: 'Binary search for 37 in [3, 8, 15, 21, 29, 37, 44, 52, 60]. Answer step by step.',
      activity: mc('Trace binary search', 'Follow low, high and mid.', [
        q('Step 1: low = 0, high = 8. What is mid, and the item there?', ['mid = 4, item 29', 'mid = 5, item 37', 'mid = 4, item 37', 'mid = 3, item 21'], 0, '(0 + 8) // 2 = 4, and items[4] is 29.'),
        q('29 < 37, so what happens next?', ['low = 5', 'high = 3', 'low = 4', 'The search stops'], 0, 'The target must be to the right of mid, so low = mid + 1.'),
        q('Step 2: low = 5, high = 8. mid = ?', ['6 (item 44)', '5 (item 37)', '7 (item 52)', '4 (item 29)'], 0, '(5 + 8) // 2 = 6.'),
        q('44 > 37, so…', ['high = 5', 'low = 7', 'high = 6', 'found'], 0, 'high = mid - 1 = 5.'),
        q('Step 3: low = 5, high = 5. Result?', ['Found 37 at index 5 after 3 steps', 'Not found', 'Found at index 6', 'An infinite loop'], 0),
      ]),
    },
    environment: py(
      'adv-14-binary-search.py',
      `# Week 14: Guess-the-Number Solver (binary search)

def binary_search(sorted_list, target, show=False):
    """Return (index or -1, steps)."""
    low, high = 0, len(sorted_list) - 1
    steps = 0
    while low <= high:
        steps += 1
        mid = (low + high) // 2
        if show:
            print(f"  step {steps}: low={low} high={high} mid={mid} value={sorted_list[mid]}")
        if sorted_list[mid] == target:
            return mid, steps
        if sorted_list[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1, steps


small = [3, 8, 15, 21, 29, 37, 44, 52, 60, 71, 77, 83, 90, 95, 99]
print(binary_search(small, 37, show=True))

numbers = list(range(1, 1_000_001))
secret = 777_777
index, steps = binary_search(numbers, secret)
print(f"Found {numbers[index]:,} in {steps} steps (linear search would need {index + 1:,})")

for target in (1, 1_000_000, 0):        # start, end and missing
    print(target, binary_search(numbers, target))

# YOUR TURN
# 1. Make a table of comparisons for linear vs binary search on lists of
#    10, 100, 1,000 and 10,000 items (search for a missing value: the worst case).
# 2. What happens if the list is NOT sorted? Try binary_search([9, 2, 7, 4], 7).
`,
      `def linear_steps(items, target):
    steps = 0
    for item in items:
        steps += 1
        if item == target:
            break
    return steps

def binary_steps(items, target):
    low, high, steps = 0, len(items) - 1, 0
    while low <= high:
        steps += 1
        mid = (low + high) // 2
        if items[mid] == target:
            break
        if items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return steps

print(f"{'n':>7} | {'linear':>7} | {'binary':>6}")
for n in (10, 100, 1_000, 10_000):
    data = list(range(n))
    print(f"{n:>7} | {linear_steps(data, -1):>7} | {binary_steps(data, -1):>6}")

# Unsorted input breaks the precondition: 7 is in the list but may not be found.
print("Unsorted:", binary_steps([9, 2, 7, 4], 7), "steps, and the answer cannot be trusted")
`,
      'Three printed steps ending at (5, 3), then “Found 777,777 in 17 steps (linear search would need 777,777)”, and results for the start, end and a missing number.',
    ),
    challenge: {
      criteria: [
        'A table of comparisons for 10, 100, 1,000 and 10,000 items, linear vs binary.',
        'Tests for the target at the start, at the end and missing.',
        'A sentence explaining why binary search needs sorted data.',
      ],
    },
    debug: {
      intro: 'This binary search never finishes when the target is missing.',
      activity: bug(
        'Infinite loop',
        'Which line is the off-by-one bug?',
        ['while low <= high:', '    mid = (low + high) // 2', '    if items[mid] < target:', '        low = mid', '    else:', '        high = mid - 1'],
        3,
        ['        low = mid + 1', '        low = mid - 1', '        high = mid'],
        'low = mid can leave low unchanged, so the loop repeats forever. mid has already been checked, so skip past it with mid + 1.',
        true,
      ),
    },
    check: quiz([
      q('About how many steps does binary search need for 1,000,000 sorted items?', ['20', '1,000,000', '500,000', '1,000'], 0, '2²⁰ ≈ 1,048,576.'),
      q('What must be true before binary search?', ['The data is sorted', 'The data has no duplicates', 'The data is numbers only', 'The list is short'], 0),
      q('Doubling the list size adds how many binary-search steps?', ['About 1', 'It doubles them', 'About 10', 'None'], 0, 'One extra halving handles twice as much data.'),
    ]),
  },
  {
    week: 15,
    platform: 'python',
    activityLabel: 'Python Lab: Duplicate Finder benchmark, nested loops O(n²) vs set O(n), timed with perf_counter',
    hook: 'Two programs give the same answer. One takes a blink, the other takes minutes on big data. Today you learn to predict which is which.',
    explain: [
      'Measure growth by counting operations, not seconds: seconds depend on the computer, growth does not.',
      'O(1): the same work whatever the size (dictionary lookup). O(log n): halving (binary search). O(n): one pass (linear search). O(n²): a loop inside a loop over the same data.',
      'Nested loops over n items do about n × n work: 10× more data means about 100× more time.',
      'Trade-offs: a set uses extra memory to make lookups fast. Often the best optimisation is removing repeated work.',
      'time.perf_counter() measures short durations accurately: start = perf_counter(); …; elapsed = perf_counter() - start.',
    ],
    vocab: {
      'Big-O': 'A way to describe how an algorithm’s work grows with input size.',
      'O(1)': 'Constant time: does not grow with n.',
      'O(n)': 'Linear: work grows in step with n.',
      'O(n²)': 'Quadratic: doubling n makes about 4× the work.',
      Benchmark: 'A measured comparison of speed.',
    },
    handsOn: {
      intro: 'Classify each snippet by how its work grows with n (the length of data).',
      activity: sort('Growth rates', 'Sort each snippet.', ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], [
        ['ages["Ana"] (dictionary lookup)', 0],
        ['data[0] (first item)', 0],
        ['binary search in sorted data', 1],
        ['sum(data)', 2],
        ['for x in data: if x == target', 2],
        ['for a in data: for b in data: compare a and b', 3],
      ]),
    },
    environment: py(
      'adv-15-duplicate-finder.py',
      `# Week 15: Big-O in practice: two duplicate finders
import random
import time

def duplicates_slow(items):
    """Nested loops: compares every pair. O(n²)."""
    found = []
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            if items[i] == items[j] and items[i] not in found:
                found.append(items[i])
    return found


def duplicates_fast(items):
    """One pass with a set. O(n)."""
    seen, found = set(), set()
    for item in items:
        if item in seen:
            found.add(item)
        seen.add(item)
    return list(found)


random.seed(4)
print(f"{'n':>6} | {'slow (s)':>9} | {'fast (s)':>9}")
for n in (250, 500, 1000, 2000):
    data = [random.randint(1, n * 10) for _ in range(n)]
    t0 = time.perf_counter()
    slow = duplicates_slow(data)
    t1 = time.perf_counter()
    fast = duplicates_fast(data)
    t2 = time.perf_counter()
    assert sorted(slow) == sorted(fast)        # same answer!
    print(f"{n:>6} | {t1 - t0:>9.4f} | {t2 - t1:>9.5f}")

# YOUR TURN
# 1. Describe the pattern: when n doubles, what happens to each column?
# 2. "Two-sum": do two numbers in a list add up to target?
#    Write has_pair_slow (nested loops) and has_pair_fast (a set of seen numbers).
#    Explain in a comment which is more efficient and why.
`,
      `import random
import time

def has_pair_slow(nums, target):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return True
    return False

def has_pair_fast(nums, target):
    seen = set()
    for n in nums:
        if target - n in seen:     # O(1) set lookup
            return True
        seen.add(n)
    return False

random.seed(2)
nums = [random.randint(1, 1_000_000) for _ in range(2000)]
target = -5                        # impossible: forces the worst case
for fn in (has_pair_slow, has_pair_fast):
    t = time.perf_counter()
    result = fn(nums, target)
    print(f"{fn.__name__}: {result} in {time.perf_counter() - t:.4f} s")
print(has_pair_fast([3, 8, 11, 4], 15), has_pair_slow([3, 8, 11, 4], 15))
# The fast version is O(n): one pass and a set lookup per number.
# The slow version is O(n²): it checks every pair, about n²/2 additions.
`,
      'A timing table: when n doubles, the slow column grows about 4× while the fast column barely moves.',
    ),
    challenge: {
      criteria: [
        'Two solutions to the two-sum question, one O(n²) and one O(n).',
        'Both give the same answers on the same tests.',
        'A written explanation of which is more efficient and why.',
      ],
    },
    debug: {
      intro: 'This “fast” duplicate checker is still slow on big data.',
      activity: bug(
        'Hidden O(n²)',
        'Which line makes it quadratic?',
        ['seen = []', 'for item in items:', '    if item in seen:', '        print("duplicate", item)', '    seen.append(item)'],
        0,
        ['seen = set()  (and seen.add(item) at the end)', 'seen = {}', 'seen = ()'],
        '“item in seen” on a list checks every item, so the loop is O(n²). A set makes each check O(1).',
        true,
      ),
    },
    check: quiz([
      q('An O(n²) algorithm takes 1 second for 1,000 items. About how long for 2,000?', ['4 seconds', '2 seconds', '1 second', '1,000 seconds'], 0),
      q('What is the growth rate of this code?', ['O(n²)', 'O(n)', 'O(1)', 'O(log n)'], 0, 'A loop over n inside a loop over n.', ['for a in data:', '    for b in data:', '        if a + b == 10:', '            count += 1']),
      q('Why compare growth instead of seconds?', ['Seconds depend on the computer; growth does not', 'Seconds cannot be measured', 'Growth is always smaller', 'Python has no timer'], 0),
    ]),
  },
  {
    week: 16,
    platform: 'revision',
    activityLabel: 'Checkpoint 1: theory review, practical CSV test in Python Lab, 4 planted bugs, self-scored rubric',
    adaptation: FILES_ADAPTATION,
    hook: 'Checkpoint 1 is a chance to show what you can do independently, and to find out which topics to strengthen. It is low stakes: honesty matters more than the score.',
    explain: [
      'Focus: Months 1–4: functions, modules, data structures, files, exceptions, tracing and searching.',
      'The practical test: a small program that loads a CSV, cleans invalid rows and reports totals, using functions in a module. The Python Lab below has a starter for it.',
      'The debugging task has 4 planted bugs: a scope error, an off-by-one, a file-path issue and an unhandled exception. Find them one at a time: reproduce, isolate, fix, verify.',
      'Explain your steps aloud during the live challenge: the rubric gives marks for explanation, not just correct code.',
    ],
    vocab: {
      Checkpoint: 'A short assessment that shows progress and gaps.',
      Rubric: 'The list of criteria and weights used to score work.',
      'Planted bug': 'A mistake placed in code on purpose for you to find.',
    },
    handsOn: {
      intro: 'Theory review: choose the right data structure and justify it.',
      activity: mc('Theory review', 'Answer as you would explain it to the assessor.', [
        q('Which structure for “has this student ID already registered?” checked 10,000 times a day?', ['A set', 'A list', 'A tuple', 'A string'], 0, 'Fast membership tests.'),
        q('Which structure keeps the order of moves in a game for replay?', ['A list', 'A set', 'A dictionary keyed by colour', 'A float'], 0),
        q('Which structure maps country → capital?', ['A dictionary', 'A list of tuples sorted by size', 'A set', 'A string'], 0),
        q('Binary search on 64 sorted items needs at most…', ['7 comparisons', '64 comparisons', '32 comparisons', '1 comparison'], 0, '64 → 32 → 16 → 8 → 4 → 2 → 1: up to 7 checks.'),
        q('What does the __main__ guard prevent?', ['Demo code running when the module is imported', 'All errors', 'Slow code', 'Files being deleted'], 0),
      ]),
    },
    environment: py(
      'adv-16-checkpoint-1.py',
      `# Week 16 Checkpoint 1: debugging task (4 planted bugs) + practical test starter
# PART A: this program has 4 planted bugs: a scope error, an off-by-one,
# a file-path issue and an unhandled exception. Fix them one at a time.
import csv
from pathlib import Path

Path("data").mkdir(exist_ok=True)
Path("data/marks.csv").write_text("name,mark\\nAna,78\\nBen,abc\\nChen,94\\nDara,\\nEli,85\\n", encoding="utf-8")

count = 0

def load(path):
    rows = []
    with open(path, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            rows.append(row)
    return rows

def clean(rows):
    good = []
    for row in rows:
        mark = int(row["mark"])                 # bug: crashes on "abc" and ""
        good.append({"name": row["name"], "mark": mark})
        count += 1                              # bug: scope
    return good

def top_n(rows, n):
    ranked = sorted(rows, key=lambda r: r["mark"], reverse=True)
    return ranked[:n - 1]                       # bug: off-by-one

try:
    rows = clean(load("marks.csv"))             # bug: the file is in the data folder
    print("Top 2:", top_n(rows, 2))
    print("Clean rows:", count)
except Exception as err:
    print("The program failed:", type(err).__name__, "-", err)

# PART B (practical test): put load, clean and a report_totals() function in a module,
# report the class total and average, and say how many rows were skipped.
`,
      `import csv
from pathlib import Path

Path("data").mkdir(exist_ok=True)
Path("data/marks.csv").write_text("name,mark\\nAna,78\\nBen,abc\\nChen,94\\nDara,\\nEli,85\\n", encoding="utf-8")

def load(path):
    with open(path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))

def clean(rows):
    """Return (good rows, number skipped). No global counter needed."""
    good, skipped = [], 0
    for row in rows:
        try:
            mark = int(row["mark"])
        except ValueError:
            skipped += 1
            continue
        good.append({"name": row["name"], "mark": mark})
    return good, skipped

def top_n(rows, n):
    return sorted(rows, key=lambda r: r["mark"], reverse=True)[:n]

def report_totals(rows, skipped):
    marks = [r["mark"] for r in rows]
    print(f"Rows used: {len(rows)}, skipped: {skipped}")
    print(f"Total: {sum(marks)}, average: {sum(marks) / len(marks):.1f}")

rows, skipped = clean(load(Path("data") / "marks.csv"))
print("Top 2:", top_n(rows, 2))
report_totals(rows, skipped)
`,
      'As given, the program prints “The program failed: FileNotFoundError …”. After all four fixes it prints the top 2 (Chen 94, Eli 85) and a count of 3 clean rows.',
    ),
    challenge: {
      criteria: [
        'All 4 planted bugs found, fixed and explained (scope, off-by-one, file path, unhandled exception).',
        'Practical test: load, clean and report functions, with skipped rows counted.',
        'Live challenge: a new search problem solved while explaining each step aloud.',
        'Rubric self-score completed and the weakest topic noted for revision.',
      ],
      activity: rubric('Checkpoint 1 rubric (from the PDF)', [
        ['Concept understanding', 20],
        ['Problem solving', 25],
        ['Correctness', 20],
        ['Code quality', 15],
        ['Debugging', 10],
        ['Explanation', 10],
      ]),
    },
    debug: {
      intro: 'Which planted bug is which? Match each symptom to its cause.',
      activity: match(
        'Diagnose the symptoms',
        'Match the symptom to the bug.',
        [
          ['UnboundLocalError: count', 'Scope error: assigning a global inside a function'],
          ['Top 2 shows only one name', 'Off-by-one in the slice [:n - 1]'],
          ['FileNotFoundError: marks.csv', 'File-path issue: the file is in data/'],
          ['ValueError: invalid literal for int()', 'Unhandled exception on bad data'],
        ],
        'Symptom',
        'Cause',
      ),
    },
    check: quiz([
      q('What is the best first step when a bug appears?', ['Reproduce it reliably', 'Rewrite the whole program', 'Delete the failing line', 'Ignore it'], 0, 'Reproduce → isolate → fix → verify.'),
      q('Which rubric criterion has the highest weight in Checkpoint 1?', ['Problem solving (25%)', 'Debugging (10%)', 'Explanation (10%)', 'Code quality (15%)'], 0),
      q('Why is except Exception at the top level hiding the real bugs here?', ['It turns every error into one vague message', 'It fixes them', 'It makes the file load', 'It is required'], 0),
    ]),
  },
  {
    week: 17,
    platform: 'python',
    activityLabel: 'Python Lab: bubble sort and selection sort with comparison and swap counters',
    hook: 'Leaderboards, search results and playlists are all sorted. Today you write your first two sorting algorithms and count exactly how hard they work.',
    explain: [
      'Bubble sort walks through the list swapping neighbours that are in the wrong order. After each pass, the largest remaining value has “bubbled” to the end.',
      'Selection sort finds the smallest remaining value and swaps it into the next position.',
      'Both make about n²/2 comparisons: doubling the data means about 4× the work.',
      'Early exit: if a whole bubble-sort pass makes no swaps, the list is already sorted, so stop.',
      'Swaps and comparisons are different costs: selection sort makes at most n − 1 swaps.',
    ],
    vocab: {
      Pass: 'One complete walk through the list.',
      Swap: 'Exchange two items’ positions.',
      'Bubble sort': 'Repeatedly swap adjacent out-of-order pairs.',
      'Selection sort': 'Repeatedly select the minimum and move it to the front.',
      'Early exit': 'Stop as soon as no more work is needed.',
    },
    handsOn: {
      intro: 'Bubble sort, first pass on [5, 1, 4, 2, 8].',
      activity: mc('Trace one pass', 'Follow each comparison.', [
        q('Compare 5 and 1. The list becomes…', ['[1, 5, 4, 2, 8]', '[5, 1, 4, 2, 8]', '[1, 4, 5, 2, 8]', '[5, 4, 1, 2, 8]'], 0),
        q('Compare 5 and 4. The list becomes…', ['[1, 4, 5, 2, 8]', '[1, 5, 4, 2, 8]', '[4, 1, 5, 2, 8]', '[1, 4, 2, 5, 8]'], 0),
        q('After the whole first pass the list is…', ['[1, 4, 2, 5, 8]', '[1, 2, 4, 5, 8]', '[5, 1, 4, 2, 8]', '[1, 4, 5, 2, 8]'], 0, '5 and 2 swap; 5 and 8 do not.'),
        q('Which value is guaranteed to be in its final place after pass 1?', ['8, the largest', '1, the smallest', '4', 'None'], 0),
      ]),
    },
    environment: py(
      'adv-17-bubble-selection.py',
      `# Week 17: Bubble sort and selection sort, with counters
import random

def bubble_sort(data):
    items = data.copy()
    comparisons = swaps = 0
    n = len(items)
    for end in range(n - 1, 0, -1):
        swapped = False
        for i in range(end):
            comparisons += 1
            if items[i] > items[i + 1]:
                items[i], items[i + 1] = items[i + 1], items[i]
                swaps += 1
                swapped = True
        if not swapped:          # early exit: already sorted
            break
    return items, comparisons, swaps


def selection_sort(data):
    items = data.copy()
    comparisons = swaps = 0
    for start in range(len(items) - 1):
        smallest = start
        for i in range(start + 1, len(items)):
            comparisons += 1
            if items[i] < items[smallest]:
                smallest = i
        if smallest != start:
            items[start], items[smallest] = items[smallest], items[start]
            swaps += 1
    return items, comparisons, swaps


random.seed(17)
numbers = [random.randint(1, 99) for _ in range(20)]
print("Input:    ", numbers)
b, bc, bs = bubble_sort(numbers)
s, sc, ss = selection_sort(numbers)
print("Bubble:   ", b)
print("Selection:", s)
print(f"{'Algorithm':<10}{'Comparisons':>12}{'Swaps':>7}")
print(f"{'bubble':<10}{bc:>12}{bs:>7}")
print(f"{'selection':<10}{sc:>12}{ss:>7}")
assert b == s == sorted(numbers)

# YOUR TURN
# 1. Add a descending=False parameter to both sorts.
# 2. Sort a list of student dictionaries by "marks" (compare item["marks"]).
# 3. Run bubble_sort on an already-sorted list. How many comparisons now? Why?
`,
      `def bubble_sort(data, key=lambda x: x, descending=False):
    items = data.copy()
    n = len(items)
    for end in range(n - 1, 0, -1):
        swapped = False
        for i in range(end):
            a, b = key(items[i]), key(items[i + 1])
            if (a < b) if descending else (a > b):
                items[i], items[i + 1] = items[i + 1], items[i]
                swapped = True
        if not swapped:
            break
    return items

def selection_sort(data, key=lambda x: x, descending=False):
    items = data.copy()
    for start in range(len(items) - 1):
        best = start
        for i in range(start + 1, len(items)):
            better = key(items[i]) > key(items[best]) if descending else key(items[i]) < key(items[best])
            if better:
                best = i
        items[start], items[best] = items[best], items[start]
    return items

print(bubble_sort([5, 1, 4, 2, 8], descending=True))
print(selection_sort([5, 1, 4, 2, 8], descending=True))
students = [{"name": "Ana", "marks": 78}, {"name": "Ben", "marks": 55}, {"name": "Chen", "marks": 94}]
print([s["name"] for s in bubble_sort(students, key=lambda s: s["marks"], descending=True)])
print([s["name"] for s in selection_sort(students, key=lambda s: s["marks"])])
`,
      'The 20 random numbers, the same sorted list from both algorithms, and a table: both make up to 190 comparisons, while selection sort makes far fewer swaps.',
    ),
    challenge: {
      criteria: [
        'Both sorts can sort in descending order.',
        'Both can sort student dictionaries by marks.',
        'The comparison count on already-sorted data is explained (early exit).',
      ],
    },
    debug: {
      intro: 'This bubble sort crashes with IndexError: list index out of range.',
      activity: bug(
        'Past the end',
        'Which line goes one step too far?',
        ['for end in range(len(items) - 1, 0, -1):', '    for i in range(end + 1):', '        if items[i] > items[i + 1]:', '            items[i], items[i + 1] = items[i + 1], items[i]'],
        1,
        ['    for i in range(end):', '    for i in range(end + 2):', '    for i in range(1, end):'],
        'When i equals end, items[i + 1] is past the unsorted section (and eventually past the list).',
        true,
      ),
    },
    check: quiz([
      q('About how many comparisons do bubble and selection sort make for n = 100?', ['About 5,000', 'About 100', 'About 10', 'About 1,000,000'], 0, 'n²/2 = 5,000.'),
      q('What is the most swaps selection sort can make on n items?', ['n − 1', 'n²', '1', 'n²/2'], 0),
      q('Why does early exit help bubble sort?', ['It stops when a pass makes no swaps', 'It skips the first item', 'It sorts faster in every case', 'It removes duplicates'], 0),
    ]),
  },
  {
    week: 18,
    platform: 'python',
    activityLabel: 'Python Lab: Sort Benchmark (bubble, selection, insertion, sorted()) on random, sorted and reversed data',
    hook: 'Professional developers almost always use sorted(). Today you find out, with your own measurements, why.',
    explain: [
      'Insertion sort grows a sorted section on the left. Each new item slides left until it is in place, like sorting playing cards in your hand.',
      'On nearly sorted data, insertion sort does very little work: close to O(n). On reversed data it is O(n²).',
      'sorted(x) returns a new list; x.sort() sorts in place and returns None.',
      'key= sorts records: sorted(books, key=lambda b: (-b["rating"], b["title"])) sorts by rating (highest first), then title.',
      'Python’s built-in sort is Timsort, a hybrid that spots already-sorted runs. It is written in C, so it is far faster than any sort you write in Python.',
    ],
    vocab: {
      'Insertion sort': 'Insert each item into its place in a growing sorted section.',
      'In place': 'Changing the original list instead of making a new one.',
      Timsort: 'Python’s fast hybrid sorting algorithm.',
      'Tie-breaker': 'A second rule used when the first rule says two items are equal.',
    },
    handsOn: {
      intro: 'Predict before you benchmark.',
      activity: mc('Which sort wins?', 'Choose the best prediction.', [
        q('Insertion sort vs bubble sort on an already-sorted list of 2,000 numbers?', ['Both are fast (early exit / few moves)', 'Insertion sort is very slow', 'Bubble sort crashes', 'They both do n² swaps'], 0),
        q('Insertion sort on a reversed list?', ['Slow: every item slides all the way left', 'Instant', 'It refuses to sort', 'It returns the list unchanged'], 0),
        q('sorted() vs your Python sorts on 2,000 random numbers?', ['sorted() is much faster', 'Your sorts are faster', 'Exactly the same', 'sorted() is slower'], 0),
        q('sorted(words, key=lambda w: (len(w), w)) sorts by…', ['length, then alphabetically for equal lengths', 'alphabet only', 'length only', 'last letter'], 0),
      ]),
    },
    environment: py(
      'adv-18-sort-benchmark.py',
      `# Week 18: Sort Benchmark
import random
import time

def insertion_sort(data):
    items = data.copy()
    for i in range(1, len(items)):
        current = items[i]
        j = i - 1
        while j >= 0 and items[j] > current:
            items[j + 1] = items[j]      # shift right
            j -= 1
        items[j + 1] = current
    return items

def selection_sort(data):
    items = data.copy()
    for s in range(len(items) - 1):
        m = min(range(s, len(items)), key=items.__getitem__)
        items[s], items[m] = items[m], items[s]
    return items

def bubble_sort(data):
    items = data.copy()
    for end in range(len(items) - 1, 0, -1):
        swapped = False
        for i in range(end):
            if items[i] > items[i + 1]:
                items[i], items[i + 1] = items[i + 1], items[i]
                swapped = True
        if not swapped:
            break
    return items

SORTS = {"bubble": bubble_sort, "selection": selection_sort, "insertion": insertion_sort, "sorted()": sorted}

def make_data(kind, n):
    data = list(range(n))
    if kind == "random":
        random.shuffle(data)
    elif kind == "reversed":
        data.reverse()
    return data

random.seed(18)
for n in (300, 600):
    print(f"n = {n}")
    print(f"{'':<10}" + "".join(f"{k:>11}" for k in ("random", "sorted", "reversed")))
    for name, fn in SORTS.items():
        row = f"{name:<10}"
        for kind in ("random", "sorted", "reversed"):
            data = make_data(kind, n)
            t = time.perf_counter()
            assert fn(data) == sorted(data)
            row += f"{time.perf_counter() - t:>11.4f}"
        print(row)
    print()

# YOUR TURN
# 1. Write two conclusions from the numbers (in comments).
# 2. Sort 8 books by rating (highest first), then title, using sorted(key=...).
#    Explain in a comment why key= is better than writing a new sort.
`,
      `books = [
    {"title": "Orbit", "rating": 4.5}, {"title": "Atlas", "rating": 4.8}, {"title": "Comet", "rating": 4.5},
    {"title": "Dune Sea", "rating": 3.9}, {"title": "Bramble", "rating": 4.8}, {"title": "Echo", "rating": 4.1},
    {"title": "Fable", "rating": 3.9}, {"title": "Gale", "rating": 4.1},
]
ranked = sorted(books, key=lambda b: (-b["rating"], b["title"]))
for b in ranked:
    print(f"{b['rating']}  {b['title']}")
# key= reuses Python's tested, fast Timsort; we only describe WHAT to compare,
# so there is no new sorting code to write, test or slow down.
# Conclusions: sorted() is fastest everywhere; insertion sort is quick on sorted
# data but slow on reversed data, where every item moves all the way left.
`,
      'Two benchmark tables (n = 300 and n = 600). sorted() is the fastest in every column, insertion sort is very fast on the already-sorted column, and the times for the Python sorts roughly quadruple from 300 to 600 on random data.',
    ),
    challenge: {
      criteria: [
        'Two written conclusions drawn from your own benchmark numbers.',
        'Books are sorted by rating (highest first), then by title.',
        'A comment explains why key= beats writing a new sort.',
      ],
    },
    debug: {
      intro: 'This line is meant to print the sorted list but prints None.',
      activity: bug(
        'None from sort()',
        'Which line is the problem?',
        ['marks = [70, 95, 82]', 'result = marks.sort()', 'print(result)'],
        1,
        ['result = sorted(marks)', 'result = marks.sorted()', 'result = sort(marks)'],
        'list.sort() sorts in place and returns None. sorted() returns a new sorted list.',
        true,
      ),
    },
    check: quiz([
      q('Insertion sort is best on…', ['nearly sorted data', 'reversed data', 'random data', 'strings only'], 0),
      q('Which statement is true?', ['sorted() returns a new list; .sort() changes the list in place', 'Both return new lists', '.sort() works on tuples', 'sorted() changes the original'], 0),
      q('Why is Python’s sorted() faster than your bubble sort?', ['A better algorithm (Timsort) written in C', 'It skips some items', 'It only sorts numbers', 'It is not faster'], 0),
    ]),
  },
  {
    week: 19,
    platform: 'python',
    activityLabel: 'Python Lab: recursion (factorial, call-stack tracing) and a recursive Folder Explorer',
    adaptation: FILES_ADAPTATION,
    hook: 'A folder contains folders, which contain folders… The cleanest way to explore it is a function that calls itself.',
    explain: [
      'A recursive function calls itself on a smaller version of the problem. It needs a base case (stop here) and a recursive case (make the problem smaller and call again).',
      'factorial(4) = 4 × factorial(3) = 4 × 3 × factorial(2) … until factorial(1) = 1, the base case.',
      'Each call waits on the call stack until the call it made returns, then the answers come back up the stack.',
      'Naive recursive Fibonacci recalculates the same values again and again, so it gets very slow. A loop (or remembering answers) fixes that.',
      'With no base case, recursion never stops: Python raises RecursionError after about 1,000 nested calls.',
    ],
    vocab: {
      Recursion: 'A function solving a problem by calling itself on a smaller version.',
      'Base case': 'The simplest case, answered directly without recursion.',
      'Recursive case': 'The step that calls the function again on a smaller input.',
      'Call stack': 'The pile of function calls waiting to finish.',
      RecursionError: 'Python’s error when recursion goes too deep.',
    },
    handsOn: {
      intro: 'Order the calls and returns for factorial(3).',
      activity: order('Call stack for factorial(3)', 'Arrange the events in time order.', [
        'factorial(3) is called',
        'factorial(3) calls factorial(2)',
        'factorial(2) calls factorial(1)',
        'factorial(1) returns 1 (base case)',
        'factorial(2) returns 2 × 1 = 2',
        'factorial(3) returns 3 × 2 = 6',
      ]),
    },
    environment: py(
      'adv-19-recursion.py',
      `# Week 19: Recursion
from pathlib import Path
import shutil

def factorial(n):
    if n <= 1:                 # base case
        return 1
    return n * factorial(n - 1)   # recursive case

def countdown(n):
    if n == 0:
        print("Lift off!")
        return
    print(n)
    countdown(n - 1)

def reverse(text):
    if len(text) <= 1:
        return text
    return reverse(text[1:]) + text[0]

print(factorial(5))          # 120
countdown(3)
print(reverse("recursion"))

# ----- Folder Explorer -----
root = Path("school")
if root.exists():
    shutil.rmtree(root)
for f in ["maths/algebra.txt", "maths/geometry/shapes.txt", "maths/geometry/angles.txt",
          "science/notes.txt", "science/labs/lab1.txt", "readme.txt"]:
    (root / f).parent.mkdir(parents=True, exist_ok=True)
    (root / f).write_text("x", encoding="utf-8")

def explore(folder, depth=0):
    """Print an indented tree and return the number of files inside."""
    total = 0
    for item in sorted(folder.iterdir()):
        if item.is_file():                    # base case: a file
            print("    " * depth + item.name)
            total += 1
        else:                                 # recursive case: a folder
            print("    " * depth + item.name + "/")
            total += explore(item, depth + 1)
    return total

print("Files:", explore(root))

# YOUR TURN
# 1. power(base, exp) recursively (base case exp == 0), and with a loop.
# 2. A recursive binary_search(items, target, low, high).
# 3. Print each folder with its own file count, e.g. "geometry/ (2 files)".
`,
      `def power(base, exp):
    if exp == 0:
        return 1
    return base * power(base, exp - 1)

def power_loop(base, exp):
    result = 1
    for _ in range(exp):
        result *= base
    return result

def binary_search(items, target, low=0, high=None):
    if high is None:
        high = len(items) - 1
    if low > high:
        return -1                      # base case: not found
    mid = (low + high) // 2
    if items[mid] == target:
        return mid                     # base case: found
    if items[mid] < target:
        return binary_search(items, target, mid + 1, high)
    return binary_search(items, target, low, mid - 1)

print(power(2, 10), power_loop(2, 10))
data = [3, 8, 15, 21, 29, 37, 44]
print(binary_search(data, 29), binary_search(data, 30))
`,
      '120, then 3, 2, 1, Lift off!, “noisrucer”, an indented folder tree (maths/, geometry/, science/, labs/ …) and “Files: 6”.',
    ),
    challenge: {
      criteria: [
        'power() written recursively and with a loop, giving the same answers.',
        'A recursive binary search with clear base cases.',
        'A sentence comparing the recursive and loop versions.',
      ],
    },
    debug: {
      intro: 'This function raises RecursionError for every input.',
      activity: bug(
        'Missing base case',
        'Which line should be the base case?',
        ['def sum_digits(n):', '    return n % 10 + sum_digits(n // 10)', 'print(sum_digits(472))'],
        1,
        ['Add first:  if n == 0: return 0', 'Change // to /', 'Change % to //'],
        'Nothing stops the recursion: when n reaches 0 it keeps calling sum_digits(0) forever. A base case returns 0 for n == 0.',
        true,
      ),
    },
    check: quiz([
      q('What does this return?', ['6', '3', '1', 'RecursionError'], 0, '3 + 2 + 1 + 0.', ['def total(n):', '    if n == 0:', '        return 0', '    return n + total(n - 1)', 'total(3)']),
      q('Every recursive function needs…', ['a base case that stops the recursion', 'a global variable', 'a loop', 'two parameters'], 0),
      q('Why is naive recursive Fibonacci slow?', ['It recalculates the same values many times', 'Recursion is always slow', 'It uses floats', 'It has no base case'], 0),
    ]),
  },
  {
    week: 20,
    platform: 'revision',
    activityLabel: 'Revision lab: tracing, algorithm choice, a 5-bug search-and-sort program and an optimisation challenge',
    hook: 'Today is a challenge lab: trace, choose, debug and optimise against the clock, then explain your thinking like a developer in an interview.',
    explain: [
      'Revision topics: tracing loops, conditions and functions by hand; linear vs binary search; bubble, selection and insertion sort; recursion; and a debugging strategy.',
      'Debugging strategy: reproduce the bug, isolate the line, fix it, then verify with a test, every time.',
      'Choose algorithms from the situation: Is the data sorted? How big is it? Is it searched once or thousands of times?',
      'Good test cases come in three kinds: normal, edge (empty, one item, boundaries) and invalid input.',
    ],
    vocab: {
      Reproduce: 'Make the bug happen again on purpose.',
      Isolate: 'Narrow the bug down to the smallest piece of code.',
      Verify: 'Prove the fix works with a test.',
      'Edge case': 'An input at the limits, such as an empty list.',
    },
    handsOn: {
      intro: 'Decide which algorithm suits each real scenario.',
      activity: sort('Algorithm choice', 'Sort each scenario.', ['Linear search', 'Binary search', 'Built-in sorted()', 'Insertion sort'], [
        ['Find a name once in an unsorted list of 30 guests', 0],
        ['Look up words thousands of times in a sorted dictionary of 200,000 words', 1],
        ['Rank 50,000 exam results for a report', 2],
        ['Keep a hand of cards sorted as you are dealt one card at a time', 3],
      ]),
    },
    environment: py(
      'adv-20-bug-hunt.py',
      `# Week 20 Revision: Bug hunt. This search-and-sort program has 5 bugs.
# Strategy for each: reproduce -> isolate -> fix -> verify (add an assert).

scores = [("Ana", 78), ("Ben", 55), ("Chen", 94), ("Dara", 70), ("Eli", 85)]

def sort_by_score(pairs):
    items = pairs.copy()
    for i in range(1, len(items)):
        current = items[i]
        j = i - 1
        while j > 0 and items[j][1] > current[1]:     # bug 1
            items[j + 1] = items[j]
            j -= 1
        items[j + 1] = current
    return items

def binary_search_score(sorted_pairs, target):
    low, high = 0, len(sorted_pairs)                   # bug 2
    while low <= high:
        mid = (low + high) // 2
        if sorted_pairs[mid][1] == target:
            return sorted_pairs[mid][0]
        if sorted_pairs[mid][1] < target:
            low = mid + 1
        else:
            high = mid - 1
    return None

def average(pairs):
    return sum(s for _, s in pairs) / len(pairs) + 1   # bug 3

def top(pairs, n):
    return sort_by_score(pairs)[:n]                    # bug 4: should be the HIGHEST n

def has_duplicate_scores(pairs):
    seen = []
    for _, s in pairs:
        if s in seen:
            return True
    return False                                       # bug 5: never adds to seen

ranked = sort_by_score(scores)
print("Sorted:", ranked)
print("Who scored 94?", binary_search_score(ranked, 94))
print("Average:", average(scores))
print("Top 2:", top(scores, 2))
print("Duplicates?", has_duplicate_scores(scores + [("Fay", 70)]))
`,
      `scores = [("Ana", 78), ("Ben", 55), ("Chen", 94), ("Dara", 70), ("Eli", 85)]

def sort_by_score(pairs):
    items = pairs.copy()
    for i in range(1, len(items)):
        current, j = items[i], i - 1
        while j >= 0 and items[j][1] > current[1]:
            items[j + 1] = items[j]
            j -= 1
        items[j + 1] = current
    return items

def binary_search_score(sorted_pairs, target):
    low, high = 0, len(sorted_pairs) - 1
    while low <= high:
        mid = (low + high) // 2
        if sorted_pairs[mid][1] == target:
            return sorted_pairs[mid][0]
        if sorted_pairs[mid][1] < target:
            low = mid + 1
        else:
            high = mid - 1
    return None

def average(pairs):
    return sum(s for _, s in pairs) / len(pairs)

def top(pairs, n):
    return sort_by_score(pairs)[::-1][:n]

def has_duplicate_scores(pairs):
    seen = set()
    for _, s in pairs:
        if s in seen:
            return True
        seen.add(s)
    return False

ranked = sort_by_score(scores)
assert [s for _, s in ranked] == [55, 70, 78, 85, 94]
assert binary_search_score(ranked, 94) == "Chen" and binary_search_score(ranked, 1) is None
assert average(scores) == 76.4
assert [n for n, _ in top(scores, 2)] == ["Chen", "Eli"]
assert has_duplicate_scores(scores + [("Fay", 70)]) and not has_duplicate_scores(scores)
print("All 5 bugs fixed and verified.")
`,
      'As given, the output is wrong in five places (the first item is never sorted, a possible IndexError, an average that is 1 too high, the lowest 2 shown as “top”, and “Duplicates? False”). Fix each bug and add an assert to prove it.',
    ),
    challenge: {
      task: 'Coding challenges from the session plan: a timed round of 3 short algorithm puzzles, the 5-bug hunt above, and optimising a slow duplicate checker (explain the improvement).',
      criteria: [
        'All 5 bugs fixed, each with an assert that proves it.',
        '3 code snippets traced with the exact output written down.',
        'Test cases written for normal, edge and invalid input.',
        'You can answer: “Why is binary search faster?”',
      ],
    },
    debug: {
      intro: 'Trace this snippet exactly. What does it print?',
      activity: mc('Trace the snippet', 'Write (choose) the exact output.', [
        q('Output?', ['3', '4', '2', 'An error'], 0, 'Positions 1, 3 and 4 hold values greater than 5 → count = 3.', ['data = [4, 9, 1, 7, 6]', 'count = 0', 'for i in range(1, len(data)):', '    if data[i] > 5:', '        count += 1', 'print(count)']),
        q('Output?', ['[1, 3]', '[1, 2, 3]', '[3, 1]', '[2]'], 0, 'Odd numbers only.', ['print([n for n in [1, 2, 3, 4] if n % 2 == 1])']),
        q('Output?', ['8', '6', '16', 'RecursionError'], 0, '2 × 2 × 2 × 1.', ['def p(b, e):', '    return 1 if e == 0 else b * p(b, e - 1)', 'print(p(2, 3))']),
      ]),
    },
    check: quiz([
      q('Interview question: why is binary search faster than linear search?', ['It discards half the remaining data at every step', 'It uses less memory', 'It checks two items at once', 'It works on unsorted data'], 0),
      q('Which is an edge case for a sorting function?', ['An empty list', 'A list of 10 random numbers', 'A list of words', 'A long list'], 0),
      q('What is the right order?', ['Reproduce → isolate → fix → verify', 'Fix → reproduce → verify → isolate', 'Verify → fix', 'Isolate → verify → reproduce'], 0),
    ]),
  },
  {
    week: 21,
    platform: 'dev-tools',
    activityLabel: 'Python Lab package (records/ with __init__.py) + Git simulator with README and 4 commits',
    adaptation: `${GIT_ADAPTATION} ${MODULES_ADAPTATION}`,
    hook: 'Your programs are growing. Today you organise one into a proper package with a README, and start recording its history with Git.',
    explain: [
      'A typical layout: main.py at the top, a package folder (records/) holding modules, a data/ folder and a docs/ or README.md.',
      'A package is a folder with an __init__.py file. from records.storage import load works once the package exists.',
      'A README answers three questions: what is this, how do I run it, and what does the output look like?',
      'Git basics: git init starts a repository; git add stages changes; git commit saves a snapshot with a message; git log shows the history.',
      'Good commit messages say WHY: “Move search into models.py so the UI can reuse it” beats “changes”.',
    ],
    vocab: {
      Package: 'A folder of modules with an __init__.py file.',
      README: 'A file explaining what a project is and how to run it.',
      Repository: 'A project folder whose history Git tracks.',
      Commit: 'A saved snapshot of the project with a message.',
      Staging: 'Choosing which changes go into the next commit (git add).',
    },
    handsOn: {
      intro: 'Practise the Git workflow in the simulator: change the README, add, commit with a clear message, and check the log.',
      activity: GIT_21,
    },
    environment: py(
      'adv-21-records-package.py',
      `# Week 21: turn loose functions into a package.
# We write the package files into Python Lab's file system, then import them.
import importlib
import sys
from pathlib import Path

pkg = Path("records")
pkg.mkdir(exist_ok=True)
(pkg / "__init__.py").write_text('"""records: a tiny student-records package."""\\n')
(pkg / "models.py").write_text('''
def make_record(name, klass, marks):
    """Return one student record as a dictionary."""
    return {"name": name, "class": klass, "marks": list(marks)}

def average(record):
    return sum(record["marks"]) / len(record["marks"])
''')
(pkg / "storage.py").write_text('''
import json
from pathlib import Path

def save(records, path="data/records.json"):
    Path(path).parent.mkdir(exist_ok=True)
    Path(path).write_text(json.dumps(records, indent=2), encoding="utf-8")

def load(path="data/records.json"):
    try:
        return json.loads(Path(path).read_text(encoding="utf-8"))
    except FileNotFoundError:
        return []
''')
importlib.invalidate_caches()
for name in list(sys.modules):
    if name == "records" or name.startswith("records."):
        del sys.modules[name]

# ---------------- main.py ----------------
from records.models import make_record, average
from records import storage

students = [make_record("Ana", "8B", [78, 91]), make_record("Ben", "8A", [55, 62])]
storage.save(students)
for s in storage.load():
    print(f"{s['name']}: {average(s):.1f}")

print(sorted(p.name for p in pkg.iterdir() if p.suffix == ".py"))

# YOUR TURN
# 1. Add records/ui.py with show_table(records) and use it from main.
# 2. Write README.md (purpose, how to run, example output) with Path.write_text and print it.
`,
      `import importlib
import sys
from pathlib import Path

pkg = Path("records")
pkg.mkdir(exist_ok=True)
(pkg / "__init__.py").write_text("")
(pkg / "models.py").write_text("def average(r):\\n    return sum(r['marks']) / len(r['marks'])\\n")
(pkg / "ui.py").write_text('''
from records.models import average

def show_table(records):
    print(f"{'Name':<8}{'Class':<6}Average")
    for r in records:
        print(f"{r['name']:<8}{r['class']:<6}{average(r):.1f}")
''')
importlib.invalidate_caches()
for name in list(sys.modules):
    if name == "records" or name.startswith("records."):
        del sys.modules[name]

from records.ui import show_table
show_table([{"name": "Ana", "class": "8B", "marks": [78, 91]}, {"name": "Ben", "class": "8A", "marks": [55, 62]}])

Path("README.md").write_text("""# Student Records
A command-line tool to store and summarise student marks.

## How to run
    python main.py

## Example output
    Name    Class Average
    Ana     8B    84.5
""", encoding="utf-8")
print(Path("README.md").read_text(encoding="utf-8"))
`,
      '“Ana: 84.5” and “Ben: 58.5” loaded back from data/records.json, then the list of package files: [\'__init__.py\', \'models.py\', \'storage.py\'].',
    ),
    challenge: {
      criteria: [
        'Another Module 1 project restructured into a package with __init__.py.',
        'A README with purpose, how to run and example output.',
        'At least 5 commits with messages that explain why (practise in the simulator, or with real Git at home with an adult).',
      ],
    },
    debug: {
      intro: 'main.py fails with ModuleNotFoundError: No module named records.models.',
      activity: bug(
        'Package not found',
        'Which file is missing from the records/ folder?',
        ['records/models.py', 'records/storage.py', 'main.py: from records.models import average'],
        1,
        ['Add records/__init__.py so Python treats the folder as a package', 'Rename models.py to Models.py', 'Move main.py into records/'],
        'Without __init__.py (or when running from the wrong folder), Python does not treat records/ as an importable package. CodeLab’s starter creates the file for you.',
      ),
    },
    check: quiz([
      q('Which commit message is most useful?', ['Validate marks before saving so bad CSV rows cannot crash the report', 'update', 'stuff', 'fixed it'], 0),
      q('What does git add do?', ['Stages changes for the next commit', 'Uploads to GitHub', 'Deletes files', 'Runs the tests'], 0),
      q('What makes a folder a Python package (classic style)?', ['An __init__.py file inside it', 'A README', 'A .git folder', 'Its name ends in _pkg'], 0),
    ]),
  },
  {
    week: 22,
    platform: 'python',
    activityLabel: 'Python Lab: assert tests and a unittest suite for a discount function, plus print-tracing',
    hook: 'How do you know your code works, and keeps working after you change it? You prove it with tests.',
    explain: [
      'A test case has an input and an expected output. Write three kinds: normal, edge (0, empty, boundaries) and invalid (wrong type, negative).',
      'assert condition, "message" stops the program with AssertionError if the condition is false.',
      'unittest (built into Python) groups tests in a class: each method starting with test_ is one test; self.assertEqual and self.assertRaises check results.',
      'In VS Code or a terminal you run the tests with unittest.main(). In Python Lab the starter uses a small run_tests() helper instead: it loads the test classes with unittest.TestLoader and prints the report to Output (unittest normally writes to the error stream).',
      'Test-first: write the failing test that shows the bug, then fix the code until the test passes. The test then guards against the bug coming back.',
      'Debugging tools: print tracing, breakpoints (in VS Code) and the rubber-duck method (explain the code line by line to an object).',
    ],
    vocab: {
      'Test case': 'An input plus the expected result.',
      assert: 'A statement that fails loudly if a condition is false.',
      unittest: 'Python’s built-in testing framework.',
      Regression: 'A bug that comes back after being fixed.',
      'Rubber-duck debugging': 'Explaining code aloud, step by step, to spot the mistake.',
    },
    handsOn: {
      intro: 'Classify each test case for discount(price, percent).',
      activity: sort('Normal, edge or invalid?', 'Sort each test case.', ['Normal', 'Edge', 'Invalid'], [
        ['discount(100, 10) → 90', 0],
        ['discount(100, 0) → 100', 1],
        ['discount(100, 100) → 0', 1],
        ['discount(-5, 10) → ValueError', 2],
        ['discount(40, 25) → 30', 0],
        ['discount(100, 150) → ValueError', 2],
      ]),
    },
    environment: py(
      'adv-22-testing.py',
      `# Week 22: Testing and debugging
import sys
import unittest

def run_tests(*cases):
    """Run unittest classes and show the report in Output (VS Code: unittest.main())."""
    loader = unittest.TestLoader()
    suite = unittest.TestSuite(loader.loadTestsFromTestCase(c) for c in cases)
    unittest.TextTestRunner(stream=sys.stdout, verbosity=2).run(suite)

def discount(price, percent):
    """Return price reduced by percent (0-100), rounded to 2 places."""
    if price < 0 or not 0 <= percent <= 100:
        raise ValueError("price must be >= 0 and percent between 0 and 100")
    return round(price * (1 - percent / 100), 2)

# Quick assert tests
assert discount(100, 10) == 90
assert discount(100, 0) == 100
assert discount(19.99, 50) == 9.99     # 19.99 is stored as 19.98999…, so half is 9.99499… and rounds down
print("assert tests passed")


class DiscountTests(unittest.TestCase):
    def test_normal(self):
        self.assertEqual(discount(40, 25), 30)

    def test_edges(self):
        self.assertEqual(discount(100, 100), 0)
        self.assertEqual(discount(0, 50), 0)

    def test_invalid(self):
        with self.assertRaises(ValueError):
            discount(-5, 10)
        with self.assertRaises(ValueError):
            discount(100, 150)


run_tests(DiscountTests)

# YOUR TURN
# 1. The function below has a bug. Write a test that FAILS because of it, then fix the code.
def is_strong(password):
    """At least 8 characters, a digit and an uppercase letter."""
    return len(password) > 8 and any(c.isdigit() for c in password) and any(c.isupper() for c in password)
# 2. Write 8 tests for is_strong (normal, edge and invalid) and get them all passing.
`,
      `import sys
import unittest

def run_tests(*cases):
    """Run unittest classes and show the report in Output (VS Code: unittest.main())."""
    loader = unittest.TestLoader()
    suite = unittest.TestSuite(loader.loadTestsFromTestCase(c) for c in cases)
    unittest.TextTestRunner(stream=sys.stdout, verbosity=2).run(suite)

def is_strong(password):
    """At least 8 characters, a digit and an uppercase letter."""
    if not isinstance(password, str):
        raise TypeError("password must be text")
    return len(password) >= 8 and any(c.isdigit() for c in password) and any(c.isupper() for c in password)

class StrongTests(unittest.TestCase):
    def test_exactly_eight_is_allowed(self):       # this test found the > vs >= bug
        self.assertTrue(is_strong("Abcdefg1"))
    def test_long_and_mixed(self):
        self.assertTrue(is_strong("Sunshine2026"))
    def test_too_short(self):
        self.assertFalse(is_strong("Ab1"))
    def test_no_digit(self):
        self.assertFalse(is_strong("Abcdefghij"))
    def test_no_upper(self):
        self.assertFalse(is_strong("abcdefgh1"))
    def test_empty(self):
        self.assertFalse(is_strong(""))
    def test_spaces_count(self):
        self.assertTrue(is_strong("Pass word 9"))
    def test_not_text(self):
        with self.assertRaises(TypeError):
            is_strong(12345678)

run_tests(StrongTests)
# Bug log: "Abcdefg1" (exactly 8 characters) was rejected because the code used > 8.
# Fixed by changing it to >= 8; the test now guards against the bug returning.
`,
      '“assert tests passed”, then unittest lists test_edges, test_invalid and test_normal as ok and finishes with “Ran 3 tests … OK”.',
    ),
    challenge: {
      criteria: [
        'At least 8 tests (normal, edge, invalid) for one of your own functions, e.g. the Password Utility.',
        'At least one test exposed a real bug.',
        'A short bug log: what failed, why, and how you fixed it.',
        'All tests pass after the fix.',
      ],
    },
    debug: {
      intro: 'The tests say “Ran 0 tests”. Why?',
      activity: bug(
        'Tests not found',
        'Which line stops unittest from finding the test?',
        ['class MathTests(unittest.TestCase):', '    def check_add(self):', '        self.assertEqual(add(2, 2), 4)'],
        1,
        ['    def test_add(self):', '    def add_test(self):', '    def Check_add(self):'],
        'unittest only runs methods whose names start with test.',
        true,
      ),
    },
    check: quiz([
      q('What does assertRaises(ValueError) check?', ['That the code raises ValueError', 'That there is no error', 'That the value is True', 'That the function is fast'], 0),
      q('Why keep a test after fixing a bug?', ['It catches the bug if it ever comes back (regression)', 'Tests must never be deleted', 'It makes the program faster', 'It hides the bug'], 0),
      q('Which is an edge case for a function taking a percentage 0–100?', ['100', '37', '12', '58'], 0),
    ]),
  },
  {
    week: 23,
    platform: 'python',
    activityLabel: 'Python Lab project: Module 1 Showcase (Algorithm Visualizer starter) + project checklist',
    hook: 'Showcase time: choose a project, build it with everything from Module 1, test it, and present one design decision you are proud of.',
    explain: [
      'Choose one: Algorithm Visualizer, Student Record System, Expense Analyzer or Quiz Engine.',
      'Plan first: a one-paragraph brief, a feature list, the module layout and data flow, and 8 test cases written before coding.',
      'Build in small, committed steps: package structure and README, core features as small functions, data stored in CSV or JSON.',
      'The starter below is the Algorithm Visualizer option: it prints each step of bubble sort as a bar chart made of characters.',
    ],
    vocab: {
      'Project brief': 'A short description of the user, the problem and the features.',
      'Data flow': 'How data moves through the parts of a program.',
      Showcase: 'A demo of finished work to an audience.',
    },
    handsOn: {
      intro: 'Track your showcase project through the session plan.',
      activity: checklist('Showcase checklist', 'Tick each item when it is really done.', [
        'One-paragraph project brief and feature list',
        'Module layout and data-flow sketch',
        '8 test cases written before coding',
        'Package structure and README',
        'Core features as small functions',
        'Data stored in CSV or JSON',
        'A commit after each feature',
        'Tests run, edge cases added, a classmate tried to break it',
        'One extra feature added (export, search, sorting or visualisation)',
        '3-minute demo rehearsed, with one design decision explained',
      ]),
    },
    environment: py(
      'adv-23-algorithm-visualizer.py',
      `# Week 23 Showcase option: Algorithm Visualizer
import random

def draw(items, highlight=()):
    """Print the list as horizontal bars; * marks the pair being compared."""
    for i, value in enumerate(items):
        mark = "*" if i in highlight else " "
        print(f"{mark}{value:>3} {'#' * value}")
    print()

def bubble_sort_steps(data):
    items = data.copy()
    step = 0
    for end in range(len(items) - 1, 0, -1):
        for i in range(end):
            if items[i] > items[i + 1]:
                items[i], items[i + 1] = items[i + 1], items[i]
                step += 1
                print(f"Step {step}: swapped positions {i} and {i + 1}")
                draw(items, highlight=(i, i + 1))
    return items

random.seed(23)
data = random.sample(range(1, 16), 6)
print("Start")
draw(data)
result = bubble_sort_steps(data)
print("Sorted:", result)

# YOUR TURN: pick ONE improvement
# - Add selection or insertion sort and let the user choose the algorithm.
# - Visualise binary search: show low, mid and high on each step.
# - Count comparisons and swaps and print a summary at the end.
# - Export the steps to steps.txt.
`,
      `def draw(items, low=None, mid=None, high=None):
    for i, value in enumerate(items):
        tag = "".join(t for t, pos in (("L", low), ("M", mid), ("H", high)) if pos == i)
        print(f"{tag:>3} {value:>3} {'#' * (value // 2)}")
    print()

def binary_search_steps(items, target):
    low, high, step = 0, len(items) - 1, 0
    while low <= high:
        step += 1
        mid = (low + high) // 2
        print(f"Step {step}: low={low} mid={mid} high={high}")
        draw(items, low, mid, high)
        if items[mid] == target:
            return mid, step
        if items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1, step

data = [2, 5, 9, 14, 18, 23, 27, 31]
index, steps = binary_search_steps(data, 27)
print(f"Found 27 at index {index} in {steps} steps")
`,
      'The starting bars, then each swap as “Step n: swapped positions …” followed by the bars with * beside the two values that moved, ending with the sorted list.',
    ),
    challenge: {
      criteria: [
        'A tested, documented, multi-module Python project.',
        'At least 8 test cases, including edge cases, all passing.',
        'A README and a commit history (or simulator log).',
        'A 3-minute demo explaining one design decision, then questions answered.',
      ],
    },
    debug: {
      intro: 'A classmate tried to break your Expense Analyzer. Which test is most likely to find a bug?',
      activity: mc('Try to break it', 'Pick the most useful break-it test.', [
        q('Your program reads amounts from a CSV. Which input should a tester try first?', ['A row with the amount “ten”', 'A row with 12.50', 'A row with 3.00', 'A file with 5 valid rows'], 0, 'Invalid input is where hidden bugs live.'),
        q('Your search returns the first match. Which test checks the edge?', ['A name that appears twice', 'A name that appears once', 'Any random name', 'A very short name'], 0),
      ]),
    },
    check: quiz([
      q('Why write test cases BEFORE coding the showcase?', ['They define what “working” means and guide the build', 'Tests cannot be written later', 'To make the code longer', 'They replace planning'], 0),
      q('What should a showcase demo include?', ['A short demo, one design decision explained, and answers to questions', 'Reading the whole code aloud', 'Only the README', 'Only slides'], 0),
    ]),
  },
  {
    week: 24,
    platform: 'revision',
    activityLabel: 'Module 1 Assessment: theory, practical dataset program, a 5-bug multi-file repair with a failing test, rubric',
    adaptation: MODULES_ADAPTATION,
    hook: 'The Module 1 Assessment shows you are ready for web development: structured Python thinking, algorithm awareness and reliable coding habits.',
    explain: [
      'Focus: all of Module 1: functions, modules, data structures, files, exceptions, algorithms, testing and project structure.',
      'Practical test: a small modular program that processes a dataset, sorts and searches it and handles invalid data.',
      'Live coding challenge: implement and explain a new algorithm task, tracing one example on the board.',
      'Debugging task: repair a multi-file program with 5 planted bugs, including a failing test. The Python Lab starter below recreates it.',
    ],
    vocab: {
      'Growth rate': 'How an algorithm’s work increases with input size.',
      'Failing test': 'A test whose expected result does not match the actual result.',
      'Multi-file program': 'A program split across several modules.',
    },
    handsOn: {
      intro: 'Theory review: answer in your own words, then check.',
      activity: tf('Theory review', 'True or false?', [
        ['An O(n²) algorithm on 10× more data does about 100× more work.', true, 'Quadratic growth: 10² = 100.'],
        ['You should usually write your own sort instead of using sorted().', false, 'Built-ins are tested and much faster; use key= to customise them.'],
        ['Binary search works on unsorted data if the list is short.', false, 'Sorted data is always a precondition.'],
        ['Tests matter because they prove code works and catch regressions after changes.', true],
        ['A good project structure separates data, logic and user interface code.', true],
      ]),
    },
    environment: py(
      'adv-24-module-1-assessment.py',
      `# Week 24 Module 1 Assessment: repair a multi-file program (5 planted bugs, one failing test)
import importlib
import sys
import unittest

def run_tests(*cases):
    """Run unittest classes and show the report in Output (VS Code: unittest.main())."""
    loader = unittest.TestLoader()
    suite = unittest.TestSuite(loader.loadTestsFromTestCase(c) for c in cases)
    unittest.TextTestRunner(stream=sys.stdout, verbosity=2).run(suite)
from pathlib import Path

Path("inventory").mkdir(exist_ok=True)
Path("inventory/__init__.py").write_text("")
Path("inventory/data.py").write_text('''
import csv

def load(path):
    with open(path, newline="", encoding="utf-8") as f:
        rows = []
        for row in csv.DictReader(f):
            try:
                rows.append({"item": row["item"].strip(), "qty": int(row["qty"]), "price": float(row["price"])})
            except ValueError:
                pass
        return rows
''')
Path("inventory/logic.py").write_text('''
def total_value(rows):
    return sum(r["qty"] + r["price"] for r in rows)              # bug A

def sort_by_value(rows):
    return sorted(rows, key=lambda r: r["qty"] * r["price"])     # bug B: should be highest first

def find_item(sorted_by_name, name):
    low, high = 0, len(sorted_by_name) - 1
    while low < high:                                            # bug C
        mid = (low + high) // 2
        if sorted_by_name[mid]["item"] == name:
            return sorted_by_name[mid]
        if sorted_by_name[mid]["item"] < name:
            low = mid + 1
        else:
            high = mid - 1
    return None
''')
Path("stock.csv").write_text("item,qty,price\\npens,10,0.5\\nbooks,3,4.0\\nbags,2,12.0\\ncaps,x,3.0\\nmaps,1,6.0\\n", encoding="utf-8")
importlib.invalidate_caches()
for name in list(sys.modules):
    if name.startswith("inventory"):
        del sys.modules[name]

from inventory import data, logic

class InventoryTests(unittest.TestCase):
    def setUp(self):
        self.rows = data.load("stock.csv")
    def test_bad_row_skipped(self):
        self.assertEqual(len(self.rows), 4)
    def test_total_value(self):
        self.assertEqual(logic.total_value(self.rows), 47.0)        # 5 + 12 + 24 + 6
    def test_highest_value_first(self):
        self.assertEqual(logic.sort_by_value(self.rows)[0]["item"], "bags")
    def test_find_last_item(self):
        by_name = sorted(self.rows, key=lambda r: r["item"])
        self.assertIsNotNone(logic.find_item(by_name, "pens"))   # bug D: whose fault?
    def test_report_line(self):
        self.assertEqual(f"{4:>3} items", "  4 items")                # bug E: is this test itself wrong?

run_tests(InventoryTests)
`,
      `import importlib
import sys
import unittest

def run_tests(*cases):
    """Run unittest classes and show the report in Output (VS Code: unittest.main())."""
    loader = unittest.TestLoader()
    suite = unittest.TestSuite(loader.loadTestsFromTestCase(c) for c in cases)
    unittest.TextTestRunner(stream=sys.stdout, verbosity=2).run(suite)
from pathlib import Path

Path("inventory").mkdir(exist_ok=True)
Path("inventory/__init__.py").write_text("")
Path("inventory/data.py").write_text('''
import csv

def load(path):
    rows = []
    with open(path, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            try:
                rows.append({"item": row["item"].strip(), "qty": int(row["qty"]), "price": float(row["price"])})
            except ValueError:
                continue
    return rows
''')
Path("inventory/logic.py").write_text('''
def total_value(rows):
    return sum(r["qty"] * r["price"] for r in rows)

def sort_by_value(rows):
    return sorted(rows, key=lambda r: r["qty"] * r["price"], reverse=True)

def find_item(sorted_by_name, name):
    low, high = 0, len(sorted_by_name) - 1
    while low <= high:
        mid = (low + high) // 2
        if sorted_by_name[mid]["item"] == name:
            return sorted_by_name[mid]
        if sorted_by_name[mid]["item"] < name:
            low = mid + 1
        else:
            high = mid - 1
    return None
''')
Path("stock.csv").write_text("item,qty,price\\npens,10,0.5\\nbooks,3,4.0\\nbags,2,12.0\\ncaps,x,3.0\\nmaps,1,6.0\\n", encoding="utf-8")
importlib.invalidate_caches()
for name in list(sys.modules):
    if name.startswith("inventory"):
        del sys.modules[name]

from inventory import data, logic

class InventoryTests(unittest.TestCase):
    def setUp(self):
        self.rows = data.load("stock.csv")
    def test_bad_row_skipped(self):
        self.assertEqual(len(self.rows), 4)
    def test_total_value(self):
        self.assertEqual(logic.total_value(self.rows), 47.0)
    def test_highest_value_first(self):
        self.assertEqual(logic.sort_by_value(self.rows)[0]["item"], "bags")
    def test_find_every_item(self):
        by_name = sorted(self.rows, key=lambda r: r["item"])
        for r in self.rows:
            self.assertIsNotNone(logic.find_item(by_name, r["item"]))
        self.assertIsNone(logic.find_item(by_name, "zips"))
    def test_report_line(self):
        self.assertEqual(f"{4:>3} items", "  4 items")

run_tests(InventoryTests)
# A: + should be *  B: reverse=True  C: <= so the last candidate is checked
# D: the failing find test was caused by C  E: the test was right; read tests critically too.
`,
      'The test report shows failures in test_total_value, test_highest_value_first and test_find_last_item. After your fixes: “Ran 5 tests … OK”.',
    ),
    challenge: {
      criteria: [
        'All planted bugs repaired and every test passing (explain which bug caused which failure).',
        'Practical test: a modular program that processes, sorts and searches a dataset and handles invalid data.',
        'Live challenge: a new algorithm task traced on the board.',
        'Rubric self-score completed.',
      ],
      activity: rubric('Module 1 Assessment rubric (from the PDF)', [
        ['Concept understanding', 20],
        ['Problem solving', 25],
        ['Correctness', 20],
        ['Code quality', 15],
        ['Debugging', 10],
        ['Project explanation', 10],
      ]),
    },
    debug: {
      intro: 'One failing test can have its cause in another file.',
      activity: match(
        'Failure → cause',
        'Match each failing test to the bug that causes it.',
        [
          ['test_total_value (got 41.5)', 'qty + price instead of qty * price'],
          ['test_highest_value_first (got maps)', 'sorted() without reverse=True'],
          ['test_find_last_item (got None)', 'while low < high skips the last candidate'],
        ],
        'Failing test',
        'Cause',
      ),
    },
    check: quiz([
      q('Which order of growth is best for very large data?', ['O(log n)', 'O(n)', 'O(n²)', 'They are all the same'], 0),
      q('When should you write your own sort in real code?', ['Almost never: use sorted() with key=', 'Always', 'Only for strings', 'Only for short lists'], 0),
      q('Why do tests matter in a multi-file project?', ['A change in one file can break another; tests catch it', 'They make files smaller', 'They replace the README', 'They are only for teachers'], 0),
    ]),
  },
];
