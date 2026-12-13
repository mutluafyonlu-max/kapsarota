(()=>{
'use strict';
const $=id=>document.getElementById(id), root=$('hub'), urls=new Set(["bep-ve-ozel-egitim.html", "rehberlik-ve-tedbir.html", "sinav-ve-kocluk.html", "rehberler.html", "site-haritasi.html", "otomatik-bep-olusturucu.html", "bep-hazirlama-rehberi-2026.html", "destek-egitim-odasi-cizelgesi.html", "ram-ogrenci-yonlendirme-sureci.html", "sok-toplanti-tutanagi-ornegi.html", "danismanlik-tedbiri-formlari.html", "tymm-yillik-ve-gunluk-plan.html", "karne-gorusu-ve-gelisim-raporu.html", "riba-analiz-ve-rpd-programi.html", "belirli-gun-ve-haftalar.html", "yeni-calismalarimiz.html", "bugun-ne-okusam.html", "zep-ozel-yetenekliler.html", "kaba-degerlendirme-ve-bop.html", "evde-ve-hastanede-egitim.html", "bep-hazirlama-programi.html", "bep-sinavi-hazirlama.html", "bep-toplanti-tutanaklari.html", "bep-donem-sonu-paketi.html", "bep-dosyasi-ornekleri.html", "rehber-bep.html", "rehber-ozel-egitim.html", "danismanlik-tedbiri-oturum-planlari.html", "rehber-danismanlik-tedbiri.html", "rehber-egitim-tedbiri.html", "egitim-tedbiri-karari-nedir.html", "zumre-ve-sok-tutanaklari.html", "turkce-matematik-zumre-tutanagi.html", "risk-haritasi-analizi.html", "risk-haritasi.html", "standart-dosya-kodlari-160.html", "veli-brosurleri-ve-sunumlar.html", "mahremiyet-veli-brosuru.html", "akran-zorbaligi-veli-brosuru.html", "sinav-kaygisi-veli-brosuru.html", "cok-dilli-veli-koprusu.html", "rehber-pdr-dokumanlari.html", "pdr-toplanti-ve-mevzuat.html", "sinif-rehberlik-dosyasi-evraklari.html", "uygulama-kutuphanesi.html", "deneme-analizi-araci.html", "deneme-analizi-nasil-yapilir.html", "ogrenci-kocluk-paneli.html", "profesyonel-egitim-koclugu.html", "calisma-programi-olustur.html", "lgs-haftalik-calisma-programi.html", "lgs-yks-calisma-programi-pdf.html", "yks-sayisal-calisma-programi.html", "yks-esit-agirlik-calisma-programi.html", "lgs-net-hesaplama.html", "tercih-sihirbazi.html", "lgs-tercih-robotu.html", "yks-tercih-sihirbazi.html", "rehber-egitim-koclugu.html", "ucretsiz-ogrenci-koclugu.html", "iller.html", "icerik-merkezi.html", "ucretsiz-egitim-materyalleri.html", "rehber-materyaller.html", "rehber-hakkimizda.html", "veri-guvenligi.html", "rehber-rotaai.html", "destek.html", "il/adana-universiteleri.html", "il/adiyaman-universiteleri.html", "il/afyonkarahisar-universiteleri.html", "il/agri-universiteleri.html", "il/aksaray-universiteleri.html", "il/amasya-universiteleri.html", "il/ankara-universiteleri.html", "il/antalya-universiteleri.html", "il/ardahan-universiteleri.html", "il/artvin-universiteleri.html", "il/aydin-universiteleri.html", "il/balikesir-universiteleri.html", "il/bartin-universiteleri.html", "il/batman-universiteleri.html", "il/bayburt-universiteleri.html", "il/bilecik-universiteleri.html", "il/bingol-universiteleri.html", "il/bitlis-universiteleri.html", "il/bolu-universiteleri.html", "il/burdur-universiteleri.html", "il/bursa-universiteleri.html", "il/canakkale-universiteleri.html", "il/cankiri-universiteleri.html", "il/corum-universiteleri.html", "il/denizli-universiteleri.html", "il/diyarbakir-universiteleri.html", "il/duzce-universiteleri.html", "il/edirne-universiteleri.html", "il/elazig-universiteleri.html", "il/erzincan-universiteleri.html", "il/erzurum-universiteleri.html", "il/eskisehir-universiteleri.html", "il/gaziantep-universiteleri.html", "il/giresun-universiteleri.html", "il/gumushane-universiteleri.html", "il/hakkari-universiteleri.html", "il/hatay-universiteleri.html", "il/igdir-universiteleri.html", "il/isparta-universiteleri.html", "il/istanbul-universiteleri.html", "il/izmir-universiteleri.html", "il/kahramanmaras-universiteleri.html", "il/karabuk-universiteleri.html", "il/karaman-universiteleri.html", "il/kars-universiteleri.html", "il/kastamonu-universiteleri.html", "il/kayseri-universiteleri.html", "il/kirikkale-universiteleri.html", "il/kirklareli-universiteleri.html", "il/kirsehir-universiteleri.html", "il/kilis-universiteleri.html", "il/kocaeli-universiteleri.html", "il/konya-universiteleri.html", "il/kutahya-universiteleri.html", "il/malatya-universiteleri.html", "il/manisa-universiteleri.html", "il/mardin-universiteleri.html", "il/mersin-universiteleri.html", "il/mugla-universiteleri.html", "il/mus-universiteleri.html", "il/nevsehir-universiteleri.html", "il/nigde-universiteleri.html", "il/ordu-universiteleri.html", "il/osmaniye-universiteleri.html", "il/rize-universiteleri.html", "il/sakarya-universiteleri.html", "il/samsun-universiteleri.html", "il/siirt-universiteleri.html", "il/sinop-universiteleri.html", "il/sivas-universiteleri.html", "il/sanliurfa-universiteleri.html", "il/sirnak-universiteleri.html", "il/tekirdag-universiteleri.html", "il/tokat-universiteleri.html", "il/trabzon-universiteleri.html", "il/tunceli-universiteleri.html", "il/usak-universiteleri.html", "il/van-universiteleri.html", "il/yalova-universiteleri.html", "il/yozgat-universiteleri.html", "il/zonguldak-universiteleri.html", "pdr-ogrenci-merkezi.html", "yazili-sinav-analizi.html", "sinif-rehberlik-etkinlikleri.html", "ogretmen-idari-evraklari.html", "eokul-mebbis-pratik-kilavuzu.html", "siddetle-mucadele-eylem-plani.html", "belgeler-ve-araclar.html", "egitim-sureclerinin-guvenligi-2026-15.html", "okul-risk-haritasi-degerlendirme.html", "bep-performans-degerlendirme.html", "rehberlik-ogrenci-takip-programi.html", "yazili-notuna-gore-ders-programi.html"]);
const norm=x=>x.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[-_/]/g,' ').trim();
const names=new Map(),keywords=new Map();
function index(u,t){if(!urls.has(u))return;keywords.set(u,(keywords.get(u)||'')+' '+norm(t));if(t.length>3&&t.length<65&&!names.has(u))names.set(u,t)}
const labels={'otomatik-bep-olusturucu':'BEP / ZEP hazırla','bep-dosyasi-ornekleri':'BEP dosyası örnekleri','pdr-ogrenci-merkezi':'PDR Öğrenci Merkezi','profesyonel-egitim-koclugu':'Eğitim Koçluğu Pro','risk-haritasi':'Risk haritası','veli-brosurleri-ve-sunumlar':'Veli broşürleri ve sunumlar','zumre-ve-sok-tutanaklari':'Zümre ve ŞÖK tutanakları','danismanlik-tedbiri-formlari':'Danışmanlık tedbiri formları'};
for(const [k,v] of Object.entries(labels)) index(k+'.html',v);
for(const a of document.links)if(a.origin===location.origin)index(a.pathname.slice(1),a.textContent.trim().replace(/→/g,''));
const name=u=>u.startsWith('il/')&&names.has(u)&&!norm(names.get(u)).includes('universite')?names.get(u)+' üniversiteleri':names.get(u)||u.replace(/^il\//,'').replace('.html','').replaceAll('-',' ').replace('universiteleri','üniversiteleri');
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('krHome2.'+k))??d}catch{return d}};
function save(k,v){try{localStorage.setItem('krHome2.'+k,JSON.stringify(v))}catch{$('localNote').textContent='Tarayıcı kaydetmeye izin vermedi.'}}
const list=k=>{let v=read(k,[]);return Array.isArray(v)?v.filter(u=>urls.has(u)):[]};
let stars=list('stars');
function anchor(u){const a=document.createElement('a');a.href=u;a.textContent=name(u);return a}
function links(el,arr){arr.forEach((u,i)=>el.append(i?' · ':' ',anchor(u)))}
function draw(){
 $('favorites').textContent=stars.length?'':'Yıldızı seçerek bir araç ekleyin.';links($('favorites'),stars);
 const recent=list('recent');$('recent').textContent=recent.length?'Son açtıklarım ':'';links($('recent'),recent);$('clearRec').hidden=!recent.length;
 for(const b of root.querySelectorAll('[data-star]')){let u=b.dataset.star,on=stars.includes(u);b.textContent=on?'★':'☆';b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',name(u)+(on?' favorilerden çıkar':' favorilere ekle'))}
}
root.addEventListener('click',e=>{const u=e.target.closest('[data-star]')?.dataset.star;if(!urls.has(u))return;stars=stars.includes(u)?stars.filter(x=>x!==u):[u,...stars];save('stars',stars);draw()});
document.addEventListener('click',e=>{const a=e.target.closest('a');if(a?.origin!==location.origin)return;const u=a.pathname.slice(1);if(urls.has(u))save('recent',[u,...list('recent').filter(x=>x!==u)].slice(0,5))},true);
$('clearRec').onclick=()=>{save('recent',[]);draw()};window.addEventListener('pageshow',()=>{stars=list('stars');draw()});
fetch("sitemap.xml").then(r=>r.ok?r.text():Promise.reject()).then(xml=>{const doc=new DOMParser().parseFromString(xml,"application/xml");for(const l of doc.querySelectorAll("loc")){const u=new URL(l.textContent);if(u.origin===location.origin&&u.pathname.endsWith(".html"))urls.add(u.pathname.slice(1))}}).catch(()=>{});
function search(all=false){
 const q=norm($('findTool').value),words=q.split(/\s+/);$('matches').hidden=!q&&!all;
 const choices=[...urls].map(u=>{const n=norm(name(u)),k=norm(u)+' '+n+' '+(keywords.get(u)||'');return [u,words.every(w=>k.includes(w))?(n===q?4:n.startsWith(q)?3:n.includes(q)?2:1):0]}).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
 $('total').textContent=choices.length?choices.length+' sonuç':'Sonuç bulunamadı. Daha kısa bir ifade deneyin.';$('results').replaceChildren();
 for(const [u] of choices){const d=document.createElement('div'),b=document.createElement('button');d.className='hit';b.dataset.star=u;d.append(anchor(u),b);$('results').append(d)}draw()
}
$('finder').onsubmit=e=>{e.preventDefault();search(true)};$('findTool').oninput=()=>search();$('findTool').onkeydown=e=>{if(e.key==='Escape')$('matches').hidden=true};
const pick=$('rolePick'),grid=root.querySelector('.tiles'),shortcuts=root.querySelector('.shelf');
const normal=grid.innerHTML,quick=shortcuts.innerHTML,heading=root.querySelector('h1');
const profiles={
'0':['Öğretmen çalışma alanı','Öğrencinizin performansını değerlendirin, hedeflerini belirleyin ve dönem sonu gelişimini raporlayın.',[0,4,5],['BEP örnekleri','bep-dosyasi-ornekleri','Sınıf rehberliği','sinif-rehberlik-dosyasi-evraklari','Karne görüşü','karne-gorusu-ve-gelisim-raporu']],
'1':['Rehberlik ve PDR','Sınıf risk haritasından başlayabilir, öğrenci görüşmelerini ve tedbir çalışmalarını takip edebilirsiniz.',[1,3,4],['RİBA analizi','riba-analiz-ve-rpd-programi','RPD toplantıları','pdr-toplanti-ve-mevzuat','Sınıf etkinlikleri','sinif-rehberlik-etkinlikleri']],
'2':['Eğitim koçu çalışma alanı','Yazılı notlarını ve deneme sonuçlarını değerlendirin. Haftalık ders planını öğrencinizle birlikte düzenleyin.',[2,1,4],['Öğrenci paneli','ogrenci-kocluk-paneli','Yazılı analizi','yazili-sinav-analizi','Koçluk rehberi','rehber-egitim-koclugu']],
'5':['Okul yönetimi','Kurul toplantılarını planlayın, okul risklerini değerlendirin ve yerel faaliyet özetini inceleyin.',[5,1,3],['Yönetici paneli','yonetici-paneli','Okul risk değerlendirmesi','okul-risk-haritasi-degerlendirme','2026/15 eylem planı','egitim-sureclerinin-guvenligi-2026-15']],
'4':['Veli rehberi','Çocuğunuzun okul yaşamını desteklemek için rehberleri, evde çalışma önerilerini ve tercih araçlarını inceleyin.',[4,0,2],['Akran zorbalığı','akran-zorbaligi-veli-brosuru','Mahremiyet','mahremiyet-veli-brosuru','RAM süreci','ram-ogrenci-yonlendirme-sureci']],
'student':['Öğrenci çalışma alanı','Haftanı planla, deneme sonuçlarını takip et ve hedeflerine uygun okulları keşfet.',[2,1,4],['Öğrenci panelim','ogrenci-kocluk-paneli','LGS net hesaplama','lgs-net-hesaplama','Sınav kaygısı','sinav-kaygisi-veli-brosuru']]
};
const personal={
 student:[['Haftalık planım','Plan oluştur','calisma-programi-olustur','LGS programı','lgs-haftalik-calisma-programi'],['Deneme sonuçlarım','Deneme analizi','deneme-analizi-araci','Analiz rehberi','deneme-analizi-nasil-yapilir'],['Tercihlerim','LGS tercihi','lgs-tercih-robotu','YKS tercihi','yks-tercih-sihirbazi']],
 '4': [null,['Özel eğitim desteği','BEP rehberi','rehber-bep','Özel eğitim rehberi','rehber-ozel-egitim'],['Sınava hazırlık','Çalışma planı','calisma-programi-olustur','Tercih rehberi','tercih-sihirbazi']]
};
const tip=document.createElement('p');tip.id='roleTip';tip.setAttribute('role','status');heading.after(tip);
function arrange(){
 const id=pick.value,profile=profiles[id];
 grid.innerHTML=normal;shortcuts.innerHTML=quick;
 heading.textContent=profile?.[0]||'Bugün ne yapmak istiyorsunuz?';
 tip.hidden=!profile;tip.textContent=profile?.[1]||'';
 $('lookup').closest('details').hidden=['student','4'].includes(id);
 $('stats').closest('details').hidden=!!id&&id!=='5';
 if(profile){
  const cards=[...grid.children];grid.replaceChildren();
  profile[2].forEach((n,i)=>{
   const card=cards[n],data=personal[id]?.[i];
   if(data){
    card.querySelector('h2').textContent=data[0];
    card.querySelectorAll('a').forEach((a,j)=>{a.textContent=data[1+j*2];a.href=data[2+j*2]+'.html';index(a.getAttribute('href'),a.textContent)});
    card.querySelector('button').dataset.star=data[2]+'.html'
   }
   grid.append(card)
  });
  shortcuts.replaceChildren(Object.assign(document.createElement('b'),{textContent:'Size özel bağlantılar'}));
  for(let j=0;j<6;j+=2){const a=document.createElement('a');a.href=profile[3][j+1]+'.html';a.textContent=profile[3][j];shortcuts.append(j?' · ':' ',a)}
 }
 draw()
}
pick.value=read('role','');if(pick.selectedIndex<0)pick.value='';
pick.addEventListener('change',()=>{save('role',pick.value);$('findTool').value='';$('matches').hidden=true;arrange()});arrange();
async function records(){
 const get=k=>{const a=JSON.parse(localStorage.getItem(k)||'[]');if(!Array.isArray(a))throw Error();return a};
 return [(await window.KapsaPdrStore.load()).students,get('kapsarota_bep_roster_v1'),get('kr_academic_coaching_v1')]
}
$('lookup').onsubmit=async e=>{
 e.preventDefault();const out=$('studentResult'),code=e.target.querySelector('input').value.trim().toUpperCase();
 if(!/^(?=.*[A-Z])(?=.*\d)[A-Z0-9_-]{2,28}$/.test(code)||/\d{11}/.test(code)){out.textContent='Harf ve rakam içeren bir takma kod kullanın.';return}
 try{const data=await records();out.replaceChildren();['pdr-ogrenci-merkezi.html','otomatik-bep-olusturucu.html','profesyonel-egitim-koclugu.html'].forEach((u,i)=>{
 let count=data[i].filter(x=>String(i===0?x.name:x.code).trim().toUpperCase()===code).length;
 out.append(anchor(u),' · '+count+' eşleşme',document.createElement('br'))
 })}catch{out.textContent='Yerel kayıtlar okunamadı.'}
};
$('stats').onclick=async()=>{try{const [p,b,k]=await records();$('numbers').textContent='PDR dosyası '+p.length+' · Görüşme '+p.reduce((n,x)=>n+(x.meetings?.length||0),0)+' · Çalışma planı '+p.filter(x=>x.studyPlan).length+' · BEP kaydı '+b.length+' · Koçluk kaydı '+k.length}catch{$('numbers').textContent='Yerel kayıtlar okunamadı.'}};
window.addEventListener('pagehide',()=>{$('lookup').reset();$('studentResult').replaceChildren();$('numbers').textContent='';$('findTool').value='';$('matches').hidden=true});
function check(){const stamp=$('krMebUpd').textContent.match(/\d{4}-\d{2}-\d{2}/)?.[0];$('fresh').textContent=stamp?'Son kaynak kontrolü '+stamp.split('-').reverse().join('.')+(Date.now()-Date.parse(stamp)>7*86400000?' · Bir haftadan eski. Güncel duyuruları resmî kaynaktan kontrol edin.':''):'Son kontrol tarihi doğrulanamadı.'}
new MutationObserver(check).observe($('krMebUpd'),{childList:true,subtree:true});check();
function reveal(){let el;try{el=document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch{return};if(el?.closest('details')){for(let p=el.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;el.scrollIntoView()}}
window.addEventListener('hashchange',reveal);if(location.hash)reveal()
})();