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
