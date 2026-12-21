#!/usr/bin/env python3
"""KapsaRota automated SEO, sitemap, link, JSON-LD, PWA & data-integrity verifier."""

import glob
import json
import os
import re
import sys
import xml.etree.ElementTree as ET
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://www.kapsarota.com/"


class PageAuditParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.in_title = False
        self.in_script = False
        self.in_style = False
        self.in_h1 = False
        self.script_type = ""
        self.title = ""
        self.desc = ""
        self.canonical = ""
        self.robots = ""
        self.h1s = []
        self.links = []
        self.jsonlds = []
        self._buf = []

    def handle_starttag(self, tag, attrs):
        t = tag.lower()
        a = {k.lower(): (v or "") for k, v in attrs}
        if t == "script":
            self.in_script = True
            self.script_type = a.get("type", "").lower()
            self._buf = []
        elif t == "style":
            self.in_style = True
        elif t == "title" and not self.in_script:
            self.in_title = True
        elif t == "h1" and not self.in_script and not self.in_style:
            self.in_h1 = True
            self._buf = []
        elif t == "meta":
            n = a.get("name", "").lower()
            if n == "description":
                self.desc = a.get("content", "")
            elif n == "robots":
                self.robots = a.get("content", "")
        elif t == "link" and a.get("rel", "").lower() == "canonical":
            self.canonical = a.get("href", "")
        elif t == "a" and not self.in_script:
            href = a.get("href", "")
            if href:
                self.links.append(href)

    def handle_endtag(self, tag):
        t = tag.lower()
        if t == "script":
            if self.script_type == "application/ld+json":
                self.jsonlds.append("".join(self._buf))
            self.in_script = False
            self.script_type = ""
        elif t == "style":
            self.in_style = False
        elif t == "title":
            self.in_title = False
        elif t == "h1" and self.in_h1:
            self.in_h1 = False
            self.h1s.append(" ".join("".join(self._buf).split()))

    def handle_data(self, data):
        if self.in_title and not self.in_script:
            self.title += data
        elif self.in_h1 and not self.in_script and not self.in_style:
            self._buf.append(data)
        elif self.in_script and self.script_type == "application/ld+json":
            self._buf.append(data)


def main():
    errors = []

    # 1. Verify sitemap.xml
    sm_path = os.path.join(ROOT, "sitemap.xml")
    tree = ET.parse(sm_path)
    ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    urls = tree.findall("sm:url", ns)
    if len(urls) < 140:
        errors.append(f"sitemap.xml has unexpectedly few URLs: {len(urls)}")

    seen = set()
    sitemap_targets = set()
    for u in urls:
        loc = u.findtext("sm:loc", "", ns)
        lm = u.findtext("sm:lastmod", "", ns)
        cf = u.findtext("sm:changefreq", "", ns)
        pr = u.findtext("sm:priority", "", ns)
        if loc in seen:
            errors.append(f"Duplicate URL in sitemap.xml: {loc}")
        seen.add(loc)
        if not re.match(r"^\d{4}-\d{2}-\d{2}$", lm):
            errors.append(f"Invalid lastmod in sitemap.xml for {loc}: {lm}")
        if cf not in ("daily", "weekly", "monthly"):
            errors.append(f"Invalid changefreq in sitemap.xml for {loc}: {cf}")
        if not pr:
            errors.append(f"Missing priority in sitemap.xml for {loc}")

        rel = loc.replace(BASE, "") or "index.html"
        sitemap_targets.add(rel)
        fp = os.path.join(ROOT, rel)
        if not os.path.exists(fp):
            errors.append(f"Missing file referenced in sitemap.xml: {rel}")
            continue

        if rel.lower().endswith(".pdf"):
            with open(fp, "rb") as pdf:
                header = pdf.read(8)
                pdf.seek(max(0, os.path.getsize(fp) - 1024))
                trailer = pdf.read()
            if not header.startswith(b"%PDF-") or b"startxref" not in trailer or b"%%EOF" not in trailer:
                errors.append(f"Invalid or incomplete PDF in sitemap: {rel}")
            continue

        p = PageAuditParser()
        p.feed(open(fp, encoding="utf-8", errors="ignore").read())
        if p.canonical != loc:
            errors.append(f"Canonical mismatch in {rel}: {p.canonical!r} != {loc!r}")
        if "noindex" in p.robots.lower():
            errors.append(f"noindex page included in sitemap.xml: {rel}")
        if len(p.title.strip()) < 10:
            errors.append(f"Missing/short <title> in {rel}")
        if len(p.desc.strip()) < 50:
            errors.append(f"Missing/short meta description in {rel}")
        if len(p.h1s) != 1:
            errors.append(f"Expected 1 DOM <h1> in {rel}, found {len(p.h1s)}")
        for raw_json in p.jsonlds:
            try:
                json.loads(raw_json)
            except Exception as exc:
                errors.append(f"Invalid JSON-LD in {rel}: {exc}")

    # 2. Verify site-haritasi.html covers 100% of sitemap URLs and has 0 broken links
    sh_path = os.path.join(ROOT, "site-haritasi.html")
    sh = PageAuditParser()
    sh.feed(open(sh_path, encoding="utf-8").read())
    linked = set()
    for href in sh.links:
        if href.startswith("#") or href.startswith("http") or href.startswith("mailto:"):
            continue
        target = "index.html" if href in ("./", "/") else href.split("#")[0].split("?")[0]
        if not os.path.exists(os.path.join(ROOT, target)):
            errors.append(f"Broken local link in site-haritasi.html: {href}")
        linked.add(target)
    missing_in_dir = sitemap_targets - linked
    if missing_in_dir:
        errors.append(f"URLs missing from site-haritasi.html: {sorted(missing_in_dir)[:10]}")

    # 3. Verify robots.txt, llms.txt, manifest.json, sw.js
    rob = open(os.path.join(ROOT, "robots.txt"), encoding="utf-8").read()
    if "Sitemap: https://www.kapsarota.com/sitemap.xml" not in rob:
        errors.append("robots.txt missing Sitemap directive")

    llms = open(os.path.join(ROOT, "llms.txt"), encoding="utf-8").read()
    for rel in re.findall(r"https://www\.kapsarota\.com/([^\s\)]*)", llms):
        target = rel or "index.html"
        if not os.path.exists(os.path.join(ROOT, target)):
            errors.append(f"Broken URL in llms.txt: {rel}")

    for req_file in ("manifest.json", "sw.js", "kr-pwa.js", "kr-backup.js", "kr-docx.js", "kr-xlsx.js", "kr-tymm-codes.js"):
        if not os.path.exists(os.path.join(ROOT, req_file)):
            errors.append(f"Required core file missing: {req_file}")

    # 4. Validate every JSON asset parses cleanly
    json_paths = glob.glob(os.path.join(ROOT, "*.json")) + glob.glob(os.path.join(ROOT, "il", "data", "*.json"))
    for jp in sorted(json_paths):
        try:
            json.load(open(jp, encoding="utf-8"))
        except Exception as exc:
            errors.append(f"Invalid JSON in {os.path.relpath(jp, ROOT)}: {exc}")

    # 5. Ensure no stale user-facing (.doc) labels remain on public pages
    stale_re = re.compile(r"\(\.doc\)|Word \.doc(?![x-])")
    for fp in sorted(glob.glob(os.path.join(ROOT, "*.html"))):
        bn = os.path.basename(fp)
        if bn == "admin.html":
            continue
        txt = open(fp, encoding="utf-8", errors="ignore").read()
        if stale_re.search(txt):
            errors.append(f"Stale (.doc) label found in {bn}")

    print(
        f"Verified {len(urls)} sitemap URLs, {len(linked)} site-haritasi links, "
        f"{len(json_paths)} JSON files | Errors: {len(errors)}"
    )
    for err in errors:
        print("ERROR:", err)
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
