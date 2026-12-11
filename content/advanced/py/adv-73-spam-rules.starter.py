# Week 73: A rule-based Message Classifier (rules, not learning)
# SAMPLE DATA: 20 invented messages, labelled by hand.
messages = [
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


def classify(text):
    # A first, very simple rule. Improve it!
    if "free" in text.lower():
        return "spam"
    return "ok"


correct = 0
for text, label in messages:
    if classify(text) == label:
        correct += 1
print(f"Accuracy: {correct}/{len(messages)} = {correct / len(messages):.0%}")

# TODO 1: write better rules (a list of spam words, counting hits, '!!!' ...).
# TODO 2: print every mistake and say whether it is missed spam or a false alarm.
# TODO 3: which mistakes can rules never fix? Write your answer as a comment.
