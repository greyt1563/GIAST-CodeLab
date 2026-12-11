# Week 68: Login concepts and hashing (a TEACHING DEMO, not a real login system)
# Real apps use a tested library or service for passwords and sessions; never invent your own.
import hashlib
import hmac
import secrets

ITERATIONS = 20_000  # slow on purpose (real libraries use 600,000 or more): guessing becomes expensive


def pbkdf2_sha256(password, salt, iterations):
    """PBKDF2-HMAC-SHA256 (one 32-byte block), the algorithm behind hashlib.pbkdf2_hmac.

    Python Lab's in-browser Python has no hashlib.pbkdf2_hmac, so it is written out here
    with hmac and hashlib. On a computer, use hashlib.pbkdf2_hmac or a tested library.
    """
    if hasattr(hashlib, "pbkdf2_hmac"):
        return hashlib.pbkdf2_hmac("sha256", password, salt, iterations)
    mac = hmac.new(password, digestmod=hashlib.sha256)

    def prf(data):
        m = mac.copy()
        m.update(data)
        return m.digest()
    block = prf(salt + b"\x00\x00\x00\x01")
    result = int.from_bytes(block, "big")
    for _ in range(iterations - 1):
        block = prf(block)
        result ^= int.from_bytes(block, "big")
    return result.to_bytes(32, "big")


def hash_password(password, salt=None):
    """Return (salt, hash). A random salt makes equal passwords get different hashes."""
    salt = salt or secrets.token_hex(16)
    digest = pbkdf2_sha256(password.encode(), salt.encode(), ITERATIONS)
    return salt, digest.hex()


def check_password(password, salt, stored_hash):
    _, digest = hash_password(password, salt)
    return hmac.compare_digest(digest, stored_hash)  # compares in constant time


# Store only salts and hashes: never the passwords themselves.
users = {}
for name, pw in [("ana", "sunshine"), ("ben", "sunshine")]:
    salt, digest = hash_password(pw)
    users[name] = {"salt": salt, "hash": digest, "failed": 0}

same_password_same_hash = users["ana"]["hash"] == users["ben"]["hash"]
print("Ana and Ben chose the same password. Same stored hash?", same_password_same_hash)
print("Stored for ana:", {k: (v[:12] + "..." if isinstance(v, str) else v) for k, v in users["ana"].items()})

GENERIC_FAIL = "Username or password is incorrect."


def login(username, password):
    user = users.get(username)
    if user is None:
        return GENERIC_FAIL  # same message: does not reveal which usernames exist
    if user["failed"] >= 3:
        return "Too many attempts. This account is locked for now."
    if check_password(password, user["salt"], user["hash"]):
        user["failed"] = 0
        return f"Welcome, {username}!"
    user["failed"] += 1
    return GENERIC_FAIL


attempts = [("ana", "sunshine"), ("zoe", "hello"), ("ben", "x"), ("ben", "y"), ("ben", "z"), ("ben", "sunshine")]
for username, password in attempts:
    print(f"{username}/{'*' * len(password):10} -> {login(username, password)}")

print()
print("Security checklist:")
for item in [
    "Passwords are hashed with a salt (never stored as plain text)",
    "Login errors never say which part was wrong",
    "Repeated failures are limited",
    "No API keys or secrets in front-end code or public repositories",
    "User input is validated and shown with textContent, not innerHTML",
]:
    print(" [x]", item)
