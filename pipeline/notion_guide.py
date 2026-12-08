"""Publish today's setup guide to the public "rivaanverse.ai Resources" Notion page and point the DM at it.

usage: python3 pipeline/notion_guide.py out/today/guide.md out/today/automation.json [--dry-run]

guide.md is written by the build (see build_prompt.md, "Setup guide"). The first line is "# Title"; the rest supports
## / ### headings, "- " and "1. " lists, ``` code fences, "---" dividers, paragraphs, and inline **bold**, `code`,
[text](https://...) links. The page is created inside the published Resources page (Rivaan's Space), so it is public
at once. On success automation.json gets resource_url = the guide, tool_url = the old link, link_label = "Open the
setup guide". On ANY failure automation.json is left as it was (the DM still sends the tool's own link).
Needs NOTION_TOKEN (GitHub secret). Never prints it.
"""
import json, os, re, sys, time
import requests

PARENT = "4301fde344c780fb86a6d2311ae50ae7"          # rivaanverse.ai Resources, published to web
SITE = "https://slash-jelly-c39.notion.site"
API = "https://api.notion.com/v1"
HDR = lambda tok: {"Authorization": f"Bearer {tok}", "Notion-Version": "2022-06-28", "Content-Type": "application/json"}

INLINE = re.compile(r"(\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\((https?://[^)\s]+)\))")


def rich(text):
    out, pos = [], 0
    def add(s, **ann):
        link = ann.pop("link", None)
        for i in range(0, len(s), 1900):
            t = {"type": "text", "text": {"content": s[i:i + 1900]}}
            if link: t["text"]["link"] = {"url": link}
            if ann: t["annotations"] = ann
            out.append(t)
    for m in INLINE.finditer(text):
        if m.start() > pos: add(text[pos:m.start()])
        if m.group(2) is not None: add(m.group(2), bold=True)
        elif m.group(3) is not None: add(m.group(3), code=True)
        else: add(m.group(4), link=m.group(5))
        pos = m.end()
    if pos < len(text): add(text[pos:])
    return out or [{"type": "text", "text": {"content": ""}}]


def block(kind, text):
    return {"object": "block", "type": kind, kind: {"rich_text": rich(text)}}


def parse(md):
    lines = md.splitlines()
    title = "Setup guide"
    if lines and lines[0].startswith("# "):
        title = lines.pop(0)[2:].strip()
    blocks, para, i = [], [], 0
    def flush():
        if para: blocks.append(block("paragraph", " ".join(para))); para.clear()
    while i < len(lines):
        l = lines[i]; s = l.strip()
        if s.startswith("```"):
            flush(); lang = s[3:].strip() or "plain text"; code = []; i += 1
            while i < len(lines) and not lines[i].strip().startswith("```"):
                code.append(lines[i]); i += 1
            lang = {"sh": "shell", "bash": "shell", "zsh": "shell", "console": "shell", "ps": "powershell", "py": "python", "js": "javascript"}.get(lang, lang)
            blocks.append({"object": "block", "type": "code", "code": {"rich_text": [{"type": "text", "text": {"content": "\n".join(code)[:1990]}}], "language": lang}})
        elif not s: flush()
        elif s == "---": flush(); blocks.append({"object": "block", "type": "divider", "divider": {}})
        elif s.startswith("### "): flush(); blocks.append(block("heading_3", s[4:]))
        elif s.startswith("## "): flush(); blocks.append(block("heading_2", s[3:]))
        elif s.startswith("# "): flush(); blocks.append(block("heading_2", s[2:]))
        elif re.match(r"^[-*] ", s): flush(); blocks.append(block("bulleted_list_item", s[2:]))
        elif re.match(r"^\d+[.)] ", s): flush(); blocks.append(block("numbered_list_item", re.sub(r"^\d+[.)] ", "", s)))
        else: para.append(s)
        i += 1
    flush()
    return title, blocks


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    dry = "--dry-run" in sys.argv
    guide, auto_p = args[0], args[1]
    if not os.path.isfile(guide):
        print("no guide.md: the DM keeps the tool link"); return 0
    title, blocks = parse(open(guide).read())
    if len(blocks) < 6:
        print(f"guide too short ({len(blocks)} blocks): keeping the tool link"); return 0
    if dry:
        print(json.dumps({"title": title, "blocks": len(blocks), "first": blocks[:4]}, indent=1)[:3000]); return 0
    tok = os.environ.get("NOTION_TOKEN")
    if not tok:
        print("NOTION_TOKEN not set: keeping the tool link"); return 0
    try:
        body = {"parent": {"page_id": PARENT}, "icon": {"type": "emoji", "emoji": "⚡"},
                "properties": {"title": {"title": [{"type": "text", "text": {"content": title[:200]}}]}},
                "children": blocks[:100]}
        r = requests.post(f"{API}/pages", headers=HDR(tok), json=body, timeout=60)
        if r.status_code >= 300:
            print(f"Notion said {r.status_code}: {r.text[:300]}"); return 0
        pid = r.json()["id"]
        for k in range(100, len(blocks), 100):     # Notion takes 100 blocks per request
            requests.patch(f"{API}/blocks/{pid}/children", headers=HDR(tok), json={"children": blocks[k:k + 100]}, timeout=60).raise_for_status()
        url = f"{SITE}/{pid.replace('-', '')}"
        ok = False
        for _ in range(6):                          # the public copy can lag a few seconds
            g = requests.get(url, headers={"User-Agent": "Mozilla/5.0"}, timeout=30, allow_redirects=True)
            if g.status_code == 200: ok = True; break
            time.sleep(10)
        if not ok:
            print(f"guide created but not public yet ({url}): keeping the tool link"); return 0
        a = json.load(open(auto_p))
        if a.get("needed"):
            a["tool_url"] = a.get("resource_url")
            a["resource_url"] = url
            a["link_label"] = "Open the setup guide"
            json.dump(a, open(auto_p, "w"), ensure_ascii=False, indent=1)
        print(f"guide published: {url}")
    except Exception as e:
        print(f"guide step failed ({type(e).__name__}: {str(e)[:200]}): keeping the tool link")
    return 0


if __name__ == "__main__":
    sys.exit(main())
