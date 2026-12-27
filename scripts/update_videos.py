"""Bring YouTube videos into index.html and videos.html.

youtube.json holds the owner's channel, and a guest channel whose videos are
kept when their title contains the keyword. Thumbnails are left out on
purpose: they can show people who have not agreed to appear on this site.
"""
import datetime
import html
import json
import pathlib
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parent.parent
ON_HOME = 6
NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}
KST = datetime.timezone(datetime.timedelta(hours=9))


def latest(channel):
    """The channel's newest videos (YouTube gives up to 15)."""
    url = f"https://www.youtube.com/feeds/videos.xml?channel_id={channel}"
    request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; RSS reader)"})
    with urllib.request.urlopen(request, timeout=30) as reply:
        feed = ET.fromstring(reply.read())
    videos = []
    for entry in feed.findall("a:entry", NS):
        when = datetime.datetime.fromisoformat(entry.findtext("a:published", "", NS).replace("Z", "+00:00"))
        videos.append({
            "id": entry.findtext("yt:videoId", "", NS),
            "title": entry.findtext("a:title", "", NS).strip(),
            "date": when.astimezone(KST).strftime("%Y-%m-%d"),
        })
    videos = [v for v in videos if re.fullmatch(r"[\w-]{11}", v["id"])]
    if not videos:
        sys.exit(f"No videos came back for {channel}; the site was left as it is.")
    return videos


def cards(videos):
    lines = ['      <ul class="videos">']
    for v in videos:
        when = ""
        if v["date"]:
            year, month, day = map(int, v["date"].split("-"))
            when = f'<time datetime="{v["date"]}">{year}년 {month}월 {day}일</time>'
        lines.append(
            f'        <li><a href="https://www.youtube.com/watch?v={v["id"]}">'
            f'<span>{html.escape(v["title"])}</span></a>{when}</li>')
    return "\n".join(lines + ["      </ul>"])


def fill(text, name, block):
    start, end = f"<!-- {name}:start -->", f"<!-- {name}:end -->"
    head, rest = text.split(start, 1)
    tail = rest.split(end, 1)[1]
    return f"{head}{start}\n{block}\n      {end}{tail}"


def main():
    path = ROOT / "youtube.json"
    data = json.loads(path.read_text("utf-8"))
    guest = data["guest"]
    try:
        own = latest(data["channel"])
        guest_videos = latest(guest["channel"])
    except (OSError, ET.ParseError) as error:
        # YouTube sometimes answers its feed with 503. Keep the site as it is
        # and let the press update publish instead of failing the whole run.
        print(f"::warning::YouTube feed could not be read: {error}")
        return
    # Owner-curated: hidden videos stay off the site and softened display
    # titles survive the automatic refresh.
    hidden = set(data.get("hidden_ids", []))
    overrides = data.get("title_overrides", {})

    def curate(videos):
        return [{**v, "title": overrides.get(v["id"], v["title"])}
                for v in videos if v["id"] not in hidden]

    own = curate(own)
    saved = {v["id"]: v for v in curate(data["guest_videos"])}
    saved.update({v["id"]: v for v in curate(guest_videos) if guest["keyword"] in v["title"]})
    # Videos saved before this script existed have no date. They stay in their
    # newest-first order, below the dated ones (sorted() keeps the order of ties).
    data["guest_videos"] = sorted(saved.values(), key=lambda v: v["date"], reverse=True)
    # The month changes this file at least monthly, because GitHub pauses
    # scheduled jobs in repositories with no commits for 60 days.
    data["checked"] = datetime.datetime.now(KST).strftime("%Y-%m")

    pages = {}
    for page, limit in (("index.html", ON_HOME), ("videos.html", None)):
        text = (ROOT / page).read_text("utf-8")
        text = fill(text, "own", cards(own[:limit]))
        if page == "videos.html":
            text = fill(text, "guest", cards(data["guest_videos"]))
        pages[page] = text
    for page, text in pages.items():
        (ROOT / page).write_text(text, "utf-8")
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", "utf-8")


if __name__ == "__main__":
    main()
