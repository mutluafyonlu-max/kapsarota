(()=>{
'use strict';
if(window!==top||document.getElementById('krShelf'))return;
const pages=new Set(["bep-ve-ozel-egitim.html","rehberlik-ve-tedbir.html","sinav-ve-kocluk.html","rehberler.html","site-haritasi.html","otomatik-bep-olusturucu.html","bep-hazirlama-rehberi-2026.html","destek-egitim-odasi-cizelgesi.html","ram-ogrenci-yonlendirme-sureci.html","sok-toplanti-tutanagi-ornegi.html","danismanlik-tedbiri-formlari.html","tymm-yillik-ve-gunluk-plan.html","karne-gorusu-ve-gelisim-raporu.html","riba-analiz-ve-rpd-programi.html","belirli-gun-ve-haftalar.html","yeni-calismalarimiz.html","bugun-ne-okusam.html","zep-ozel-yetenekliler.html","kaba-degerlendirme-ve-bop.html","evde-ve-hastanede-egitim.html","bep-hazirlama-programi.html","bep-sinavi-hazirlama.html","bep-toplanti-tutanaklari.html","bep-donem-sonu-paketi.html","bep-dosyasi-ornekleri.html","rehber-bep.html","rehber-ozel-egitim.html","danismanlik-tedbiri-oturum-planlari.html","rehber-danismanlik-tedbiri.html","rehber-egitim-tedbiri.html","egitim-tedbiri-karari-nedir.html","zumre-ve-sok-tutanaklari.html","turkce-matematik-zumre-tutanagi.html","risk-haritasi-analizi.html","risk-haritasi.html","standart-dosya-kodlari-160.html","veli-brosurleri-ve-sunumlar.html","mahremiyet-veli-brosuru.html","akran-zorbaligi-veli-brosuru.html","sinav-kaygisi-veli-brosuru.html","cok-dilli-veli-koprusu.html","rehber-pdr-dokumanlari.html","pdr-toplanti-ve-mevzuat.html","sinif-rehberlik-dosyasi-evraklari.html","uygulama-kutuphanesi.html","deneme-analizi-araci.html","deneme-analizi-nasil-yapilir.html","ogrenci-kocluk-paneli.html","profesyonel-egitim-koclugu.html","calisma-programi-olustur.html","lgs-haftalik-calisma-programi.html","lgs-yks-calisma-programi-pdf.html","yks-sayisal-calisma-programi.html","yks-esit-agirlik-calisma-programi.html","lgs-net-hesaplama.html","tercih-sihirbazi.html","lgs-tercih-robotu.html","yks-tercih-sihirbazi.html","rehber-egitim-koclugu.html","ucretsiz-ogrenci-koclugu.html","iller.html","icerik-merkezi.html","ucretsiz-egitim-materyalleri.html","rehber-materyaller.html","rehber-hakkimizda.html","veri-guvenligi.html","rehber-rotaai.html","destek.html","pdr-ogrenci-merkezi.html","yazili-sinav-analizi.html","sinif-rehberlik-etkinlikleri.html","ogretmen-idari-evraklari.html","eokul-mebbis-pratik-kilavuzu.html","siddetle-mucadele-eylem-plani.html","belgeler-ve-araclar.html","egitim-sureclerinin-guvenligi-2026-15.html","okul-risk-haritasi-degerlendirme.html","bep-performans-degerlendirme.html","rehberlik-ogrenci-takip-programi.html","yazili-notuna-gore-ders-programi.html","ortak-bep-masasi.html","bilsem-atolyesi.html","lgs-zirve-akademisi.html","bilsem-turkiye-geneli.html","egitim-koclari.html","bep-pro.html","rehberlik-servisi-2.html","yks-obp.html","rehberlik-ve-egitim-atolyeleri.html","bep-materyal.html","donem-sonu-asistani.html","ogrenci-davranis-sozlesmesi.html","yks-2027-konu-ve-kazanimlar.html","turkiye-lise-tercih-robotu-2026.html","veli-akademileri.html","ortak-yazili-sinav-tarihleri-2027.html","veli-akademi-anket.html","engelli-sinav-uygulamalari-2026.html","lgs-kaygi-stres-test-teknikleri-sunumu.html","kapsarota-akademi.html","ozel-egitim-etkinlikleri.html","ozel-egitim-kavram-ogretimi.html","ozel-egitim-farkli-olani-bul.html","ozel-egitim-golge-esleme.html","ozel-egitim-oruntu-tamamlama.html","ozel-egitim-hedef-nesneyi-bul.html","ozel-egitim-nesneli-toplama-cikarma.html","ozel-egitim-rakam-yazma-sayma.html","ozel-egitim-yonerge-takip.html","ozel-egitim-harf-ayirt-etme.html","ozel-egitim-duygu-tanima.html","ozel-egitim-cizgi-takip-ince-motor.html","ozel-egitim-gorsel-bellek-eksik-olani-bul.html","akademik-gelisim-ve-kaygi-merkezi.html","sanal-meslek-kesif-ve-egitim-teknolojileri.html","rehberlik-faaliyet-raporu.html","somestr-ve-ara-tatil-programi.html","donem-sonu-ders-degerlendirme-raporlari.html","donem-sonu-kulup-raporu.html","lise-performans-puani-olcegi.html","bursluluk-4-sinif-deneme.html","bursluluk-turkiye-geneli.html","tercih-danismanligi-merkezi.html","bilsem-yeni-nesil-atolye.html","ogretmen-kurul-ve-plan-merkezi.html","sube-degisikligi-evraklari.html","bep-ve-ozel-egitim-merkezi.html","okul-pdr-ve-5395-merkezi.html","sinav-ve-tercih-merkezi.html","uzman-kurulu-ve-mevzuat.html","dogrula.html","iokbs-2027-rehberi.html","tymm-bep-hazirlama-kilavuzu-2027.html","5395-danismanlik-tedbiri-rehberi.html","bilsem-yeni-nesil-studyo.html","kapsarota-pro-studyo.html","veli-brosuru-zorbalik.html","veli-brosuru-mahremiyet.html","veli-brosuru-teknoloji.html","veli-brosuru-sinav.html","veli-brosuru-devamsizlik.html","veli-brosuru-ofke.html","veli-brosuru-bilsem.html","veli-brosuru-dehb_disleksi.html","veli-brosuru-osb.html","veli-brosuru-lgs_yks_veli.html","veli-brosuru-bep_ozel_egitim.html","veli-brosuru-ergenlik_sinirlar.html","veli-brosuru-okul_uyum_fobi.html","veli-brosuru-dehb_evde_destek.html","veli-brosuru-siddetsiz_iletisim.html","veli-brosuru-aile_ici_iletisim.html","veli-brosuru-otokontrol_ozdenetim.html","veli-brosuru-psikolojik_saglamlik.html","veli-brosuru-ozguven_ozsaygi.html","veli-brosuru-sinir_koyma_sorumluluk.html","veli-brosuru-catisma_problem_cozme.html","veli-brosuru-verimli_ders_zaman.html","veli-brosuru-motivasyon_hedef.html","veli-brosuru-kariyer_meslek_secimi.html","veli-brosuru-bagimlilikla_mucadele.html","vaka-01.html","vaka-02.html","vaka-03.html","vaka-04.html","vaka-05.html","vaka-06.html","vaka-07.html","vaka-08.html","vaka-09.html","vaka-10.html","vaka-11.html","vaka-12.html","vaka-13.html","vaka-14.html","vaka-15.html","vaka-16.html","vaka-17.html","vaka-18.html","vaka-19.html","vaka-20.html","vaka-21.html","vaka-22.html","vaka-23.html","vaka-24.html","vaka-25.html","vaka-26.html","vaka-27.html","vaka-28.html","vaka-29.html","vaka-30.html","bilsem-200-calisma-seti.html","pdr-kriz-gozlem-pano-merkezi.html","egitim-koclugu-analiz-ve-evrak-merkezi.html","lgs-yeni-nesil-ve-450-490-sunumlar.html","risk-ogrenci-takip-ve-planlama.html","saha-uygulama-merkezi.html"]);
const path=location.pathname.split('/').pop()||'index.html',home=path==='index.html',panel=path==='panel.html';
if(!home&&!panel&&!pages.has(path))return;
const anchor=home?document.getElementById('kr-roles-title'):panel?document.getElementById('resumeWork'):document.querySelector('main h1,body h1');
if(!anchor)return;
const root=document.createElement('div');root.id='krShelf';root.className='no-print';
const style=document.createElement('style');
style.textContent=`
#krShelf{display:block;width:100%;max-width:100%;box-sizing:border-box;margin:12px auto;color:#41283b;font:500 14px/1.5 system-ui;text-align:left;letter-spacing:normal;text-transform:none;grid-column:1/-1;scroll-margin-top:95px}
#krShelf *{box-sizing:border-box}
#krShelf details{background:#fff;border:1px solid #dfd4dd;border-radius:14px;padding:0 14px}
#krShelf summary{display:list-item;cursor:pointer;padding:12px 0;font-weight:700;color:#652345}
#krShelf .ksRow{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
#krShelf button,#krShelf a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;width:auto;max-width:100%;font:600 14px/1.4 system-ui;letter-spacing:normal;text-transform:none;box-shadow:none;padding:8px 12px;border:1px solid #e2d6df;border-radius:11px;background:#fff;color:#632042;text-decoration:none;cursor:pointer;overflow-wrap:anywhere}
#krShelf button[aria-pressed=true],#krShelf a:hover,#krShelf button:hover{background:#f9eaf2;color:#641b41;border-color:#ad648b}
#krShelf :focus-visible{outline:3px solid #00847e;outline-offset:2px}
#krShelf .ksGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,235px),1fr));gap:8px;margin:8px 0 16px}
#krShelf .ksGrid>div{display:flex;gap:4px;min-width:0}
#krShelf .ksGrid a{flex:1;justify-content:flex-start;background:#faf8fb}
#krShelf label{display:flex;gap:8px;align-items:center;padding:10px 0}
#krShelf input{width:19px;height:19px;accent-color:#79204e}
#krShelf [role=status]:not(:empty){padding:8px;background:#fff;color:#5f2341}
@media print{#krShelf{display:none!important}}`;
document.head.append(style);
if(home)anchor.before(root);else anchor.after(root);
const el=(parent,tag,str='')=>{const x=document.createElement(tag);x.textContent=str;parent.append(x);return x};
const button=(p,title,fn)=>{const b=el(p,'button',title);b.type='button';b.onclick=fn;return b};
const fav='kr.ui.favorites.1',recent='kr.ui.recent.1',enabled='kr.ui.remember.1';
const labels=/*KR_LABELS*/{};
const label=p=>({'otomatik-bep-olusturucu.html':'BEP ve ZEP hazırlama','pdr-ogrenci-merkezi.html':'360° Rehberlik','bilsem-turkiye-geneli.html':'BİLSEM Türkiye geneli','bursluluk-turkiye-geneli.html':'Bursluluk denemesi','calisma-programi-olustur.html':'Haftalık çalışma planı','profesyonel-egitim-koclugu.html':'Koçluk Pro'})[p]||labels[p]||p.slice(0,-5).replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
const read=k=>{try{const a=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(a)?Array.from(new Set(a.filter(p=>pages.has(p)))):[]}catch{return []}};
const on=()=>{try{return localStorage.getItem(enabled)==='1'}catch{return false}};
const box=el(root,'div'),status=el(root,'div');status.setAttribute('role','status');
function write(k,v){
 try{localStorage.setItem(k,v);if(localStorage.getItem(k)!==v)throw Error();status.textContent='';return true}
 catch{status.textContent='Tercih kaydedilemedi. Tarayıcı izinlerini kontrol edin.';return false}
}
function toggle(p){
 const a=read(fav),remove=a.includes(p);
 if(write(fav,JSON.stringify(remove?a.filter(x=>x!==p):[p,...a]))){
   window.dispatchEvent(new Event('kr-sync-change'));
   render();status.textContent=remove?'Favorilerden çıkarıldı.':'Bu tarayıcıdaki favorilere eklendi.';
   box.querySelector('summary,button')?.focus({preventScroll:true});
 }
}
function render(){
 const opened=box.querySelector('details')?.open;
 box.replaceChildren();const a=read(fav);
 if(!home&&!panel){
   box.className='ksRow';
   const saved=a.includes(path);
   button(box,saved?'★ Favorilerimde':'☆ Favorilere ekle',()=>toggle(path)).setAttribute('aria-pressed',String(saved));
   el(box,'a','Çalışma alanım').href='index.html#krShelf';
   return;
 }
 const details=el(box,'details');details.open=opened??(location.hash==='#krShelf'||panel||a.length>0);
 el(details,'summary','Favorilerim ('+a.length+') · Son araçlar');
 function list(items,stars){
   const grid=el(details,'div');grid.className='ksGrid';
   for(const p of items){
     const row=el(grid,'div');el(row,'a',label(p)).href=p;
     if(stars)button(row,'×',()=>toggle(p)).setAttribute('aria-label',label(p)+' favorilerden çıkar');
   }
 }
 if(a.length)list(a,true);else el(details,'p','Bir araç açıp “Favorilere ekle” seçeneğini kullanın.');
 const opts=el(details,'div');opts.className='ksRow';
 const l=el(opts,'label'),check=el(l,'input');check.type='checkbox';check.checked=on();l.append('Bu tarayıcıda son 5 aracı hatırla');
 check.onchange=()=>{if(!check.checked)write(recent,'[]');write(enabled,check.checked?'1':'0');render()};
 const history=read(recent);
 if(history.length)button(opts,'Geçmişi temizle',()=>{write(recent,'[]');render()});
 if(check.checked&&history.length){el(details,'strong','Son açılan araçlar');list(history,false)}
 el(details,'p','Eşitlemeyi açınca favoriler hesabınıza aktarılır. Son araçlar bu tarayıcıda kalır.');
 el(details,'a','Çalışmalarıma dön →').href='panel.html#resumeWork';
}
if(!home&&!panel&&on())write(recent,JSON.stringify([path,...read(recent).filter(p=>p!==path)].slice(0,5)));
render();
window.addEventListener('kr-workspace-restored',render);
window.addEventListener('storage',e=>{if(!e.key||[fav,recent,enabled].includes(e.key))render()});
window.addEventListener('pageshow',e=>{if(e.persisted)render()});
window.addEventListener('hashchange',()=>{if(location.hash==='#krShelf'&&box.querySelector('details'))box.querySelector('details').open=true});
})();