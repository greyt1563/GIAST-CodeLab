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

SPAM_WORDS = ["free", "win", "won", "prize", "click", "buy", "urgent", "offer", "cash", "money", "deal", "claim"]


def classify(text):
    """Rules: 2 or more spam words, or '!!!' plus a spam word, means spam."""
    words = text.lower().replace("!", " ").replace(",", " ").replace("?", " ").split()
    hits = sum(1 for w in words if w in SPAM_WORDS)
    if hits >= 2 or ("!!!" in text and hits >= 1):
        return "spam"
    return "ok"


correct = 0
mistakes = []
for text, label in messages:
    guess = classify(text)
    if guess == label:
        correct += 1
    else:
        mistakes.append((text, label, guess))

print(f"Accuracy: {correct}/{len(messages)} = {correct / len(messages):.0%}")
print("Mistakes:")
for text, label, guess in mistakes:
    kind = "missed spam (false negative)" if label == "spam" else "false alarm (false positive)"
    print(f"  {kind}: {text!r}")
print()
print("Why rules struggle: spammers change their words, and normal messages use 'free' and '!!!' too.")
print("A learning system would find patterns from many labelled examples instead of hand-written rules.")
