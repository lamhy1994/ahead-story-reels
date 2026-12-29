#!/usr/bin/env python3
# Pulls what a tutorial may show and say from the Ahead site's own guide pages (TUTORIAL.md, "Facts").
#   python3 pull_page.py start/sign-up guides/bybit-referral-code
# Reads the built site: $SITE (a clone's dist/, default ../../../aheadlearn-site/dist seen from the tutorial folder), and when that
# folder is missing, the live site https://aheadlearn.app with curl. Writes, in the tutorial folder it is run from:
#   web/pics/<page>-<k>.svg|.webp   every diagram and screenshot on the page (the site's own drawings and Keith's own screenshots)
#   pages.json                      per page: title, check date, the quick-step rows (picture + steps), every picture with its
#                                   numbered markers, the sources with their dates, and the page's whole text (the checks in
#                                   tts_tut.py compare button names and on-screen numbers with it)
# and prints a summary to write script.py from.
import sys, os, re, json, html, subprocess

SITE = os.environ.get("SITE") or os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "aheadlearn-site", "dist")
if not os.path.isdir(SITE): SITE = os.path.join(os.getcwd(), "..", "..", "..", "aheadlearn-site", "dist")
LIVE = "https://aheadlearn.app"

def get(path, binary=False):
    f = os.path.join(SITE, path.strip("/"), "index.html") if not os.path.splitext(path)[1] else os.path.join(SITE, path.strip("/"))
    if os.path.isfile(f): return open(f, "rb").read() if binary else open(f, encoding="utf-8").read()
    url = LIVE + "/" + path.strip("/") + ("" if os.path.splitext(path)[1] else "/")
    r = subprocess.run(["curl", "-sSfL", "--max-time", "40", url], capture_output=True)
    if r.returncode != 0: sys.exit(f"cannot read {path}: no {f} and curl {url} failed ({r.stderr.decode()[:200]})")
    return r.stdout if binary else r.stdout.decode("utf-8")

txt = lambda h: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", h))).strip()
def inner(h):                                             # step text as the film page shows it: bold kept, links and notes dropped
    h = re.sub(r"<sup[^>]*>.*?</sup>", "", h, flags=re.S); h = re.sub(r"<svg.*?</svg>", "", h, flags=re.S)
    h = re.sub(r"<b\b[^>]*>", "<b>", h)                  # <b translate="no"> -> <b>; a copy button keeps its text (the code), not its icon
    h = re.sub(r"<(?!/?b>)[^>]+>", " ", h); return re.sub(r"\s+", " ", html.unescape(h).replace("<b>", "\x01").replace("</b>", "\x02")).strip().replace("\x01", "<b>").replace("\x02", "</b>")

def marks(svg):
    vb = re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', svg); W, H = float(vb.group(1)), float(vb.group(2)); out = {}
    for g in re.findall(r'<g class="dg-mk">(.*?)</g>', svg, flags=re.S):
        c = re.search(r'<circle cx="([\d.]+)" cy="([\d.]+)"', g); n = re.search(r'class="dg-mk-n"[^>]*>([^<]+)<', g)
        if c and n: out[n.group(1).strip()] = [round(float(c.group(1)) / W, 4), round(float(c.group(2)) / H, 4)]
    return W, H, out

def pull(page):
    s = get(page); main = re.search(r"<main[^>]*>(.*)</main>", s, re.S).group(1); slug = page.strip("/").replace("/", "-")
    P = {"page": page.strip("/"), "url": f"{LIVE}/{page.strip('/')}/", "title": txt(re.search(r"<h1[^>]*>(.*?)</h1>", main, re.S).group(1))}
    m = re.search(r'<p class="checked">(.*?)</p>', main, re.S); P["checked"] = txt(m.group(1)) if m else ""
    pics = []; os.makedirs("web/pics", exist_ok=True)
    def add_pic(frag):
        sv = re.search(r"<svg class=\"dg.*?</svg>", frag, re.S); im = re.search(r'<img[^>]+src="([^"]+)"[^>]*>', frag)
        if sv:
            svg = sv.group(0); key = f"{slug}-{len(pics) + 1}.svg"
            for q in pics:
                if q.get("_raw") == svg: return q["key"]
            W, H, mk = marks(svg); open(f"web/pics/{key}", "w", encoding="utf-8").write(svg)
            lab = re.search(r'aria-label="([^"]*)"', svg); pics.append({"key": key, "kind": "svg", "w": W, "h": H, "marks": mk, "label": html.unescape(lab.group(1)) if lab else "", "_raw": svg}); return key
        if im:
            src = im.group(1).split("?")[0]; key = f"{slug}-{len(pics) + 1}{os.path.splitext(src)[1]}"
            for q in pics:
                if q.get("_raw") == src: return q["key"]
            open(f"web/pics/{key}", "wb").write(get(src, binary=True))
            w = re.search(r'width="(\d+)"', im.group(0)); h = re.search(r'height="(\d+)"', im.group(0)); alt = re.search(r'alt="([^"]*)"', im.group(0))
            pics.append({"key": key, "kind": "img", "w": int(w.group(1)) if w else 0, "h": int(h.group(1)) if h else 0, "marks": {}, "label": html.unescape(alt.group(1)) if alt else "", "_raw": src}); return key
        return None
    rows = []
    qs = re.search(r'<section class="qs".*?</section>', main, re.S)
    if qs:
        P["qs_title"] = txt(re.search(r"<h2[^>]*>(.*?)</h2>", qs.group(0), re.S).group(1))
        m = re.search(r'<p class="qs-intro">(.*?)</p>', qs.group(0), re.S); P["qs_intro"] = txt(m.group(1)) if m else ""
        m = re.search(r'<p class="qs-note">(.*?)</p>', qs.group(0), re.S); P["qs_note"] = txt(re.sub(r"<sup.*?</sup>", "", m.group(1), flags=re.S)) if m else ""
        for li in re.findall(r'<li class="qs-row[^"]*">(.*?)</li>', qs.group(0), re.S):
            pic = re.search(r'<div class="qs-pic">(.*?)</div>\s*<div class="qs-txt">', li, re.S)
            steps = [{"n": txt(n), "html": inner(b)} for n, b in re.findall(r'<p class="qs-step"><span class="n">(.*?)</span>(.*?)</p>', li, re.S)]
            rows.append({"pic": add_pic(pic.group(1)) if pic else None, "steps": steps})
    for frag in re.findall(r"<svg class=\"dg.*?</svg>|<img[^>]+src=\"/assets/shots/[^>]+>", main, re.S): add_pic(frag)      # every other picture on the page
    # picture tiles (the /ig/ page): one drawing, a few bold words, one short line. Drawings, not app screens: their note says so.
    P["tiles"] = []
    for tid, body in re.findall(r'<figure class="ig-tile"(?: id="([^"]*)")?>(.*?)</figure>', main, re.S):
        sv = re.search(r"<svg.*?</svg>", body, re.S); cap = re.search(r"<figcaption>(.*?)</figcaption>", body, re.S)
        if not sv or not cap: continue
        key = f"{slug}-t{len(P['tiles']) + 1}.svg"; open(f"web/pics/{key}", "w", encoding="utf-8").write(sv.group(0))
        vb = re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', sv.group(0)); n = re.search(r'<span class="ig-n">(.*?)</span>', cap.group(1), re.S)
        b = re.search(r"<b>(.*?)</b>", cap.group(1), re.S); l = re.search(r'<span class="ig-l">(.*?)</span>\s*$', cap.group(1), re.S)
        title = txt(re.sub(r'<span class="ig-n">.*?</span>', "", b.group(1), flags=re.S)) if b else ""
        pics.append({"key": key, "kind": "svg", "w": float(vb.group(1)), "h": float(vb.group(2)), "marks": {}, "label": title, "_raw": sv.group(0)})
        P["tiles"].append({"pic": key, "id": tid, "n": txt(n.group(1)) if n else "", "title": title, "line": txt(re.sub(r"<sup.*?</sup>", "", l.group(1), flags=re.S)) if l else ""})
    P["rows"] = rows; P["pics"] = [{k: v for k, v in q.items() if k != "_raw"} for q in pics]
    src = re.search(r'<h2[^>]*id="sources"[^>]*>.*?</h2>(.*?)(?:</main>|<h2|$)', main, re.S); P["sources"] = []
    for i, it in enumerate(re.findall(r"<li[^>]*>(.*?)</li>", src.group(1), re.S) if src else [], 1):
        u = re.search(r'href="([^"]+)"', it); a = re.search(r"<a[^>]*>(.*?)</a>", it, re.S)
        P["sources"].append({"n": i, "title": txt(a.group(1)) if a else txt(it)[:90], "url": html.unescape(u.group(1)) if u else None, "line": txt(it)})
    P["text"] = txt(re.sub(r"<script.*?</script>", " ", main, flags=re.S))
    return P

if __name__ == "__main__":
    if len(sys.argv) < 2: sys.exit("usage: pull_page.py <page> [<page> ...]   e.g. start/sign-up guides/bybit-referral-code")
    out = {p.strip("/"): pull(p) for p in sys.argv[1:]}
    json.dump(out, open("pages.json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    for k, P in out.items():
        print(f"\n== {k}: {P['title']}\n   {P['checked']}")
        if P["rows"]: print(f"   quick steps: {P.get('qs_title', '')}" + (f"  ({P['qs_intro']})" if P.get("qs_intro") else ""))
        for r in P["rows"]:
            print(f"   row  pic {r['pic']}")
            for st in r["steps"]: print(f"        {st['n']}. {st['html']}")
        if P.get("qs_note"): print(f"   note: {P['qs_note']}")
        for tl in P.get("tiles", []): print(f"   tile {tl['pic']}  {tl['n']} {tl['title']}: {tl['line'][:120]}")
        for q in P["pics"]: print(f"   pic  {q['key']}  {q['kind']} {q['w']:g}x{q['h']:g}  markers {sorted(q['marks'])}  {q['label'][:110]}")
        for sc in P["sources"]: print(f"   [{sc['n']}] {sc['line'][:150]}  {sc['url'] or '(no public page)'}")
    print("\nwrote pages.json and web/pics/")
