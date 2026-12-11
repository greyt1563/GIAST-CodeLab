"""Execute every Week 58-63 notebook locally and check its outputs.

Run:  python3 tests/notebooks/test_notebooks.py   (or: npm run test:notebooks)

What this proves: the notebooks run top to bottom in a local Jupyter kernel
with the same ColabTurtlePlus version the notebooks install in Colab.
What it does NOT prove: that they run inside Google Colab itself.
"""
import json, os, platform, sys, tempfile, shutil, importlib.metadata as md
from pathlib import Path

import nbformat
from nbclient import NotebookClient

ROOT = Path(__file__).resolve().parents[2]
NB_DIR = ROOT / "public" / "notebooks"
EXPECTED = [
    "yi-58-meet-python.ipynb", "yi-59-shapes-and-angles.ipynb",
    "yi-60-reusable-functions.ipynb", "yi-61-parameters-and-spirals.ipynb",
    "yi-62-python-mini-challenge.ipynb", "yi-63-creative-gallery.ipynb",
]
REQUIRED_HEADINGS = ["Goal", "Starter", "Expected output", "Practice", "Challenge", "Debug"]


def env():
    def v(p):
        try:
            return md.version(p)
        except md.PackageNotFoundError:
            return "not installed"
    return {
        "python": platform.python_version(),
        "platform": platform.platform(),
        "ColabTurtlePlus": v("ColabTurtlePlus"),
        "nbclient": v("nbclient"),
        "nbformat": v("nbformat"),
        "ipykernel": v("ipykernel"),
        "where": "local Jupyter kernel (NOT Google Colab)",
    }


def check(name):
    problems = []
    nb = nbformat.read(NB_DIR / name, as_version=4)
    nbformat.validate(nb)
    text = "\n".join(c.source for c in nb.cells)
    for h in REQUIRED_HEADINGS:
        if h.lower() not in text.lower():
            problems.append(f"missing section mentioning '{h}'")
    if "colab.research.google.com" not in text and "Colab" not in text:
        problems.append("no Colab instructions")
    work = Path(tempfile.mkdtemp())
    try:
        client = NotebookClient(nb, timeout=120, kernel_name="python3",
                                allow_errors=True, resources={"metadata": {"path": str(work)}})
        client.execute()
        svg_cells = 0
        for i, c in enumerate(nb.cells):
            if c.cell_type != "code":
                continue
            tags = c.metadata.get("tags", [])
            errs = [o for o in c.get("outputs", []) if o.output_type == "error"]
            if errs and "raises-exception" not in tags:
                problems.append(f"cell {i} raised {errs[0].ename}: {errs[0].evalue}")
            if "raises-exception" in tags and not errs:
                problems.append(f"cell {i} is tagged raises-exception but ran without error")
            for o in c.get("outputs", []):
                data = o.get("data", {}) if o.output_type in ("display_data", "execute_result") else {}
                if "<svg" in str(data.get("text/html", "")) or "image/svg+xml" in data:
                    svg_cells += 1
                    break
        if svg_cells == 0:
            problems.append("no cell produced an SVG drawing")
        if name.startswith("yi-63"):
            # ColabTurtlePlus 2.2.1 saveSVG() sends a browser download script, not a file.
            blob = json.dumps([c.get("outputs", []) for c in nb.cells if "saveSVG" in c.source])
            if "my-art.svg" not in blob or "<svg" not in blob:
                problems.append("saveSVG did not emit a download script containing the SVG")
        return problems, svg_cells
    finally:
        shutil.rmtree(work, ignore_errors=True)


def main():
    e = env()
    print("Environment:", json.dumps(e, indent=2))
    found = sorted(p.name for p in NB_DIR.glob("*.ipynb"))
    failed = False
    if found != sorted(EXPECTED):
        print("FAIL notebook set:", found); failed = True
    results = {}
    for name in EXPECTED:
        problems, svg = check(name)
        results[name] = {"ok": not problems, "svgCells": svg, "problems": problems}
        print(("PASS " if not problems else "FAIL ") + f"{name}  (SVG drawing cells: {svg})")
        for p in problems:
            print("   -", p)
        failed |= bool(problems)
    out = ROOT / "docs" / "notebook-test-results.json"
    out.write_text(json.dumps({"environment": e, "results": results}, indent=2) + "\n")
    print("Wrote", out.relative_to(ROOT))
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
