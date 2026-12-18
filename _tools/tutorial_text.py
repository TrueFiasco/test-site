#!/usr/bin/env python3
"""
Write each tutorial's text into its index.html.

A tutorial's words live in content.js and are put on screen by JavaScript, one
section at a time, when the reader gets to that section. A program that only
reads the page as the server sends it finds none of them. This script copies
the same words into index.html so they are there before any script runs.

Nothing changes for a reader with JavaScript: the copy is hidden from the
first moment and the tutorial runs exactly as before. A reader without
JavaScript gets the whole tutorial as one plain page.

    python _tools/tutorial_text.py            rewrite every tutorial page
    python _tools/tutorial_text.py --check    say which pages are out of date

Run it after every change to a content.js. It needs the internet when a
section shows a file from another site (the Tesseract shaders).

The copy sits between two pairs of comments in index.html. Do not edit
between them: the next run replaces it.
"""
import argparse
import hashlib
import html
import re
import sys
import urllib.request
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TUTORIALS = ROOT / "tutorials"

# Raise this when the script changes what it writes, so --check notices.
VERSION = "2"

HEAD_START = "<!-- tutorial-text:head (written by _tools/tutorial_text.py) -->"
HEAD_END = "<!-- /tutorial-text:head -->"
BODY_START_RE = re.compile(r"<!-- tutorial-text:body [^>]*-->")
BODY_END = "<!-- /tutorial-text:body -->"

# What a reader sees after the last section. Keep in step with buildEnding()
# in framework/core/tutorialPage.js.
DEFAULT_ENDING = (
    "<p><strong>That is the last section.</strong> Stuck on something in it, or on a "
    "project of your own? A one-to-one lesson is an hour on a video call, working on your file.</p>\n"
    '<p><a href="../../services/teaching/">Lessons</a> <a href="../">More tutorials</a></p>'
)

STAGE_LABELS = {"data": "Data", "programming": "Programming", "art": "Art"}

HEAD_BLOCK = f"""{HEAD_START}
  <script>document.documentElement.classList.add('has-js');</script>
  <style>.has-js .tutorial-text {{ display: none; }}</style>
  <noscript><style>
    .tutorial-hero, .hero-section {{ min-height: 0 !important; height: auto !important; padding: 3rem 1.5rem 0 !important; }}
    .tutorial-hero canvas, .hero-section canvas, [data-start-tutorial], [data-leave-tutorial], .click-hint,
    .mobile-tutorial-button, .settings-toggle, .truchet-settings-toggle, .ascii-settings-toggle, .hero-stages {{ display: none !important; }}
    .sr-only {{ position: static !important; width: auto; height: auto; margin: 0 0 1rem; clip: auto; white-space: normal; }}
    .tutorial-text {{ max-width: 46rem; margin: 0 auto; padding: 1rem 1.5rem 5rem; font-size: 1.05rem; line-height: 1.7; }}
    .tutorial-text h2 {{ margin: 0 0 0.75rem; font-size: 1.4rem; }}
    .tutorial-text section {{ margin-top: 2.5rem; }}
    .tutorial-text .tutorial-text-stage {{ margin: 0; font-size: 0.85rem; letter-spacing: 0.06em; text-transform: uppercase; opacity: 0.75; }}
    .tutorial-text ul, .tutorial-text ol {{ margin: 0 0 1rem 1.5rem; }}
    .tutorial-text img {{ max-width: 100%; height: auto; margin: 0.5rem 0 1rem; }}
    .tutorial-text pre {{ overflow: auto; padding: 1rem; margin: 0 0 1rem; border-radius: 8px; background: #111; font-size: 0.85rem; line-height: 1.5; }}
  </style></noscript>
  {HEAD_END}"""


class Stop(Exception):
    """A problem the person running the script has to fix."""


# ----------------------------------------------------------------------
# Reading content.js
# ----------------------------------------------------------------------

class JSLiteral:
    """Reads the object written in a content.js: objects, lists, strings,
    numbers, true, false and null. Anything cleverer is refused, with the
    line it is on."""

    NUMBER = re.compile(r"-?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?")
    WORD = re.compile(r"[A-Za-z_$][\w$]*")
    ESCAPES = {"n": "\n", "t": "\t", "r": "\r", "b": "\b", "f": "\f", "v": "\v", "0": "\0"}

    def __init__(self, text, name):
        self.s = text
        self.i = 0
        self.name = name

    def fail(self, message):
        line = self.s.count("\n", 0, self.i) + 1
        raise Stop(f"{self.name}, line {line}: {message}")

    def skip(self):
        s = self.s
        while self.i < len(s):
            if s[self.i].isspace():
                self.i += 1
            elif s.startswith("//", self.i):
                end = s.find("\n", self.i)
                self.i = len(s) if end < 0 else end
            elif s.startswith("/*", self.i):
                end = s.find("*/", self.i)
                if end < 0:
                    self.fail("a /* comment is never closed")
                self.i = end + 2
            else:
                return

    def value(self):
        self.skip()
        if self.i >= len(self.s):
            self.fail("the file ends in the middle of the content")
        c = self.s[self.i]
        if c == "{":
            return self.object()
        if c == "[":
            return self.list()
        if c in "\"'`":
            return self.string()
        m = self.NUMBER.match(self.s, self.i)
        if m:
            self.i = m.end()
            n = float(m.group())
            return int(n) if n.is_integer() and "." not in m.group() else n
        m = self.WORD.match(self.s, self.i)
        if m and m.group() in ("true", "false", "null", "undefined"):
            self.i = m.end()
            return {"true": True, "false": False}.get(m.group())
        self.fail("this script only reads plain values here (text, numbers, true, false, lists and { })")

    def object(self):
        out = {}
        self.i += 1
        while True:
            self.skip()
            if self.s[self.i] == "}":
                self.i += 1
                return out
            if self.s[self.i] in "\"'":
                key = self.string()
            else:
                m = self.WORD.match(self.s, self.i)
                if not m:
                    self.fail("expected a name before ':'")
                key = m.group()
                self.i = m.end()
            self.skip()
            if self.s[self.i] != ":":
                self.fail(f"expected ':' after {key}")
            self.i += 1
            out[key] = self.value()
            self.skip()
            if self.s[self.i] == ",":
                self.i += 1
            elif self.s[self.i] != "}":
                self.fail(f"expected ',' or '}}' after {key}")

    def list(self):
        out = []
        self.i += 1
        while True:
            self.skip()
            if self.s[self.i] == "]":
                self.i += 1
                return out
            out.append(self.value())
            self.skip()
            if self.s[self.i] == ",":
                self.i += 1
            elif self.s[self.i] != "]":
                self.fail("expected ',' or ']' in a list")

    def string(self):
        s = self.s
        quote = s[self.i]
        self.i += 1
        out = []
        while True:
            if self.i >= len(s):
                self.fail("a piece of text is never closed")
            c = s[self.i]
            if c == quote:
                self.i += 1
                return "".join(out)
            if quote == "`" and s.startswith("${", self.i):
                self.fail("${...} inside the text is not supported: write the words out")
            if c == "\n" and quote != "`":
                self.fail("a piece of text in quotes runs over the end of the line")
            if c == "\\":
                self.i += 1
                e = s[self.i]
                if e == "\n":
                    pass
                elif e == "x":
                    out.append(chr(int(s[self.i + 1:self.i + 3], 16)))
                    self.i += 2
                elif e == "u":
                    if s[self.i + 1] == "{":
                        end = s.index("}", self.i)
                        out.append(chr(int(s[self.i + 2:end], 16)))
                        self.i = end
                    else:
                        out.append(chr(int(s[self.i + 1:self.i + 5], 16)))
                        self.i += 4
                else:
                    out.append(self.ESCAPES.get(e, e))
                self.i += 1
            else:
                out.append(c)
                self.i += 1


def read_content(path):
    text = path.read_text(encoding="utf-8").replace("\r\n", "\n")
    start = re.search(r"^\s*(?:const|let|var)\s+[\w$]+\s*=\s*", text, re.M)
    if not start:
        raise Stop(f"{path}: no 'const Name = {{' found")
    reader = JSLiteral(text, str(path.relative_to(ROOT)))
    reader.i = start.end()
    content = reader.value()
    tutorial = content.get("tutorial") if isinstance(content, dict) else None
    if not tutorial or not tutorial.get("sections"):
        raise Stop(f"{path}: no tutorial.sections found")
    return tutorial


# ----------------------------------------------------------------------
# Turning a tutorial into plain HTML
# ----------------------------------------------------------------------

VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}
MAY_STAY_OPEN = {"p", "li", "dt", "dd", "tr", "td", "th", "thead", "tbody", "tfoot", "option", "colgroup"}


class Balance(HTMLParser):
    """Finds tags left open in a piece of a tutorial. Loose in the page, an
    unclosed tag could swallow whatever comes after it."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.problems = []

    def handle_starttag(self, tag, attrs):
        if tag not in VOID:
            self.stack.append(tag)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if tag not in self.stack:
            self.problems.append(f"</{tag}> closes nothing")
            return
        while self.stack:
            top = self.stack.pop()
            if top == tag:
                return
            if top not in MAY_STAY_OPEN:
                self.problems.append(f"<{top}> is never closed")

    def result(self):
        self.close()
        left = [t for t in self.stack if t not in MAY_STAY_OPEN]
        return self.problems + [f"<{t}> is never closed" for t in left]


def clean_fragment(fragment, where, show_subheadings):
    """A piece of a section, as the reader gets it."""
    # Headings written inside a section are hidden on the page (see the
    # framework README), so they stay out of the copy too.
    hidden = "1256" if show_subheadings else "123456"
    fragment = re.sub(rf"<h([{hidden}])\b[^>]*>.*?</h\1\s*>", "", fragment, flags=re.S | re.I)

    for pattern, why in (
        (r"<script\b", "a <script>"),
        (r"<style\b", "a <style>"),
        (r"<!--", "an HTML comment"),
        (r"\sid\s*=", "an id= (it would be on the page twice)"),
        (r"\son[a-z]+\s*=", "an on...= handler"),
    ):
        if re.search(pattern, fragment, re.I):
            raise Stop(f"{where}: the text contains {why}, which this script will not copy into the page")

    checker = Balance()
    checker.feed(fragment)
    problems = checker.result()
    if problems:
        raise Stop(f"{where}: {'; '.join(problems)}")

    fragment = re.sub(r"<img\b[^>]*>", lambda m: picture(m.group()), fragment, flags=re.I)
    return tidy(fragment)


def picture(tag):
    """A picture in the copy. A browser that runs JavaScript treats what is
    inside <noscript> as plain text, so it never fetches the file: the
    tutorial loads its own pictures as it always has."""
    return f"<noscript>{tag}</noscript>"


def tidy(fragment):
    """Drops the indentation and blank lines the text has in content.js.
    Text inside <pre> is left as it is, apart from spaces at line ends."""
    parts = re.split(r"(<pre\b.*?</pre\s*>)", fragment, flags=re.S | re.I)
    out = []
    for index, part in enumerate(parts):
        if index % 2:
            out.append("\n".join(line.rstrip() for line in part.split("\n")))
        else:
            lines = [line.strip() for line in part.split("\n")]
            out.append("\n".join(line for line in lines if line))
    return "\n".join(piece for piece in out if piece)


def fetch(source, folder):
    """The text of a file a section shows: on this site, or on another."""
    if re.match(r"https?://", source):
        try:
            request = urllib.request.Request(source, headers={"User-Agent": "tutorial-text"})
            with urllib.request.urlopen(request, timeout=30) as reply:
                return reply.read().decode("utf-8", errors="replace")
        except Exception as error:
            raise Stop(f"could not read {source}: {error}")
    path = (folder / source.split("?")[0]).resolve()
    if not path.is_file():
        raise Stop(f"{folder.name}: the file {source} does not exist")
    return path.read_text(encoding="utf-8", errors="replace")


def render_block(block, where, folder, show_subheadings):
    kind = block.get("type")
    if kind == "html":
        return clean_fragment(block.get("content", ""), where, show_subheadings)
    if kind == "image":
        src = block.get("source") or block.get("src") or block.get("image")
        if not src:
            raise Stop(f"{where}: a picture with no source")
        return picture(f'<img src="{html.escape(src)}" alt="{html.escape(block.get("alt", ""))}">')
    if kind == "widget":
        widget = block.get("widget") or {}
        wkind = widget.get("type")
        title = html.escape(widget.get("title", ""))
        if wkind in ("code-viewer", "tsv-table"):
            source = widget.get("source")
            if not source:
                raise Stop(f"{where}: a {wkind} with no source")
            text = fetch(source, folder).replace("\r\n", "\n")
            text = "\n".join(line.rstrip() for line in text.split("\n")).strip("\n")
            heading = f"<p><strong>{title}</strong></p>\n" if title else ""
            return f"{heading}<pre><code>{html.escape(text, quote=False)}</code></pre>"
        if wkind == "image-gallery":
            pictures = widget.get("images") or []
            out = [f"<p><strong>{title}</strong></p>"] if title else []
            for picture in pictures:
                if isinstance(picture, str):
                    picture = {"src": picture}
                src = picture.get("src") or picture.get("source")
                alt = picture.get("alt") or picture.get("caption") or picture.get("title") or ""
                out.append(picture(f'<img src="{html.escape(src)}" alt="{html.escape(alt)}">'))
            return "\n".join(out)
        raise Stop(f"{where}: this script does not know the widget '{wkind}'")
    raise Stop(f"{where}: this script does not know the block type '{kind}'")


def size_attributes(aspect):
    m = re.fullmatch(r"\s*(\d+)\s*:\s*(\d+)\s*", aspect or "")
    return f' width="{m.group(1)}" height="{m.group(2)}"' if m else ""


def render_tutorial(tutorial, folder):
    show_subheadings = bool(tutorial.get("showSubheadings"))
    stages = {s["id"]: s["label"] for s in tutorial.get("stages", [])} or STAGE_LABELS
    sections = tutorial["sections"]
    out = ['<article class="tutorial-text">']

    for section in sections:
        where = f"{folder.name}, section {section.get('id')}"
        out.append("<section>")
        stage = section.get("stage")
        if stage:
            out.append(f'<p class="tutorial-text-stage">{html.escape(stages.get(stage, stage))}</p>')
        out.append(f"<h2>{html.escape(section.get('title', ''))}</h2>")

        columns = section.get("content") or {}
        order = {"split": ["left", "right"], "full": ["full"], "triple": ["left", "center", "right"]}.get(section.get("layout"))
        if order is None:
            raise Stop(f"{where}: unknown layout '{section.get('layout')}'")
        for name in order:
            if columns.get(name):
                piece = render_block(columns[name], f"{where}, {name}", folder, show_subheadings)
                if piece:
                    out.append(piece)

        background = section.get("background") or {}
        if background.get("image"):
            alt = background.get("alt") or f"TouchDesigner network for section {section.get('id')}: {section.get('title', '')}"
            out.append(picture(
                f'<img src="{html.escape(background["image"])}" alt="{html.escape(alt)}"'
                f'{size_attributes(background.get("aspectRatio"))}>'
            ))

        if section is sections[-1] and tutorial.get("ending") is not False:
            ending = tutorial.get("ending")
            out.append(clean_fragment(ending, f"{folder.name}, ending", show_subheadings) if isinstance(ending, str) else DEFAULT_ENDING)
        out.append("</section>")

    out.append("</article>")
    return "\n".join(out)


# ----------------------------------------------------------------------
# Writing it into index.html
# ----------------------------------------------------------------------

def stamp_of(folder):
    digest = hashlib.sha256()
    digest.update(VERSION.encode())
    digest.update((folder / "content.js").read_bytes().replace(b"\r\n", b"\n"))
    return digest.hexdigest()[:16]


def current_stamp(page):
    m = BODY_START_RE.search(page)
    if not m:
        return None
    found = re.search(r"content=([0-9a-f]+)", m.group())
    return found.group(1) if found else None


def has_head_block(page):
    return HEAD_BLOCK in page


def put_head(page, name):
    if HEAD_START in page:
        start = page.index(HEAD_START)
        end = page.index(HEAD_END, start) + len(HEAD_END)
        return page[:start] + HEAD_BLOCK + page[end:]
    at = page.find("</head>")
    if at < 0:
        raise Stop(f"{name}: no </head> found")
    return page[:at] + "  " + HEAD_BLOCK + "\n" + page[at:]


def put_body(page, block, name):
    m = BODY_START_RE.search(page)
    if m:
        end = page.index(BODY_END, m.start()) + len(BODY_END)
        return page[:m.start()] + block + page[end:]
    body = page.find("<body")
    if body < 0:
        raise Stop(f"{name}: no <body> found")
    # Before the first script in the body, so the text is in the page ahead of them.
    places = [page.find(marker, body) for marker in ("<!-- Three.js -->", "<!-- Framework -->", "<script")]
    places = [p for p in places if p >= 0]
    if not places:
        raise Stop(f"{name}: no <script> found in the body")
    at = min(places)
    line_start = page.rfind("\n", 0, at) + 1
    return page[:line_start] + "  " + block + "\n\n" + page[line_start:]


def build(folder, tutorial):
    stamp = stamp_of(folder)
    start = f"<!-- tutorial-text:body content={stamp} (written by _tools/tutorial_text.py from content.js: do not edit here) -->"
    return start + "\n" + render_tutorial(tutorial, folder) + "\n" + BODY_END


def folders():
    return sorted(f for f in TUTORIALS.iterdir() if (f / "content.js").is_file() and (f / "index.html").is_file())


def main():
    parser = argparse.ArgumentParser(description="Write each tutorial's text into its index.html.")
    parser.add_argument("--check", action="store_true", help="change nothing; say which pages are out of date")
    parser.add_argument("names", nargs="*", help="tutorial folders to do (default: all of them)")
    args = parser.parse_args()

    todo = [f for f in folders() if not args.names or f.name in args.names]
    if not todo:
        raise Stop("no tutorial folders found")

    stale = []
    for folder in todo:
        index = folder / "index.html"
        raw = index.read_bytes()
        newline = "\r\n" if b"\r\n" in raw else "\n"
        page = raw.decode("utf-8").replace("\r\n", "\n")
        name = str(index.relative_to(ROOT)).replace("\\", "/")

        # A draft is kept out of search by the framework, which needs
        # JavaScript to do it. So a draft's text stays out of the page.
        tutorial = read_content(folder / "content.js")
        if tutorial.get("draft"):
            print(f"draft, left  {name}")
            continue

        if args.check:
            if current_stamp(page) != stamp_of(folder) or not has_head_block(page):
                stale.append(name)
                print(f"OUT OF DATE  {name}")
            else:
                print(f"up to date   {name}")
            continue

        new = put_body(put_head(page, name), build(folder, tutorial), name)
        if new == page:
            print(f"no change    {name}")
        else:
            index.write_bytes(new.replace("\n", newline).encode("utf-8"))
            print(f"written      {name}")

    if stale:
        print("\nRun:  python _tools/tutorial_text.py")
        return 1
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Stop as problem:
        print(f"Stopped: {problem}", file=sys.stderr)
        sys.exit(2)
