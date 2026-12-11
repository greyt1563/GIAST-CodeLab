# Week 66: A tiny Notes API in plain Python
# Flask is not available in the browser, so this file builds the SAME logic:
# route functions take a request and return (status code, JSON data).
# The comment above each function shows the Flask version for a computer.
import json
from collections import Counter
from pathlib import Path

DB = Path("notes.json")  # lives in Python Lab's temporary file system


def load_notes():
    if not DB.exists():
        return []
    try:
        return json.loads(DB.read_text())
    except json.JSONDecodeError:
        return []


def save_notes(notes):
    DB.write_text(json.dumps(notes, indent=2))


# @app.get("/notes")
def list_notes(request):
    return 200, load_notes()


# @app.post("/notes")
def add_note(request):
    body = request.get("body") or {}
    title = str(body.get("title", "")).strip()
    if not title:
        return 400, {"error": "title is required"}
    if len(title) > 80:
        return 400, {"error": "title must be 80 characters or fewer"}
    notes = load_notes()
    note = {"id": max([n["id"] for n in notes], default=0) + 1, "title": title, "tag": str(body.get("tag", "")).strip()}
    notes.append(note)
    save_notes(notes)
    return 201, note


# @app.delete("/notes/<int:note_id>")
def delete_note(request, note_id):
    notes = load_notes()
    kept = [n for n in notes if n["id"] != note_id]
    if len(kept) == len(notes):
        return 404, {"error": f"note {note_id} not found"}
    save_notes(kept)
    return 204, None


# @app.get("/stats")
def stats(request):
    notes = load_notes()
    tags = Counter(n["tag"] for n in notes if n["tag"])
    return 200, {
        "count": len(notes),
        "longest": max((n["title"] for n in notes), key=len, default=""),
        "most_used_tag": tags.most_common(1)[0][0] if tags else None,
    }


ROUTES = [
    ("GET", "/notes", list_notes),
    ("POST", "/notes", add_note),
    ("DELETE", "/notes/<id>", delete_note),
    ("GET", "/stats", stats),
]


def handle(method, path, body=None):
    """A tiny router: find the route for this method and path and call it."""
    for route_method, pattern, func in ROUTES:
        if route_method != method:
            continue
        if pattern == path:
            return func({"method": method, "path": path, "body": body})
        if pattern.endswith("/<id>"):
            prefix = pattern[: -len("<id>")]
            rest = path[len(prefix):]
            if path.startswith(prefix) and rest.isdigit():
                return func({"method": method, "path": path, "body": body}, int(rest))
    return 404, {"error": f"No route for {method} {path}"}


def show(method, path, body=None):
    status, data = handle(method, path, body)
    print(f"{method:6} {path:12} -> {status} {json.dumps(data)}")


save_notes([])  # start every run with an empty file
show("GET", "/notes")
show("POST", "/notes", {"title": "Plan science project", "tag": "school"})
show("POST", "/notes", {"title": "Ideas for my app", "tag": "coding"})
show("POST", "/notes", {"title": "Revise fractions", "tag": "school"})
show("POST", "/notes", {"tag": "oops"})
show("DELETE", "/notes/2")
show("DELETE", "/notes/99")
show("GET", "/notes")
show("GET", "/stats")
