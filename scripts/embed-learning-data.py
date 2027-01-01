"""Include data in the published HTML, so BEP and KDF work without extra requests."""
from pathlib import Path
import html,json,sys
root=Path(sys.argv[1])
bank={}
for name in ['ilkokul','ortaokul','lise','mtal','okuloncesi','ozelegitim','profiller']:
    data=json.loads((root/f'bep-data-{name}.json').read_text(encoding='utf8'))
    assert isinstance(data,dict) and data,name
    bank[name]=data
chunks=[]
for name,data in bank.items():
    raw=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
    chunks.append(f'<script type="application/json" id="kr-pool-{name}">{raw}</script>')
for page in ['otomatik-bep-olusturucu.html','kaba-degerlendirme-ve-bop.html']:
    dest=root/page
    content=dest.read_text(encoding='utf8')
    marker='<!-- KR_STATIC_BANK -->'
    assert content.count(marker)==1
    dest.write_text(content.replace(marker,'\n'.join(chunks)),encoding='utf8')

# Place the same shortcuts on catalog pages in the published bundle.
import re
shelf=root/'kr-shelf.js'
if shelf.exists():
    source=shelf.read_text(encoding='utf8')
    pages=json.loads(re.search(r'const pages=new Set\((\[.*?\])\);',source).group(1))
    labels={}
    for name in pages:
        dest=root/name
        if not dest.is_file():
            continue
        content=dest.read_text(encoding='utf8')
        title=re.search(r'<title[^>]*>(.*?)</title>',content,re.I|re.S)
        if title:
            clean=html.unescape(title[1]).replace('KapsaRota','').strip(' |–-·:')
            labels[name]=' '.join(clean.split())[:85]
        if 'kr-shelf.js?' not in content:
            content=re.sub(r'</head>', '<script defer src="kr-shelf.js?v=2"></script></head>',content,count=1,flags=re.I)
            dest.write_text(content,encoding='utf8')
    shelf.write_text(source.replace('/*KR_LABELS*/{}',json.dumps(labels,ensure_ascii=False)),encoding='utf8')

    for page in root.glob('*.html'):
        old=page.read_text(encoding='utf8')
        new=re.sub(r'kr-auto-sync\.js(?:\?v=\d+)?(?=["\x27])','kr-auto-sync.js?v=4',old).replace('kr-shelf.js?v=1','kr-shelf.js?v=2')
        if new!=old:
            page.write_text(new,encoding='utf8')
