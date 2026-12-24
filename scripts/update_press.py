"""Bring press articles into the column, interview, video and news pages.

press.json holds the articles. New ones come from the newspapers' own RSS
feeds, and only when the name is in the headline, or in the byline or summary
of a column. Headlines with a word from "skip" are left for the owner to add
by hand. Only the headline, outlet, date and link are used; the article stays
with the newspaper.
"""
import html
import json
import pathlib
import re
import urllib.request
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parent.parent
# Page, then the kinds of article listed there with their headings.
PAGES = {
    "columns.html": [("기고", "")],
    "interviews.html": [("인터뷰", "인터뷰"), ("토론회", "토론회와 콘퍼런스")],
    "videos.html": [("방송", "펜앤마이크 방송")],
    "news.html": [("보도", "")],
}
ON_HOME = 4


def new_items(outlet, url, keyword, skip):
    request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; RSS reader)"})
    with urllib.request.urlopen(request, timeout=30) as reply:
        feed = ET.fromstring(reply.read().strip())
    for item in feed.iter("item"):
        title = html.unescape((item.findtext("title") or "").strip())
        link = (item.findtext("link") or "").strip()
        when = item.findtext("pubDate") or item.findtext("{http://purl.org/dc/elements/1.1/}date") or ""
        day = re.match(r"\d{4}-\d\d-\d\d", when.strip())
        if not (day and link.startswith("https://")) or any(word in title for word in skip):
            continue
        column = re.search(r"기고|칼럼|시론", title + (item.findtext("category") or ""))
        by = (item.findtext("author") or "") + (item.findtext("description") or "")[:120]
        if keyword in title or (column and keyword in by):
            kind = "기고" if column else "인터뷰" if "인터뷰" in title else "방송" if "경제포커스" in title else "보도"
            yield {"kind": kind, "outlet": outlet, "date": day[0], "title": title, "url": link}


def key(item):
    """Outlet and article number, because one article can have several addresses."""
    return item["outlet"], re.findall(r"\d{5,}|$", item["url"])[0]


def shown(date):
    return " ".join(f"{int(p)}{unit}" for p, unit in zip(date.split("-"), "년월일"))


def row(item):
    note = f'“{item["quote"]}”' if item.get("quote") else item.get("note")
    note = f"<p>{html.escape(note)}</p>" if note else ""
    return (f'        <li><p class="meta">{html.escape(item["outlet"])} · '
            f'<time datetime="{item["date"]}">{shown(item["date"])}</time></p>'
            f'<h3><a href="{html.escape(item["url"])}">{html.escape(item["title"])}</a></h3>{note}</li>')


def fill(page, block):
    start, end = "<!-- press:start -->", "<!-- press:end -->"
    text = (ROOT / page).read_text("utf-8")
    head, rest = text.split(start, 1)
    (ROOT / page).write_text(f"{head}{start}\n{block}\n    {end}{rest.split(end, 1)[1]}", "utf-8")


def main():
    path = ROOT / "press.json"
    data = json.loads(path.read_text("utf-8"))
    known = {key(i) for i in data["items"]}
    for outlet, url in data["feeds"]:
        try:
            found = list(new_items(outlet, url, data["keyword"], data["skip"]))
        except (OSError, ET.ParseError) as error:
            print(f"::warning::{outlet} could not be read: {error}")
            continue
        print(outlet, "read,", len(found), "matching")
        for item in found:
            if key(item) not in known:
                known.add(key(item))
                data["items"].append(item)
                print("added", item["title"])
    data["items"].sort(key=lambda i: i["date"], reverse=True)

    def listed(kind, style, limit=None):
        rows = [row(i) for i in data["items"] if i["kind"] == kind][:limit]
        return f'      <ul class="{style}">\n' + "\n".join(rows) + "\n      </ul>"

    fill("index.html", listed("인터뷰", "press two", ON_HOME))
    for page, parts in PAGES.items():
        sections = []
        for kind, name in parts:
            heading = f"      <h2>{name}</h2>\n" if name else ""
            style = "section split" if name else "section"
            sections.append(f'    <section class="{style}">\n{heading}{listed(kind, "press")}\n    </section>')
        fill(page, "\n".join(sections))
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", "utf-8")


if __name__ == "__main__":
    main()
