/* Explicit, local-only roster transfer. Never copy PDR records or risk attributes into coaching. */
window.KRAcademicRoster=(()=>{
'use strict';
const norm=v=>String(v??'').trim().toLocaleLowerCase('tr-TR').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ');
const cls=v=>{const m=String(v??'').trim().toUpperCase().match(/^(1[0-2]|[1-9])(?:\s*[\/.\- ]?\s*([A-ZÇĞİÖŞÜ]))?$/);return m?m[1]+(m[2]?'/'+m[2]:''):'Genel';};
const validCode=v=>/^(?=.*[A-Z])[A-Z0-9][A-Z0-9_-]{1,27}$/.test(v)&&!/\d{11}|^ORNEK-/.test(v);
const explicit=v=>{const c=String(v??'').trim().toUpperCase();return validCode(c)&&/\d/.test(c)?c:'';};
const hash=v=>{let h=2166136261;for(const c of v){h=Math.imul(h^c.charCodeAt(0),16777619);}return (h>>>0).toString(36).toUpperCase().padStart(7,'0');};
function codeFor(name,group){
 const coded=explicit(name);if(coded)return coded;
 let salt=localStorage.getItem('kr_academic_roster_salt_v1');
 if(!salt){salt=crypto.randomUUID?.()||Math.random().toString(36).slice(2);localStorage.setItem('kr_academic_roster_salt_v1',salt);}
 const k=norm(name)+'|'+norm(group);
 return 'OGR-'+group.replace('/','').toUpperCase().replace(/[^A-Z0-9]/g,'')+'-'+hash(salt+k)+hash(k+salt);
}
function item(raw,source,academic=false){
 const group=cls(raw.className??raw.sinif), name=String(raw.name??raw.adSoyad??raw.code??'').trim();
 if(!name||name.length>120||/\d{11}/.test(name)||/^ORNEK-/i.test(name)||/^isimsiz ogrenci$/.test(norm(name)))return null;
 const code=codeFor(name,group);
 if(!validCode(code))return null;
 const rows=academic?window.KR_CALISMA_UYARILARI.normalize(raw.academicScores).filter(r=>allowedSubject(r.subject)):[];
 return {code,className:group,name:explicit(name)?'':name,schoolNo:/^\d{1,8}$/.test(String(raw.schoolNo??''))?String(raw.schoolNo):'',rows,source};
}
const subjectNames=['Türkçe','Matematik','Fen Bilimleri','İnkılap Tarihi','Din Kültürü','Din Kültürü ve Ahlak Bilgisi','İngilizce','Sosyal Bilimler','Sosyal Bilgiler','AYT Matematik','Fizik','Kimya','Biyoloji','Edebiyat','Türk Dili ve Edebiyatı','Tarih','Tarih 1','Tarih 2','Coğrafya','Coğrafya 1','Coğrafya 2','Felsefe','Vatandaşlık','Güncel Bilgiler','Hayat Bilgisi','Almanca','Geometri','Bilişim Teknolojileri','Müzik','Görsel Sanatlar','Beden Eğitimi'];
const allowedSubject=v=>subjectNames.find(x=>norm(x)===norm(v));
function combine(items){
 const out=new Map();
 for(const x of items.filter(Boolean)){const old=out.get(x.code);if(!old)out.set(x.code,x);
 else if((old.name&&x.name&&norm(old.name)!==norm(x.name))||(old.schoolNo&&x.schoolNo&&old.schoolNo!==x.schoolNo)||(old.className!=='Genel'&&x.className!=='Genel'&&old.className!==x.className))throw Error('Aynı kod farklı öğrencilerle veya sınıflarla eşleşti; listeyi düzeltin.');
 else out.set(x.code,{...old,className:old.className==='Genel'?x.className:old.className,schoolNo:old.schoolNo||x.schoolNo,rows:old.rows.length?old.rows:x.rows});}
 return [...out.values()].sort((a,b)=>a.className.localeCompare(b.className,'tr',{numeric:true})||a.code.localeCompare(b.code));
}
async function localSource(source){
 const pdr=await window.KapsaPdrStore.load();
 let saved={};try{saved=JSON.parse(localStorage.getItem('kr_risk_haritasi_saved_v1')||'{}');}catch(_){}
 const p=(pdr.students||[]).filter(s=>!/^d\d+$|^demo/i.test(String(s.id||'')));
 const risk=(Array.isArray(saved.students)?saved.students:[]).filter(s=>!/^d\d+$|^demo/i.test(String(s.id||'')));
 const pitems=p.map(s=>item(s,'pdr',true)).filter(Boolean);
 if(source==='pdr')return combine(pitems);
 const selected=risk.map(s=>item(s,'risk')).filter(Boolean);
 for(const s of p){if(s.riskFactors?.length||s.riskLevel&&s.riskLevel!=='clean'){const x=item(s,'risk',true);if(x)selected.push(x);}}
 const byCode=new Map(combine(pitems).map(x=>[x.code,x]));
 return combine(selected.map(x=>{const p=byCode.get(x.code);if(p&&((p.schoolNo&&x.schoolNo&&p.schoolNo!==x.schoolNo)||(p.name&&x.name&&norm(p.name)!==norm(x.name))))throw Error('Öğrenci eşleştirmesi belirsiz.');return {...x,rows:p?.rows||x.rows};}));
}
function tableRows(rows,group){
 const h=(rows[0]||[]).map(norm), find=(...names)=>h.findIndex(x=>names.includes(x));
 const ci=find('ogrenci kodu','kod','student code'), ni=find('ad soyad','adi soyadi','ad ve soyad','ogrenci','isim'), gi=find('sinif/sube','sinif / sube','sinif'), si=find('sube'), no=find('okul no','ogrenci no','okul numarasi');
 if(ci<0&&ni<0)return null;
 return rows.slice(1).map(r=>{const given=String(r[ci]??'').trim();if(given&&!validCode(given.toUpperCase()))throw Error('Geçersiz öğrenci kodu; kod sütununu kontrol edin.');return item({name:given||r[ni],className:gi<0?(si<0?group:r[si]):(si>=0&&/^\d+$/.test(String(r[gi]))?r[gi]+'/'+r[si]:r[gi]),schoolNo:r[no]},'file');}).filter(Boolean);
}
function pasted(text,group){
 const lines=String(text).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 const rows=lines.map(x=>x.split(/[;\t]/).map(y=>y.trim()));
 const tab=tableRows(rows,group);if(tab)return combine(tab);
 const simple=[],other=[];
 for(const l of lines){const cells=l.split(/[;\t]/).map(x=>x.trim());if(explicit(cells[0])&&cells.length<=2)simple.push(item({name:cells[0],className:cells[1]||group},'file'));else other.push(l);}
 const parsed=window.KRListImporter.parseTextToStudents(other.join('\n'),group).map(s=>item(s,'file'));
 return combine([...simple,...parsed]);
}
async function readFile(file,group,status){
 if(!file||file.size>15000000)throw Error('15 MB altında bir dosya seçin.');
 if(/\.(xlsx|xls|csv)$/i.test(file.name)){
  const rows=await window.KRListImporter.readAcademicRows(file,status);
  const recognized=tableRows(rows,group);
  if(recognized)return combine(recognized);
  if(/\.csv$/i.test(file.name))return pasted(rows.map(x=>x.join(';')).join('\n'),group);
  throw Error('Excel başlıkları: Öğrenci Kodu veya Ad Soyad; isteğe bağlı Sınıf/Şube.');
 }
 return combine((await window.KRListImporter.readAcademicList(file,group,status)).map(s=>item(s,'file')));
}
function gradeRows(rows){
 const h=(rows[0]||[]).map(norm), c=h.findIndex(x=>['ogrenci kodu','kod'].includes(x)), d=h.findIndex(x=>['ders','ders adi'].includes(x)), g=h.findIndex(x=>['yazili','yazili notu','not'].includes(x));
 if(c<0||d<0||g<0)throw Error('Başlıklar Öğrenci Kodu, Ders, Yazılı Notu olmalıdır.');
 const valid=[],bad=[];
 rows.slice(1).forEach((r,i)=>{
  if(!r.some(x=>String(x??'').trim()))return;
  const code=String(r[c]??'').trim().toUpperCase(),subject=allowedSubject(r[d]),v=String(r[g]??'').trim(),grade=Number(v.replace(',','.'));
  if(!validCode(code)||!subject||!v||!Number.isFinite(grade)||grade<0||grade>100){bad.push(i+2);return;}
  valid.push({code,subject,grade});
 });
 if(bad.length)throw Error('Geçersiz satırlar: '+bad.slice(0,15).join(', ')+'. Kod, ders ve 0–100 notu kontrol edin.');
 const seen=new Set();for(const r of valid){const k=r.code+'|'+norm(r.subject);if(seen.has(k))throw Error('Aynı öğrenci ve ders birden fazla satırda var.');seen.add(k);}
 return valid;
}
function mount(host,api){
 const panel=document.createElement('details');panel.id='kcw-import-panel';
 panel.innerHTML='<summary>Öğrenci seç / toplu aktar / yazılı notu yükle</summary><p>Yalnızca seçtiğiniz akademik alanlar bu cihazdaki koçluk dosyasına kaydedilir. Risk puanı, görüşme notu ve kişisel durum aktarılmaz.</p><div class="kcw-actions"><button type="button" data-source="risk">Risk haritası öğrencileri</button><button type="button" data-source="pdr">Rehberlik öğrenci listesi</button><button type="button" data-clear>Seçimi temizle</button></div><label>Varsayılan sınıf/şube<input data-cls placeholder="8/A" maxlength="8"></label><label>PDF, Word (.docx), Excel, CSV veya fotoğraf<input data-file type="file" accept=".pdf,.docx,.xlsx,.xls,.csv,image/jpeg,image/png,image/webp"></label><label>Toplu yapıştır (her satır bir öğrenci; kod;şube veya sınıf listesi)<textarea data-paste></textarea></label><button type="button" data-read>Yapıştırılan listeyi oku</button><p role="status" data-status></p><div data-preview hidden><label>Sınıf/şube<select data-filter></select></label><label>Öğrenci ara<input data-search type="search"></label><div class="kcw-actions"><button type="button" data-all>Görünenleri seç</button><button type="button" data-none>Seçimi kaldır</button></div><div data-list style="max-height:320px;overflow:auto"></div><button type="button" data-import>Seçilenleri koçluğa aktar</button></div><hr><h3>Toplu yazılı notu</h3><p>Kayıtlı öğrenci kodu, ders ve 0–100 yazılı notu. Aktif sınav grubuna işlenir; mevcut deneme sonuçları korunur.</p><button type="button" data-template>Excel not şablonu</button><label>Excel / CSV not dosyası<input type="file" data-grades accept=".xlsx,.xls,.csv"></label><div data-grade-preview></div><button type="button" data-grade-save disabled>Yazılı notlarını kaydet</button>';
 host.append(panel);
 const q=s=>panel.querySelector(s),status=s=>q('[data-status]').textContent=s;
 let items=[],chosen=new Set(),grades=[],seq=0;
 const view=()=>{const filter=q('[data-filter]').value,search=norm(q('[data-search]').value);return items.filter(x=>(!filter||x.className===filter)&&(!search||norm(x.code+' '+x.name).includes(search)));};
 function draw(){
  const list=q('[data-list]');list.replaceChildren();
  for(const x of view()){
   const label=document.createElement('label');label.style.display='flex';label.style.alignItems='center';
   const box=document.createElement('input');box.type='checkbox';box.style.width='auto';box.checked=chosen.has(x.code);box.onchange=()=>{box.checked?chosen.add(x.code):chosen.delete(x.code);q('[data-import]').textContent='Seçilenleri koçluğa aktar ('+chosen.size+')';q('[data-import]').disabled=!chosen.size;};
   label.append(box,document.createTextNode(x.className+' · '+x.code+(x.name?' · '+x.name:'')+(x.rows.length?' · '+x.rows.length+' akademik sonuç':'')+(api.exists(x.code)?' · Kayıtlı':'')));list.append(label);
  }
  q('[data-import]').textContent='Seçilenleri koçluğa aktar ('+chosen.size+')';q('[data-import]').disabled=!chosen.size;
 }
 function clear(){seq++;items=[];chosen.clear();q('[data-preview]').hidden=true;q('[data-list]').replaceChildren();q('[data-search]').value='';q('[data-paste]').value='';q('[data-file]').value='';}
 function preview(rows){items=rows.slice(0,2000);chosen.clear();q('[data-filter]').replaceChildren(new Option('Tüm sınıflar',''),...Array.from(new Set(items.map(x=>x.className))).map(x=>new Option(x,x)));q('[data-preview]').hidden=false;draw();status(items.length+' öğrenci bulundu. Doğru kayıtları seçin; aynı kod tekrar açılmaz.'+(rows.length>2000?' İlk 2000 kayıt gösterildi.':''));}
 panel.querySelectorAll('[data-source]').forEach(b=>b.onclick=async()=>{clear();if(!confirm('Bu cihazdaki rehberlik listesine erişim yetkiniz var mı? İsimler yalnızca seçim önizlemesinde kullanılır.'))return;const run=seq;try{const rows=await localSource(b.dataset.source);if(run===seq)preview(rows);}catch(_){if(run===seq)status('Yerel öğrenci listesi okunamadı veya aynı kod birden fazla öğrenciyle eşleşiyor.');}});
 q('[data-clear]').onclick=()=>{clear();status('Seçim temizlendi.');};
 q('[data-filter]').onchange=draw;q('[data-search]').oninput=draw;
 q('[data-all]').onclick=()=>{view().forEach(x=>chosen.add(x.code));draw();};
 q('[data-none]').onclick=()=>{chosen.clear();draw();};
 q('[data-read]').onclick=()=>{const text=q('[data-paste]').value;clear();try{preview(pasted(text,cls(q('[data-cls]').value)));}catch(e){status(e.message);}};
 q('[data-file]').onchange=async e=>{const file=e.target.files[0];clear();const run=seq;try{const rows=await readFile(file,cls(q('[data-cls]').value),s=>{if(run===seq)status(s);});if(run===seq)preview(rows);}catch(e){if(run===seq)status(e.message);}};
 q('[data-import]').onclick=()=>{const selected=items.filter(x=>chosen.has(x.code));if(!selected.length)return;
 if(!confirm(selected.length+' öğrenci için yalnızca kod, sınıf ve uygun akademik sonuçlar kaydedilsin mi?'))return;
 const result=api.import(selected.map(({code,className,rows})=>({code,className,rows})));if(result!==false){clear();status(result+' yeni öğrenci eklendi; mevcut dosyalar korundu.');}};
 q('[data-template]').onclick=()=>window.KR_XLSX.downloadWorkbook('Yazili-Notlari.xlsx',[{name:'Yazılı',rows:[['Öğrenci Kodu','Ders','Yazılı Notu'],['OGR-8A-01','Matematik',65]]}]);
 let gradeSeq=0;
 q('[data-grades]').onchange=async e=>{const run=++gradeSeq;grades=[];q('[data-grade-save]').disabled=true;q('[data-grade-preview]').textContent='';try{
  const file=e.target.files[0];if(!file||file.size>15000000)throw Error('15 MB altında dosya seçin.');
  const parsed=gradeRows(await window.KRListImporter.readAcademicRows(file,s=>{if(run===gradeSeq)status(s);}));
  if(run!==gradeSeq)return;
  const unknown=parsed.filter(r=>!api.exists(r.code));if(unknown.length)throw Error('Önce öğrenci listesine ekleyin: '+[...new Set(unknown.map(r=>r.code))].slice(0,10).join(', '));
  grades=parsed;q('[data-grade-preview]').textContent=grades.length+' geçerli not · '+grades.slice(0,8).map(r=>r.code+' / '+r.subject+' / '+r.grade).join(' · ');q('[data-grade-save]').disabled=!grades.length;status('Not önizlemesini kontrol edin.');
 }catch(e){if(run===gradeSeq)status(e.message);}};
 q('[data-grade-save]').onclick=()=>{if(!grades.length||!confirm('Seçili yazılı notları kaydedilsin mi?'))return;if(api.grades(grades)!==false){status(grades.length+' yazılı notu kaydedildi. Program sekmesinde yeni ağırlıkları inceleyebilirsiniz.');grades=[];q('[data-grade-preview]').textContent='';q('[data-grades]').value='';q('[data-grade-save]').disabled=true;}};
 panel.addEventListener('toggle',()=>{if(!panel.open){clear();gradeSeq++;grades=[];q('[data-grades]').value='';q('[data-grade-preview]').textContent='';q('[data-grade-save]').disabled=true;}});
}
return {mount,localSource,pasted,gradeRows};
})();
