# Week 66: A tiny Notes API in plain Python
# Flask is not available in the browser, so this file builds the SAME logic:
# route functions take a request and return (status code, JSON data).
# The comment above each function shows the Flask version for a computer.
import json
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
    notes = load_notes()
    note = {"id": max([n["id"] for n in notes], default=0) + 1, "title": title, "tag": str(body.get("tag", "")).strip()}
    notes.append(note)
    save_notes(notes)
    return 201, note


# TODO 1: @app.delete("/notes/<int:note_id>")  delete_note(request, note_id) -> 204, or 404 with an error
# TODO 2: @app.get("/stats")  -> {"count": ..., "longest": ..., "most_used_tag": ...}

ROUTES = [
    ("GET", "/notes", list_notes),
    ("POST", "/notes", add_note),
]


def handle(method, path, body=None):
    """A tiny router: find the route for this method and path and call it."""
    for route_method, pattern, func in ROUTES:
        if route_method != method:
            continue
        if pattern == path:
            return func({"method": method, "path": path, "body": body})
    return 404, {"error": f"No route for {method} {path}"}


def show(method, path, body=None):
    status, data = handle(method, path, body)
    print(f"{method:6} {path:12} -> {status} {json.dumps(data)}")


save_notes([])  # start every run with an empty file
show("GET", "/notes")
show("POST", "/notes", {"title": "Plan science project", "tag": "school"})
show("POST", "/notes", {"title": "Ideas for my app", "tag": "coding"})
show("POST", "/notes", {"tag": "oops"})
show("GET", "/notes")
show("DELETE", "/notes/1")
