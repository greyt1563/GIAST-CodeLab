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

print(f"{len(train)} training messages, {len(test)} test messages")
# TODO 1: learn a score for each word: how much more often it appears in spam than in ok messages.
# TODO 2: classify the test messages; count TP, FP, TN and FN; print the confusion matrix.
# TODO 3: accuracy, precision and recall: which matters most for a spam filter? For health screening?
# TODO 4: show why accuracy misleads when 95% of examples are one class.
