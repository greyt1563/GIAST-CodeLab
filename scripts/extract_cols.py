import sys, json, pdfplumber
pdf_path, out = sys.argv[1], sys.argv[2]
pages = []
with pdfplumber.open(pdf_path) as pdf:
    for i, p in enumerate(pdf.pages):
        W = p.width
        words = p.extract_words(keep_blank_chars=False, use_text_flow=False, extra_attrs=["size"])
        # Find split: check page-wide text first
        full = p.extract_text() or ""
        mid = W/2
        left = p.crop((0,0,mid,p.height)).extract_text() or ""
        right = p.crop((mid,0,W,p.height)).extract_text() or ""
        pages.append({"page": i+1, "full": full, "left": left, "right": right, "width": W})
json.dump(pages, open(out,"w"), indent=1, ensure_ascii=False)
