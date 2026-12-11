# Week 68: Login concepts and hashing (a TEACHING DEMO, not a real login system)
import hashlib

# 1. A hash turns a password into a fixed-length fingerprint. It cannot be turned back.
for pw in ["sunshine", "sunshine", "Sunshine"]:
    print(f"{pw:10} -> {hashlib.sha256(pw.encode()).hexdigest()[:24]}...")
# Same password -> same hash. One capital letter -> a completely different hash.

# 2. BAD: this user list stores passwords as plain text.
#    Anyone who sees this file (or a leaked copy of it) knows every password.
users = {"ana": "sunshine", "ben": "goal2026!"}


def login(username, password):
    if username not in users:
        return "No such user"  # BAD: tells an attacker which usernames exist
    if users[username] != password:
        return "Wrong password"
    return f"Welcome, {username}!"


for attempt in [("ana", "sunshine"), ("ana", "sunshin"), ("zoe", "hello")]:
    print(attempt, "->", login(*attempt))

# TODO 1: write hash_password(password, salt) using PBKDF2 (hashlib.pbkdf2_hmac on a computer; Python Lab needs the
#         hmac version from the lesson) and a random salt
# TODO 2: store {"salt": ..., "hash": ...} instead of the plain password
# TODO 3: check_password() with hmac.compare_digest, and ONE friendly message for any failure
# TODO 4: lock an account for this run after 3 failed attempts
