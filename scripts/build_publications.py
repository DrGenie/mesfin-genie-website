"""Build publications/index.qmd from assets/publications.json and
assets/conference-abstracts.json.

    python3 scripts/build_publications.py

To add a paper, add an entry to assets/publications.json (copy an existing one)
and run this. The page lists journal articles newest first, with the two most
recent years open and earlier years collapsed; working papers, chapters and
conference abstracts sit in collapsed sections below.
"""
import json, re, collections, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]
pubs = json.load(open(ROOT / "assets/publications.json", encoding="utf-8"))
abst = json.load(open(ROOT / "assets/conference-abstracts.json", encoding="utf-8"))
TOPIC = {"preference": "preferences", "public-health": "public-health", "other": "other"}
OPEN_YEARS = 2

def names(raw):
    return [n.strip() for n in re.split(r";\s*", re.sub(r"</?strong>", "", raw or "")) if n.strip()]

def authors(raw):
    n = names(raw)
    if not n: return ""
    if len(n) <= 3: return '    <p class="au-static">%s</p>' % "; ".join(n)
    return ('    <details class="au"><summary>%s <span class="au-more">and %d others</span></summary>'
            '<span class="au-full">%s</span></details>' % ("; ".join(n[:2]), len(n) - 2, "; ".join(n)))

def rec(year, title, au, venue, url, topic):
    out = ['<li class="rec" data-topic="%s">' % topic, '  <div class="rec-year">%s</div>' % year,
           '  <div class="rec-body">', '    <p class="rec-title">%s</p>' % title]
    a = authors(au)
    if a: out.append(a)
    if venue: out.append('    <p class="rec-venue">%s</p>' % venue)
    if url: out.append('    <p class="rec-links"><a href="%s">%s</a></p>' % (url, "DOI" if "doi.org" in url else "Link"))
    return "\n".join(out + ["  </div>", "</li>"])

def venue(p):
    return p.get("journal", "") + (", " + p["citation_detail"] if p.get("citation_detail") else "")

def link(p):
    return p.get("doi_url") or p.get("url") or ""

def entry(p):
    return rec(p["year"], p["title"], p.get("authors_html", ""), venue(p), link(p), TOPIC.get(p.get("field"), "other"))

groups = collections.defaultdict(list)
for p in pubs: groups[p.get("type", "journal")].append(p)
for g in groups.values(): g.sort(key=lambda p: (p.get("sort_date") or f"{p['year']}-01"), reverse=True)
journal = groups["journal"]; working = groups["working"]; other = groups["chapter"] + groups["data"]

by_year = collections.OrderedDict()
for p in journal: by_year.setdefault(str(p["year"]), []).append(p)

h = []
h.append('---\ntitle: "Papers"\ndescription: "Peer-reviewed articles, working papers, chapters, datasets and conference abstracts in health economics and choice modelling."\n---\n')
h.append(f'{len(journal)} journal articles, newest first. Earlier years, working papers and conference abstracts open on click. '
         '<a href="/assets/publications.bib">All citations as BibTeX</a>.\n')
h.append('```{=html}\n<div class="filter" id="paper-filter">\n'
         '  <button type="button" data-filter="all" aria-pressed="true">All</button>\n'
         '  <button type="button" data-filter="preferences" aria-pressed="false">Preferences</button>\n'
         '  <button type="button" data-filter="public-health" aria-pressed="false">Public health</button>\n'
         '  <button type="button" data-filter="other" aria-pressed="false">Other</button>\n</div>\n'
         '<input type="search" id="papers-search" class="papers-search" placeholder="Search titles, authors, journals" aria-label="Search papers">\n```\n')

h.append("## Journal articles\n\n```{=html}")
for i, (yr, items) in enumerate(by_year.items()):
    if i < OPEN_YEARS:
        h.append('<h3 class="yr">%s</h3>\n<ul class="rec-list">' % yr)
        h += [entry(p) for p in items]
        h.append("</ul>")
    else:
        h.append('<details class="sec yr-sec"><summary>%s <span class="sec-n">%d</span></summary>\n<ul class="rec-list">' % (yr, len(items)))
        h += [entry(p) for p in items]
        h.append("</ul>\n</details>")
h.append("```\n")

def section(title, items, render):
    s = ["## %s\n\n```{=html}" % title,
         '<details class="sec"><summary>Show %d <span class="au-more">open</span></summary>\n<ul class="rec-list">' % len(items)]
    s += [render(x) for x in items]
    s.append("</ul>\n</details>\n```\n")
    return "\n".join(s)

h.append(section("Working papers and preprints", working, entry))
h.append(section("Book chapters and datasets", other, entry))
h.append(section("Conference abstracts", sorted(abst, key=lambda a: a["year"], reverse=True),
                 lambda a: rec(a["year"], a["title"], a["authors"], a["venue"], a["url"], "abstract")))
h.append("Paywalled and you want it? Email me.\n")
(ROOT / "publications/index.qmd").write_text("\n".join(h), encoding="utf-8")
print(f"papers page: {len(journal)} journal, {len(working)} working, {len(other)} chapters/data, {len(abst)} abstracts")
