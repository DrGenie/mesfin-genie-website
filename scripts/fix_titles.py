"""Post-render step: Quarto joins page and site titles with an en dash in the
browser tab and in social share titles. Replace it with a plain bar.
Runs automatically after every `quarto render` (see post-render in _quarto.yml)."""
import os, pathlib, re

out = pathlib.Path(os.environ.get("QUARTO_PROJECT_OUTPUT_DIR", "_site"))
skip = ("eMANDEVA", "farming-bca", "STEPS-FETP", "taya", "connected-futures", "lonelyless")
fix = lambda m: m.group(0).replace(" – ", " | ")
n = 0
for f in out.rglob("*.html"):
    if any(str(f.relative_to(out)).startswith(s) for s in skip):
        continue
    s = f.read_text(encoding="utf-8")
    t = re.sub(r"<title>.*?</title>", fix, s, flags=re.S)
    t = re.sub(r'<meta (?:property|name)="(?:og|twitter):title" content="[^"]*"', fix, t)
    if t != s:
        f.write_text(t, encoding="utf-8"); n += 1
print(f"[fix_titles] {n} pages")
