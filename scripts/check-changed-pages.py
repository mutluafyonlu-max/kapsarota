"""Validate inline scripts and safety data before publishing."""
from html.parser import HTMLParser
from pathlib import Path
import json
import subprocess

ROOT = Path(__file__).resolve().parent.parent

class Scripts(HTMLParser):
    def __init__(self):
        super().__init__()
        self.active = False
        self.scripts = []
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag == 'script':
            attrs = dict(attrs)
            self.active = not attrs.get('src') and attrs.get('type', '') in ('', 'text/javascript', 'module')
            self.parts = []

    def handle_data(self, data):
        if self.active:
            self.parts.append(data)

    def handle_endtag(self, tag):
        if tag == 'script' and self.active:
            self.scripts.append(''.join(self.parts))
            self.active = False

for name in ('otomatik-bep-olusturucu.html', 'yeni-calismalarimiz.html'):
    parser = Scripts()
    parser.feed((ROOT / name).read_text(encoding='utf-8'))
    for script in parser.scripts:
        subprocess.run(['node', '--check'], input=script, text=True, check=True)
for name in ('bep-olusturucu-core.js', 'kr-tymm-codes.js', 'kr-bep-pro-ekler.js', 'kr-bep-kalite-ve-karne.js', 'sw.js'):
    subprocess.run(['node', '--check', str(ROOT / name)], check=True)
json.loads((ROOT / 'vaka-bankasi-data.json').read_text(encoding='utf-8'))
subprocess.run(['node', str(ROOT / 'scripts/test-safety.cjs')], check=True)
print('Sayfa ve veri kontrolleri geçti.')
