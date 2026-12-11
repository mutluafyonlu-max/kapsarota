#!/usr/bin/env python3
"""
KapsaRota — Resmî MEB / ÖRGM Duyuru Tarayıcısı
Yalnızca Python standart kütüphanesini kullanır.
MEB sunucusuna geçici olarak erişilemezse mevcut meb-duyurular.json dosyasını korur.
"""
import html
import json
import os
import re
import urllib.request
from datetime import datetime, timezone

OUT_FILE = "meb-duyurular.json"
HEADERS = {
    "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
    "Accept-Language": "tr-TR,tr;q=0.9",
}

KEYWORDS = (
    "bep", "özel eğitim", "ozel egitim", "rehberlik", "pdr", "bilsem",
    "maarif", "tymm", "tedbir", "danışmanlık", "danismanlik", "kaynaştırma",
    "kaynastirma", "destek eğitim", "lgs", "yks", "sınav", "sinav",
    "öğretmen", "ogretmen", "çalışma takvimi", "calisma takvimi", "zümre", "şök"
)


def fetch_html(url: str, timeout: int = 18) -> str:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        raw = resp.read()
        for enc in ("utf-8", "windows-1254", "iso-8859-9"):
            try:
                return raw.decode(enc)
            except UnicodeDecodeError:
                continue
        return raw.decode("utf-8", errors="ignore")


def clean_text(s: str) -> str:
    s = re.sub(r"<[^>]+>", " ", s)
    s = html.unescape(s)
    return " ".join(s.split()).strip()


def parse_orgm(page_html: str):
    items = []
    # Match announcement links pointing to /www/.../icerik/...
    for m in re.finditer(r'<a[^>]+href="([^"]*(?:/www/[^"]+/icerik/\d+[^"]*))"[^>]*>([\s\S]*?)</a>', page_html, re.I):
        href, inner = m.group(1).strip(), clean_text(m.group(2))
        if len(inner) < 12 or len(inner) > 220:
            continue
        url = href if href.startswith("http") else ("https://orgm.meb.gov.tr" + (href if href.startswith("/") else "/" + href))
        items.append({"source": "MEB ÖRGM", "title": inner, "url": url, "detected_at": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")})
    return items


def parse_meb_general(page_html: str):
    items = []
    for m in re.finditer(r'<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)</a>', page_html, re.I):
        href, inner = m.group(1).strip(), clean_text(m.group(2))
        if len(inner) < 18 or len(inner) > 220:
            continue
        low = inner.lower()
        if not any(k in low for k in KEYWORDS):
            continue
        if href.startswith("javascript:") or href.startswith("#"):
            continue
        url = href if href.startswith("http") else ("https://www.meb.gov.tr/" + href.lstrip("/"))
        items.append({"source": "MEB", "title": inner, "url": url, "detected_at": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")})
    return items


def main():
    existing = {"updated_at": "", "items": []}
    if os.path.exists(OUT_FILE):
        try:
            existing = json.load(open(OUT_FILE, encoding="utf-8"))
        except Exception:
            pass

    fresh = []
    sources = [
        ("https://orgm.meb.gov.tr/www/duyurular/kategori/2", parse_orgm),
        ("https://www.meb.gov.tr/meb_duyuruindex.php", parse_meb_general),
    ]
    for url, parser in sources:
        try:
            body = fetch_html(url)
            fresh.extend(parser(body))
        except Exception as exc:
            print(f"Uyarı: {url} alınamadı ({exc})")

    if not fresh:
        print("Yeni veri çekilemedi; mevcut meb-duyurular.json korundu.")
        return

    now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    previous_items = existing.get("items", [])
    previous_by_url = {it.get("url"): it for it in previous_items}
    # A resurfacing title is not a new publication. Keep a bounded record
    # beyond the eight displayed items to avoid advancing the detection date.
    known = list(dict.fromkeys(existing.get("seen_urls", []) + [u for u in previous_by_url if u]))
    last_new = now if any(it.get("url") not in known for it in fresh) else existing.get("last_new_item_detected_at")
    seen = set()
    merged = []
    for it in fresh + previous_items:
        u = it.get("url", "")
        if not u or u in seen:
            continue
        seen.add(u)
        if u in previous_by_url:
            prev = previous_by_url[u]
            it = {**it, **{k: prev[k] for k in ("date", "detected_at") if prev.get(k)}}
            if not prev.get("detected_at"):
                it.pop("detected_at", None)
        merged.append(it)
        if len(merged) >= 8:
            break

    payload = {
        "updated_at": now,
        "last_successful_scan_at": now,
        "last_new_item_detected_at": last_new,
        "seen_urls": list(dict.fromkeys(known + [it["url"] for it in fresh if it.get("url")]))[-300:],
        "items": merged,
    }
    with open(OUT_FILE, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    print(f"Güncellendi: {len(merged)} duyuru kaydedildi.")


if __name__ == "__main__":
    main()
