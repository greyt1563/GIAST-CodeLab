# Week 87: Evaluating a classifier - confusion matrix, precision and recall
# SAMPLE DATA: invented messages. The model LEARNS word scores from the training messages.
import math
from collections import Counter

train = [
    ("WIN a FREE phone now!!! Click here", "spam"),
    ("Are we still meeting at 4 for the science project?", "ok"),
    ("Congratulations, you have been selected for a prize", "spam"),
    ("Can you send me the maths homework?", "ok"),
    ("Cheap followers!!! Limited offer, buy now", "spam"),
    ("Mum says dinner is at 7", "ok"),
    ("URGENT: your account will be closed, verify your password", "spam"),
    ("Free entry to the school fair this Saturday", "ok"),
    ("You won! Claim your gift card today", "spam"),
    ("Great goal in the match today!!!", "ok"),
    ("Click this link to get free game coins", "spam"),
    ("Don't forget your PE kit tomorrow", "ok"),
    ("Earn money fast from home, no experience", "spam"),
    ("The library closes early on Friday", "ok"),
    ("Exclusive deal just for you, act now", "spam"),
    ("Who won the quiz last week?", "ok"),
    ("Hi, I found your number, want to make some easy cash?", "spam"),
    ("Here is the link to the club photos", "ok"),
    ("Your parcel is waiting, pay the small fee here", "spam"),
    ("Free pizza at coding club!", "ok"),
]
test = [
    ("Claim your free prize today", "spam"),
    ("Can I borrow your calculator?", "ok"),
    ("Cheap watches, buy now", "spam"),
    ("Practice is cancelled because of rain", "ok"),
    ("Act now: your gift card expires", "spam"),
    ("The free bus leaves at 8", "ok"),
    ("Earn easy cash by clicking this link", "spam"),
    ("See you at the library", "ok"),
    ("Verify your password urgently", "spam"),
    ("Who wants to win the quiz?", "ok"),
    ("Hello, are you coming to the party?", "ok"),
    ("Congratulations on the match today", "ok"),
]


def words(text):
    return [w.strip("!?,.:'").lower() for w in text.split() if w.strip("!?,.:'")]


# Learn: how much more often does each word appear in spam than in ok messages? (with smoothing)
spam_counts = Counter(w for t, l in train if l == "spam" for w in words(t))
ok_counts = Counter(w for t, l in train if l == "ok" for w in words(t))
spam_total, ok_total = sum(spam_counts.values()), sum(ok_counts.values())


def spam_score(text):
    return sum(math.log((spam_counts[w] + 1) / (spam_total + 1)) - math.log((ok_counts[w] + 1) / (ok_total + 1)) for w in words(text))


def classify(text, threshold=0.0):
    return "spam" if spam_score(text) > threshold else "ok"


print("Mistakes on the 12 test messages:")
tp = fp = tn = fn = 0
for text, actual in test:
    guess = classify(text)
    if guess == "spam" and actual == "spam":
        tp += 1
    elif guess == "spam":
        fp += 1
        print(f"  false positive: {text!r}")
    elif actual == "spam":
        fn += 1
        print(f"  false negative: {text!r}")
    else:
        tn += 1

print("  ('your' appears mostly in spam in the training data, so the model learned it as a spam word)")
print("\nConfusion matrix (rows = actual, columns = predicted)")
print("              pred spam  pred ok")
print(f"actual spam   {tp:>9}  {fn:>7}")
print(f"actual ok     {fp:>9}  {tn:>7}")
accuracy = (tp + tn) / len(test)
precision = tp / (tp + fp) if tp + fp else 0.0
recall = tp / (tp + fn) if tp + fn else 0.0
print(f"\naccuracy  {accuracy:.0%}  (all correct predictions)")
print(f"precision {precision:.0%}  (of messages flagged as spam, how many really were)")
print(f"recall    {recall:.0%}  (of the real spam, how much was caught)")
print("For a spam filter, a false positive (a real message hidden) usually costs more than a missed spam,")
print("so precision matters most. For a health screening test, missing a case is worse: recall matters most.")

print("\nWhy accuracy can mislead: 100 SAMPLE students, 5 need extra help.")
print("A 'model' that always says 'no help needed' is 95% accurate, but its recall is 0%: it finds nobody.")
