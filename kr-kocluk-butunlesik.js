/* KapsaRota Koçluk Pro — Bütünleşik Manuel Yazılı, Deneme, Ara Sınıflar, Detaylı Profil & Kişiye Özel Veli/Öğrenci Rehberi
 * - Sınav grubuna ara sınıfları (5, 6, 7, 9, 10, 11. Sınıf) ve KPSS'yi ekler
 * - Aynı ekranda Manuel Yazılı Notları (0-100) + Deneme (D/Y -> Net) girişiyle bütünleşik ağırlıklı çalışma programı üretir
 * - Detaylı Öğrenci Profili (Şube, Risk, Anne/Baba İletişim, Engel Türü, Kardeş Sayısı) + Bulut Arşivi & BEP/PDR ortak köprü
 * - Her öğrenciye göre farklılaşan yol gösterici Veli & Öğrenci notları + Word (.docx) / A4 Yazdır
 */
(function (global) {
  'use strict';

  const PROF_KEY = 'kr_kocluk_detay_profil_v1';
  const SUBJS = ['Türkçe', 'Matematik', 'Fen Bilimleri', 'Sosyal / İnkılap', 'İngilizce', 'Din Kültürü'];

  const SUBJ_GUIDE = {
    'Türkçe': { stu: 'Günde 15 paragraf + 20 dk okuma ile okuduğunu anlama hızını artır.', par: 'Evde günlük 20 dk sessiz okuma saati oluşturarak sözel hızı destekleyin.' },
    'Matematik': { stu: 'Önce çözümlü 3 örnek incele, ardından kolaydan zora 15–20 soru çöz; yanlışları hata defterine yaz.', par: 'Matematikte hız değil adım adım düzen önemlidir; yapamadığı soruda sabırla destek olun.' },
    'Fen Bilimleri': { stu: 'Ünite kavram haritası çıkar; deney ve şekilli sorularda önce soru kökünü oku.', par: 'Günlük yaşam olaylarını fen konularıyla ilişkilendirerek merakını canlı tutun.' },
    'Sosyal / İnkılap': { stu: 'Kronoloji ve neden-sonuç özet kartlarıyla 10 dk günlük tekrar yap.', par: 'Tarih ve gündem üzerine kısa sohbetlerle kalıcı öğrenmeyi pekiştirin.' },
    'İngilizce': { stu: 'Her gün 10 ünite kelimesini kartlarla tekrar et ve kısa diyalog oku.', par: 'Kelime tekrarlarında küçük sözlü oyunlarla motivasyonunu artırın.' },
    'Din Kültürü': { stu: 'Temel kavram ve ünite özetlerini haftada 2 kısa tekrar bloğuyla pekiştir.', par: 'Değerler ve kavramlar üzerine kısa sohbetlerle destek olun.' }
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

    function writeChecked(key,obj){
      const data=JSON.stringify(obj);
      localStorage.setItem(key,data);
      if(localStorage.getItem(key)!==data)throw Error('Kayıt doğrulanamadı');
    }
  function loadProfiles() {
    return JSON.parse(localStorage.getItem(PROF_KEY) || '{}');
  }
  function saveProfiles(obj) {
    writeChecked(PROF_KEY,obj);
  }


  const validCode=c=>window.KRStudentCode.valid(c);
  function mount() {
    const main = document.querySelector('main.shell');
    if (!main || document.getElementById('kcw')?.hidden || !document.getElementById('portal')?.hidden || document.getElementById('krButunlesikPanel')) return;



    const sec = document.createElement('section');
    sec.id = 'krButunlesikPanel';
    sec.style.cssText = 'background:#fffcfd;border:1.5px solid #e4c7d8;border-radius:16px;padding:18px;margin:18px 0;box-shadow:0 4px 16px rgba(72,19,50,.05);font-family:system-ui,sans-serif;';
    sec.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">' +
        '<h2 style="margin:0;font-size:17px;color:#481332;">🧩 Bütünleşik Profil, Manuel Yazılı &amp; Deneme Odaklı Program Stüdyosu</h2>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
          '<a href="ogrenci-arsivi.html" style="padding:6px 11px;border-radius:8px;background:#761c4c;color:#fff;font-size:12px;font-weight:700;text-decoration:none;">☁️ Bulut Arşivi</a>' +
          '<a href="pdr-ogrenci-merkezi.html" style="padding:6px 11px;border-radius:8px;border:1px solid #761c4c;color:#761c4c;font-size:12px;font-weight:700;text-decoration:none;background:#fff;">🗂️ 360° PDR</a>' +
          '<a href="otomatik-bep-olusturucu.html" style="padding:6px 11px;border-radius:8px;border:1px solid #d9c3d1;color:#481332;font-size:12px;font-weight:700;text-decoration:none;background:#faeef4;">🧩 BEP / Özel Eğitim</a>' +
        '</div>' +
      '</div>' +
      /* 1) DETAYLI ÖĞRENCİ PROFİLİ */
      '<details open style="border:1px solid #e8dce4;border-radius:12px;padding:12px;margin-bottom:12px;background:#fff;">' +
        '<summary style="font-weight:800;color:#481332;cursor:pointer;font-size:14px;">1. Öğrenci Bilgileri, Şube ve çalışma ritmi</summary>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px;padding:8px 10px;border-radius:10px;background:#faf5f8;border:1px solid #e6d5e0;">' +
          '<strong style="font-size:12.5px;color:#481332;">🔗 360° PDR Köprüsü:</strong>' +
          '<select id="kbPdr360Select" style="flex:1;min-width:200px;padding:6px 9px;border:1px solid #d9c3d1;border-radius:8px;font-size:12.5px;background:#fff;">' +
            '<option value="">— 360° PDR\'den öğrenci seçin (otomatik doldurur) —</option>' +
          '</select>' +
          '<a href="pdr-ogrenci-merkezi.html" style="padding:6px 10px;border-radius:8px;background:#761c4c;color:#fff;font-size:12px;font-weight:700;text-decoration:none;">🗂️ 360° PDR\'ye Git →</a>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;margin-top:10px;">' +
          '<input id="kbCode" placeholder="Kurgusal öğrenci kodu (ör. OGR-8A-01)" style="padding:7px 9px;border:1px solid #d9c3d1;border-radius:8px;font-size:13px;" />' +
          '<select id="kbClass" style="padding:7px 9px;border:1px solid #d9c3d1;border-radius:8px;font-size:13px;">' +
            ['5/A','5/B','6/A','6/B','7/A','7/B','8/A','8/B','8/C','9/A','9/B','10/A','10/B','11/A','11/B','12/A','12/B'].map(function (c) { return '<option value="' + c + '"' + (c === '8/A' ? ' selected' : '') + '>Şube: ' + c + '</option>'; }).join('') +
          '</select>' +
          '<select id="kbTrack" style="padding:7px 9px;border:1px solid #d9c3d1;border-radius:8px;font-size:13px;">' +
            ['LGS (8. Sınıf)','5–11. Sınıf · Okul Başarısı & Bursluluk (İOKBS)','YKS (12. Sınıf)','5. Sınıf Ara Kademe','6. Sınıf Ara Kademe','7. Sınıf Ara Kademe','9. Sınıf Ara Kademe','10. Sınıf Ara Kademe','11. Sınıf Ara Kademe','KPSS'].map(function (t) { return '<option value="' + t + '">' + t + '</option>'; }).join('') +
          '</select>' +
          '<label>Öğretmen önerisi (dk)<input type="number" id="kbMinutes" min="5" max="90" value="25"></label>'+
          '<label>Dikkat süresi (dk)<input type="number" id="kbFocus" min="5" max="90" placeholder="Gözlenen süre"></label>'+
          '<label>Önceki verimli süre (dk)<input type="number" id="kbPrev" min="5" max="90"></label>'+
          '<label>Yaş ve göreve uygun üst sınır (dk)<input type="number" id="kbCap" min="5" max="90"></label>'+

          '<select id="kbCity" style="padding:7px 9px;border:1px solid #d9c3d1;border-radius:8px;font-size:13px;">' +
            '<option value="">İl seçin (isteğe bağlı)</option>' + ['Afyonkarahisar','Ankara','İstanbul','İzmir','Bursa','Antalya','Konya','Eskişehir','Kütahya','Isparta','Diğer İl'].map(function (c) { return '<option value="' + c + '">İl: ' + c + '</option>'; }).join('') +
          '</select>' +
          '<input id="kbDistrict" value="" placeholder="İlçe (isteğe bağlı)" style="padding:7px 9px;border:1px solid #d9c3d1;border-radius:8px;font-size:13px;" />' +
          '<input id="kbObp" type="number" min="0" max="100" step="0.1" placeholder="OBP Puanı (0–100)" style="padding:7px 9px;border:1px solid #d9c3d1;border-radius:8px;font-size:13px;" />' +
          '<label style="display:flex;align-items:center;gap:6px;padding:7px 10px;border:1.5px solid #761c4c;border-radius:8px;background:#faeef4;color:#481332;font-size:12.5px;font-weight:700;cursor:pointer;"><input id="kbWantQual" type="checkbox" checked /> 🎯 Nitelikli (Sınavlı) Lise İstiyorum</label>' +
        '</div>' +
        '<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">' +
          '<button type="button" id="kbSaveProfBtn" style="padding:7px 13px;border-radius:8px;border:none;background:#761c4c;color:#fff;font-size:12.5px;font-weight:700;cursor:pointer;">💾 Profili Kaydet (Yerel)</button>' +
          '<button type="button" id="kbCloudSaveBtn" style="padding:7px 13px;border-radius:8px;border:none;background:#166534;color:#fff;font-size:12.5px;font-weight:700;cursor:pointer;">☁️ Buluta kaydet (akademik profil ve kazanımlar)</button>' +
          '<button type="button" id="kbCloudLoadBtn" style="padding:7px 13px;border-radius:8px;border:1px solid #166534;background:#fff;color:#166534;font-size:12.5px;font-weight:700;cursor:pointer;">☁️ Buluttan Çek</button>' +
          '<span id="kbSaveMsg" style="font-size:12px;font-weight:700;color:#166534;"></span>' +
          '<span id="kbCloudStatus" style="font-size:11.5px;color:#5c5161;margin-left:auto;">☁️ Bulut durumu kontrol ediliyor...</span>' +
        '</div>' +
      '</details>' +
      /* 2) MANUEL YAZILI + DENEME AYNI EKRANDA */
      '<div style="border:1px solid #e8dce4;border-radius:12px;padding:12px;margin-bottom:12px;background:#fff;">' +
        '<strong style="color:#481332;font-size:14px;display:block;margin-bottom:8px;">2. Manuel Yazılı Notları (0–100) &amp; Deneme Netleri (Bütünleşik Ağırlıklandırma)</strong>' +
        '<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:12.5px;">' +
          '<thead><tr style="background:#faeef4;color:#481332;"><th style="padding:6px;text-align:left;">Ders</th><th style="padding:6px;">Yazılı (0–100)</th><th style="padding:6px;">Deneme D</th><th style="padding:6px;">Deneme Y</th><th style="padding:6px;">Net</th><th style="padding:6px;">Öncelik</th></tr></thead>' +
          '<tbody>' +
            SUBJS.map(function (s, i) {
              return '<tr><td style="padding:6px;border-bottom:1px solid #f1e6ed;"><strong>' + esc(s) + '</strong></td>' +
                '<td style="padding:6px;border-bottom:1px solid #f1e6ed;text-align:center;"><input type="number" min="0" max="100" placeholder="0-100" class="kb-w" data-i="' + i + '" style="width:66px;padding:4px 6px;border:1px solid #d9c3d1;border-radius:6px;" /></td>' +
                '<td style="padding:6px;border-bottom:1px solid #f1e6ed;text-align:center;"><input type="number" min="0" max="40" value="0" class="kb-d" data-i="' + i + '" style="width:56px;padding:4px 6px;border:1px solid #d9c3d1;border-radius:6px;" /></td>' +
                '<td style="padding:6px;border-bottom:1px solid #f1e6ed;text-align:center;"><input type="number" min="0" max="40" value="0" class="kb-y" data-i="' + i + '" style="width:56px;padding:4px 6px;border:1px solid #d9c3d1;border-radius:6px;" /></td>' +
                '<td id="kb_n_' + i + '" style="padding:6px;border-bottom:1px solid #f1e6ed;text-align:center;font-weight:700;">0.00</td>' +
                '<td id="kb_p_' + i + '" style="padding:6px;border-bottom:1px solid #f1e6ed;text-align:center;font-size:11.5px;font-weight:700;">Dengeli</td></tr>';
            }).join('') +
          '</tbody></table></div>' +
        '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button type="button" id="kbBuildPlanBtn" style="padding:8px 14px;border-radius:9px;border:none;background:#481332;color:#fff;font-size:13px;font-weight:700;cursor:pointer;">📅 Bütünleşik Program &amp; Kişiye Özel Yol Gösterici Oluştur</button>' +
          '<button type="button" id="kbPrintBtn" style="padding:8px 13px;border-radius:9px;border:1px solid #761c4c;background:#fff;color:#761c4c;font-size:12.5px;font-weight:700;cursor:pointer;">🖨️ A4 Yazdır / PDF</button>' +
          '<button type="button" id="kbDocxBtn" style="padding:8px 13px;border-radius:9px;border:1px solid #761c4c;background:#fff;color:#761c4c;font-size:12.5px;font-weight:700;cursor:pointer;">📄 Word (.docx) İndir</button>' +
        '</div>' +
      '</div>' +
      /* 3) TÜM DERSLERİN KAZANIM TAKİBİ (1–12. SINIF MEB / TYMM) */
      '<details id="kbKazanimPanel" open style="border:1px solid #e8dce4;border-radius:12px;padding:12px;margin-bottom:12px;background:#fff;">' +
        '<summary style="cursor:pointer;font-weight:800;color:#481332;font-size:14px;">3. Tüm Derslerin Kazanım Takibi (1–12. Sınıf MEB / TYMM — Tek Tıkla Durum İşaretleme)</summary>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px;">' +
          '<label style="font-size:12px;font-weight:700;color:#5c5161;">Sınıf Düzeyi: ' +
            '<select id="kbKazGrade" style="padding:6px 8px;border:1px solid #d9c3d1;border-radius:8px;font-size:12.5px;background:#fff;">' +
              [1,2,3,4,5,6,7,8,9,10,11,12].map(function (g) { return '<option value="' + g + '"' + (g === 8 ? ' selected' : '') + '>' + g + '. Sınıf</option>'; }).join('') +
            '</select>' +
          '</label>' +
          '<input id="kbKazSearch" placeholder="Kazanım veya konu ara (örn. karekök, paragraf)..." style="flex:1;min-width:190px;padding:6px 10px;border:1px solid #d9c3d1;border-radius:8px;font-size:12.5px;" />' +
          '<span id="kbKazStats" style="font-size:12px;font-weight:700;color:#481332;background:#faeef4;padding:5px 10px;border-radius:999px;">Yükleniyor...</span>' +
        '</div>' +
        '<div id="kbKazTabs" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;"></div>' +
        '<div id="kbKazList" style="margin-top:8px;max-height:290px;overflow-y:auto;border:1px solid #f1e6ed;border-radius:10px;padding:8px;background:#fffcfd;"></div>' +
        '<div style="margin-top:6px;font-size:11.5px;color:#5c5161;">İpucu: Kazanımlara tıklayarak durumunu değiştirin (<strong>⬜ Başlanmadı</strong> → <strong>🟠 Çalışılıyor / Eksik</strong> → <strong>✅ Tamamlandı</strong>). <em>Çalışılıyor / Eksik</em> işaretlenen kazanımlar programa ve Word/PDF çıktısına otomatik eklenir.</div>' +
      '</details>' +
      '<div id="kbOutputBox" style="display:none;background:#faeef4;border:1.5px solid #d9b6ca;border-radius:12px;padding:14px;"></div>';

    main.appendChild(sec);

    const planBtn=document.createElement('button');
    planBtn.type='button';planBtn.textContent='Kaydedilen profille haftalık planı aç';
    document.getElementById('kbSaveProfBtn').after(planBtn);
    planBtn.onclick=()=>{
      const code=document.getElementById('kbCode').value.trim().toUpperCase();
      const p=loadProfiles()[code.toLowerCase()];
      if(!validCode(code)||p?.code!==code||p.className!==document.getElementById('kbClass').value||p.track!==document.getElementById('kbTrack').value)return alert('Önce profili kaydedin.');
      if(p.track==='KPSS')return alert('Bu plan okul sınıfları içindir.');
      sessionStorage.setItem('kr.plan.code',code);
      location.href='calisma-programi-olustur.html';
    };
    function evaluate() {
      let totalNet = 0;
      const rows = SUBJS.map(function (s, i) {
        const wRaw = sec.querySelector('.kb-w[data-i="' + i + '"]').value;
        const w = wRaw === '' ? null : Number(wRaw);
        const d = Number(sec.querySelector('.kb-d[data-i="' + i + '"]').value) || 0;
        const y = Number(sec.querySelector('.kb-y[data-i="' + i + '"]').value) || 0;
        const net = Math.max(0, d - y / 3);
        totalNet += net;
        document.getElementById('kb_n_' + i).textContent = net.toFixed(2);
        const pEl = document.getElementById('kb_p_' + i);
        let priority = 'Dengeli', color = '#1d4ed8';
        if ((w !== null && w < 55) || (d > 0 && net < 7)) { priority = '🔴 Kritik Ağırlık'; color = '#b91c1c'; }
        else if ((w !== null && w < 70) || (d > 0 && net < 12)) { priority = '🟠 Yüksek Ağırlık'; color = '#c2410c'; }
        else if (w !== null && w >= 85) { priority = '🟢 Güçlü'; color = '#15803d'; }
        pEl.textContent = priority;
        pEl.style.color = color;
        return { subject: s, written: w, net: Number(net.toFixed(2)), priority: priority, isWeak: priority.indexOf('Kritik') >= 0 || priority.indexOf('Yüksek') >= 0 };
      });
      return { totalNet: Number(totalNet.toFixed(2)), rows: rows };
    }

    sec.querySelectorAll('.kb-w,.kb-d,.kb-y').forEach(function (inp) { inp.addEventListener('input', evaluate); });

    function academicOnly(all){
      return Object.fromEntries(Object.entries(all).filter(([k,v])=>validCode(k)&&v?.code?.toLowerCase()===k)
        .map(([k,{code,className,track,updatedAt}])=>[k,{code,className,track,updatedAt}]));
    }
    const msg=document.getElementById('kbSaveMsg');
    msg.setAttribute('role','status');
    const retry=document.createElement('button');
    retry.type='button';retry.hidden=true;retry.textContent='Yeniden dene';msg.after(retry);
    let dirty=false;
    sec.addEventListener('input',e=>{if(/^kb(Code|Class|Track)$/.test(e.target.id))dirty=true});
    document.getElementById('kbCode').addEventListener('change',()=>{
      const code=window.KRStudentCode.normalize(document.getElementById('kbCode').value).toLowerCase();
      const p=loadProfiles()[code];
      sec.querySelectorAll('.kb-w,.kb-d,.kb-y,#kbFocus,#kbCap,#kbPrev,#kbObp,#kbDistrict').forEach(i=>i.value='');
      document.getElementById('kbMinutes').value=25;
      document.getElementById('kbOutputBox').replaceChildren();
      if(document.getElementById('kbMeetNote'))document.getElementById('kbMeetNote').value='';
      if(p?.track?.startsWith('LGS')){
        const saved=JSON.parse(localStorage.getItem('kr_study_v2_marks:'+p.code)||'null');
        if(saved?.code===p.code&&saved.className===p.className)saved.marks.forEach((m,i)=>{
          sec.querySelector('.kb-w[data-i="'+i+'"]').value=m[1];
          sec.querySelector('.kb-d[data-i="'+i+'"]').value=m[3]??'';
          sec.querySelector('.kb-y[data-i="'+i+'"]').value=m[4]??'';
        });
      }
      evaluate();
      if(p){document.getElementById('kbClass').value=p.className;document.getElementById('kbTrack').value=p.track;dirty=false}
      msg.textContent='';
    });
    window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
    document.getElementById('kbSaveProfBtn').onclick=function(){
      retry.hidden=true;
      const code=document.getElementById('kbCode').value.trim().toUpperCase();
      if(!validCode(code)){msg.textContent=window.KRStudentCode.message;return}
      try{
        const className=document.getElementById('kbClass').value, all=loadProfiles(),k=code.toLowerCase();
        if(all[k]&&!confirm(code+' mevcut. Akademik profil güncellensin mi?'))return;
        window.KRDirectory?.add([{code,className}]);
        all[k]={code,className,track:document.getElementById('kbTrack').value,updatedAt:new Date().toISOString()};
        saveProfiles(all);
        if(all[k].track.startsWith('LGS')&&className.startsWith('8/')){
          const marks=SUBJS.map((name,i)=>{
            const val=t=>sec.querySelector('.kb-'+t+'[data-i="'+i+'"]').value;
            const d=val('d'),y=val('y'),max=i<3?20:10;
            if(+d<0||+y<0||+d + +y>max||+val('w')<0||+val('w')>100)throw Error('Notları ve soru sayılarını kontrol edin.');
            return [name==='Sosyal / İnkılap'?'İnkılap Tarihi':name,val('w'),d||y?Number((Number(d)-Number(y)/3).toFixed(2)):'',d,y];
          });
          writeChecked('kr_study_v2_marks:'+code,{code,className,marks});
        }
        dirty=false;
        msg.textContent='Yerel profil doğrulandı · Buluta gönderilmedi';
      }catch(e){dirty=true;msg.textContent='Yerel profil kaydedilemedi. '+e.message;retry.hidden=false;retry.onclick=()=>this.click()}
    };

    /* ---- TÜM DERSLERİN KAZANIM TAKİBİ MANTIĞI ---- */
    const KAZ_STORE_KEY = 'kapsarota_kocluk_kazanim_v1';
    let kazData = null;
    let activeKazSubj = '';

    function loadKazAll() {
      try { return JSON.parse(localStorage.getItem(KAZ_STORE_KEY) || '{}') || {}; } catch (_) { return {}; }
    }
    function saveKazAll(obj) {
      writeChecked(KAZ_STORE_KEY,obj);
    }
    function getStudentKazKey() {
      const code = ((document.getElementById('kbCode') && document.getElementById('kbCode').value) || 'genel').trim().toUpperCase().toLowerCase() || 'genel';
      const gr = (document.getElementById('kbKazGrade') && document.getElementById('kbKazGrade').value) || '8';
      return code + '__g' + gr;
    }
    function getStudentKazMap() {
      const all = loadKazAll();
      return all[getStudentKazKey()] || {};
    }
    function cycleKazStatus(itemKey) {
      const all = loadKazAll();
      const sk = getStudentKazKey();
      const map = all[sk] || {};
      const cur = map[itemKey] || 0; // 0: Başlanmadı, 1: Çalışılıyor/Eksik, 2: Tamamlandı
      map[itemKey] = (cur + 1) % 3;
      all[sk] = map;
      if(!validCode(document.getElementById('kbCode').value.trim().toUpperCase()))return alert('Önce geçerli öğrenci kodunu girin.');try{saveKazAll(all)}catch(e){return alert('Kazanım kaydedilemedi. Tekrar deneyin.')}
      renderKazanimUI();
    }

    function renderKazanimUI() {
      const tabsEl = document.getElementById('kbKazTabs');
      const listEl = document.getElementById('kbKazList');
      const statsEl = document.getElementById('kbKazStats');
      if (!tabsEl || !listEl || !statsEl) return;
      if (!kazData || !kazData.grades) {
        statsEl.textContent = 'Kazanım verisi yükleniyor...';
        return;
      }
      const gr = (document.getElementById('kbKazGrade') && document.getElementById('kbKazGrade').value) || '8';
      const gObj = kazData.grades[gr] || kazData.grades['8'];
      const subjects = Object.keys((gObj && gObj.subjects) || {});
      if (!subjects.length) { listEl.innerHTML = '<div style="font-size:12px;color:#5c5161;">Bu sınıf için kazanım bulunamadı.</div>'; return; }
      if (!activeKazSubj || subjects.indexOf(activeKazSubj) === -1) activeKazSubj = subjects[0];

      const map = getStudentKazMap();
      let totalAll = 0, doneAll = 0, focusAll = 0;
      subjects.forEach(function (subj) {
        (gObj.subjects[subj] || []).forEach(function (txt, idx) {
          totalAll++;
          const st = map[subj + '::' + idx] || 0;
          if (st === 2) doneAll++;
          else if (st === 1) focusAll++;
        });
      });
      const pct = totalAll ? Math.round((doneAll / totalAll) * 100) : 0;
      statsEl.textContent = '✅ ' + doneAll + '/' + totalAll + ' (%' + pct + ') · 🟠 Öncelikli: ' + focusAll;

      tabsEl.innerHTML = subjects.map(function (subj) {
        const items = gObj.subjects[subj] || [];
        let fCnt = 0, dCnt = 0;
        items.forEach(function (_, idx) {
          const st = map[subj + '::' + idx] || 0;
          if (st === 1) fCnt++;
          else if (st === 2) dCnt++;
        });
        const isAct = subj === activeKazSubj;
        return '<button type="button" class="kb-kaz-tab" data-subj="' + esc(subj) + '" style="padding:5px 10px;border-radius:999px;font-size:12px;font-weight:700;cursor:pointer;border:1px solid ' + (isAct ? '#761c4c' : '#d9c3d1') + ';background:' + (isAct ? '#761c4c' : '#fff') + ';color:' + (isAct ? '#fff' : '#481332') + ';">' +
          esc(subj) + ' <span style="opacity:.85;font-weight:600;">(' + dCnt + '/' + items.length + (fCnt ? ' · 🟠' + fCnt : '') + ')</span></button>';
      }).join('');

      tabsEl.querySelectorAll('.kb-kaz-tab').forEach(function (btn) {
        btn.addEventListener('click', function () {
          activeKazSubj = btn.getAttribute('data-subj');
          renderKazanimUI();
        });
      });

      const q = ((document.getElementById('kbKazSearch') && document.getElementById('kbKazSearch').value) || '').trim().toLowerCase();
      const curItems = gObj.subjects[activeKazSubj] || [];
      const filtered = curItems.map(function (txt, idx) { return { txt: txt, idx: idx }; }).filter(function (o) {
        return !q || o.txt.toLowerCase().indexOf(q) >= 0;
      });
      if (!filtered.length) {
        listEl.innerHTML = '<div style="font-size:12px;color:#5c5161;padding:6px;">Aramayla eşleşen kazanım bulunamadı.</div>';
        return;
      }
      listEl.innerHTML = filtered.map(function (o) {
        const k = activeKazSubj + '::' + o.idx;
        const st = map[k] || 0;
        const badge = st === 2 ? '✅ Tamamlandı' : (st === 1 ? '🟠 Çalışılıyor / Eksik' : '⬜ Başlanmadı');
        const bg = st === 2 ? '#ecfdf5' : (st === 1 ? '#fff7ed' : '#fff');
        const brd = st === 2 ? '#86efac' : (st === 1 ? '#fdba74' : '#e8dce4');
        const clr = st === 2 ? '#166534' : (st === 1 ? '#c2410c' : '#5c5161');
        return '<div class="kb-kaz-row" data-k="' + esc(k) + '" style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 9px;margin-bottom:5px;border-radius:8px;border:1px solid ' + brd + ';background:' + bg + ';cursor:pointer;font-size:12.2px;">' +
          '<span style="color:#2b2030;line-height:1.35;">' + esc(o.txt) + '<br><a href="https://tymm.meb.gov.tr/" target="_blank" rel="noopener">MEB programında kontrol et · yerel hedef</a></span>' +
          '<span style="white-space:nowrap;font-size:11.5px;font-weight:700;color:' + clr + ';">' + badge + '</span>' +
        '</div>';
      }).join('');

      listEl.querySelectorAll('a').forEach(a=>a.onclick=e=>e.stopPropagation());listEl.querySelectorAll('.kb-kaz-row').forEach(function (row) {
        row.addEventListener('click', function () { cycleKazStatus(row.getAttribute('data-k')); });
      });
    }

    function syncGradeFromClass() {
      const cls = (document.getElementById('kbClass') && document.getElementById('kbClass').value) || '';
      const m = cls.match(/^(\d+)/);
      if (m && document.getElementById('kbKazGrade')) {
        document.getElementById('kbKazGrade').value = m[1];
        activeKazSubj = '';
        renderKazanimUI();
      }
    }
    if (document.getElementById('kbClass')) document.getElementById('kbClass').addEventListener('change', syncGradeFromClass);
    if (document.getElementById('kbCode')) document.getElementById('kbCode').addEventListener('change', renderKazanimUI);
    if (document.getElementById('kbKazGrade')) document.getElementById('kbKazGrade').addEventListener('change', function () { activeKazSubj = ''; renderKazanimUI(); });
    if (document.getElementById('kbKazSearch')) document.getElementById('kbKazSearch').addEventListener('input', renderKazanimUI);

    fetch('data/kademe-kazanimlari.json')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { kazData = j; renderKazanimUI(); })
      .catch(function () {
        const statsEl = document.getElementById('kbKazStats');
        if (statsEl) statsEl.textContent = 'Kazanım verisi yüklenemedi.';
      });

    /* ---- SUPABASE BULUT SENKRONİZASYONU (PROFİL + KAZANIM TAKİBİ) ---- */
    let sbClient = null;
    async function getSupabaseClient() {
      if (sbClient) return sbClient;
      const cfg = global.KAPSA_AUTH;
      if (!cfg || !cfg.url || !cfg.publishableKey) return null;
      const mod = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.89.0/+esm');
      sbClient = mod.createClient(cfg.url, cfg.publishableKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
      });
      return sbClient;
    }

    function restoreCloudSession(saved) {
      if (!saved || typeof saved !== 'object') return false;
      if (saved.profiles) saveProfiles(Object.assign({}, loadProfiles(), academicOnly(saved.profiles)));
      if (saved.kazanim) saveKazAll(Object.assign({}, loadKazAll(), saved.kazanim));
      const ls = saved.lastSession;
      if (ls && ls.code) {
        const setVal = function (id, val) { const el = document.getElementById(id); if (el && val != null && val !== '') el.value = val; };
        setVal('kbCode', ls.code);
        setVal('kbClass', ls.cls);
        setVal('kbTrack',String(ls.track||'').replace(/^(5|6|7|9|10|11)\. Sınıf$/,'$1. Sınıf Ara Kademe'));
        setVal('kbCity', ls.city);
        setVal('kbDistrict', ls.dist);
        setVal('kbObp', ls.obp);
        const nitEl = document.getElementById('kbWantQual');
        if (nitEl && typeof ls.nitelikli === 'boolean') nitEl.checked = ls.nitelikli;
        dirty = false;
      }
      renderKazanimUI();
      const msgEl = document.getElementById('kbSaveMsg');
      if (msgEl && ls && ls.code) {
        msgEl.textContent = '▶️ Yarım kalan çalışma buluttan geri yüklendi: ' + ls.code + (ls.cls ? ' (' + ls.cls + ')' : '');
      }
      return true;
    }

    async function refreshCloudStatus(autoPullIfEmpty) {
      const stEl = document.getElementById('kbCloudStatus');
      if (!stEl) return null;
      try {
        const c = await getSupabaseClient();
        if (!c) { stEl.textContent = '⚪ Bulut yapılandırması bulunamadı.'; return null; }
        const res = await c.auth.getUser();
        const user = res && res.data && res.data.user;
        if (!user) {
          stEl.innerHTML = '⚪ Bulut kapalı · <a href="panel.html" style="color:#761c4c;font-weight:700;">Üye Girişi Yap →</a>';
          return null;
        }
        async function readKoclukCloud(client, usr) {
          try {
            if (client && typeof client.from === 'function' && usr && usr.id) {
              const r = await client.from('kapsarota_user_sync_v1').select('payload').eq('user_id', usr.id).eq('module', 'kocluk').maybeSingle();
              if (!r?.error && r?.data?.payload) return r.data.payload;
            }
          } catch (_) {}
          return (usr && usr.user_metadata && usr.user_metadata.kr_kocluk_takip_v1) || null;
        }
        const saved = await readKoclukCloud(c, user);
        if (autoPullIfEmpty && saved && typeof saved === 'object') {
          if (saved.profiles && !Object.keys(loadProfiles()).length) saveProfiles(academicOnly(saved.profiles));
          if (saved.kazanim && !Object.keys(loadKazAll()).length) { saveKazAll(saved.kazanim); renderKazanimUI(); }
        }
        const ts = saved && saved.updatedAt ? new Date(saved.updatedAt).toLocaleString('tr-TR') : 'henüz kayıt yok';
        const ls = saved && saved.lastSession && saved.lastSession.code ? saved.lastSession : null;
        const resumeHtml = ls
          ? ' <button type="button" id="kbCloudResumeBtn" style="margin-left:8px;padding:4px 10px;border-radius:7px;border:1px solid #761c4c;background:#761c4c;color:#fff;font-size:12px;font-weight:700;cursor:pointer;">▶️ Devam Et (' + esc(ls.code) + (ls.cls ? ' · ' + esc(ls.cls) : '') + ')</button>'
          : '';
        stEl.innerHTML = '🟢 Bulut Aktif (' + esc(user.email || 'Üye') + ') · Son kayıt: ' + esc(ts) + resumeHtml;
        const resumeBtn = document.getElementById('kbCloudResumeBtn');
        if (resumeBtn) {
          resumeBtn.onclick = function () { restoreCloudSession(saved); };
        }
        if (ls && /[?&]devam=1\b/.test(window.location.search) && !window.__krDevamRestored) {
          window.__krDevamRestored = true;
          restoreCloudSession(saved);
        }
        return { client: c, user: user, saved: saved };
      } catch (_) {
        stEl.textContent = '⚪ Bulut bağlantısı kurulamadı (yerel kayıt aktif).';
        return null;
      }
    }

    if (document.getElementById('kbCloudSaveBtn')) {
      document.getElementById('kbCloudSaveBtn').addEventListener('click', async function () {
        const msgEl = document.getElementById('kbSaveMsg');
        msgEl.textContent = '☁️ Buluta kaydediliyor...';
        try {
          const ctx = await refreshCloudStatus(false);
          if (!ctx) {
            msgEl.textContent = '⚠️ Buluta kaydetmek için önce panel.html üzerinden üye girişi yapın.';
            return;
          }
          const code=document.getElementById('kbCode').value.trim().toUpperCase();
          if(!validCode(code)||dirty)throw Error('Önce geçerli profili yerel olarak kaydedin.');
          const allP=academicOnly(loadProfiles());
          if(!allP[code.toLowerCase()])throw Error('Yerel profil bulunamadı.');
          if(!confirm('Kayıtlı akademik kodlar, sınıf, sınav türü ve kazanım durumları hesabınıza gönderilsin mi?'))return msgEl.textContent='Bulut aktarımı iptal edildi.';

          const nowIso = new Date().toISOString();
          const payload = {
            profiles: allP,
            kazanim:Object.fromEntries(Object.entries(loadKazAll()).filter(([k])=>Object.hasOwn(allP,k.split('__g')[0]))),
            lastSession: {
              code: code,
              cls: (document.getElementById('kbClass') && document.getElementById('kbClass').value) || '',
              track: (document.getElementById('kbTrack') && document.getElementById('kbTrack').value) || '',
              city: (document.getElementById('kbCity') && document.getElementById('kbCity').value) || '',
              dist: (document.getElementById('kbDistrict') && document.getElementById('kbDistrict').value) || '',
              obp: (document.getElementById('kbObp') && document.getElementById('kbObp').value) || '',
              nitelikli: !!(document.getElementById('kbWantQual') && document.getElementById('kbWantQual').checked),
              page: 'profesyonel-egitim-koclugu.html',
              updatedAt: nowIso
            },
            updatedAt: nowIso
          };
          let syncedViaTable = false;
          if (typeof ctx.client.from === 'function' && ctx.user && ctx.user.id) {
            const up = await ctx.client.from('kapsarota_user_sync_v1').upsert({
              user_id: ctx.user.id,
              module: 'kocluk',
              payload: payload,
              updated_at: nowIso
            }, { onConflict: 'user_id,module' });
            if (!up?.error) syncedViaTable = true;
          }
          if (!syncedViaTable) {
            const upd = await ctx.client.auth.updateUser({ data: { kr_kocluk_takip_v1: payload } });
            if(upd?.error||upd?.data?.user?.user_metadata?.kr_kocluk_takip_v1?.updatedAt!==payload.updatedAt)throw Error('Bulut kaydı doğrulanamadı.');
          }
          msgEl.textContent='✅ Bulut kaydı doğrulandı (RLS veritabanı). Yarım kalan çalışmanıza üye girişi ile her yerden devam edebilirsiniz.';retry.hidden=true;

          refreshCloudStatus(false);
        } catch (err) {
          msgEl.textContent = '⚠️ Bulut kaydı başarısız: ' + (err && err.message ? err.message : 'Bağlantı hatası'); retry.hidden=false;retry.onclick=()=>document.getElementById('kbCloudSaveBtn').click();
        }
      });
    }

    if (document.getElementById('kbCloudLoadBtn')) {
      document.getElementById('kbCloudLoadBtn').addEventListener('click', async function () {
        const msgEl = document.getElementById('kbSaveMsg');
        msgEl.textContent = '☁️ Buluttan veriler çekiliyor...';
        try {
          const ctx = await refreshCloudStatus(false);
          if (!ctx) {
            msgEl.textContent = '⚠️ Buluttan veri çekmek için önce panel.html üzerinden üye girişi yapın.';
            return;
          }
          const saved = ctx.saved || (ctx.user.user_metadata && ctx.user.user_metadata.kr_kocluk_takip_v1);
          if (!saved) {
            msgEl.textContent = 'ℹ️ Bulutta henüz kayıtlı koçluk/kazanım verisi bulunmuyor.';
            return;
          }
          if (!confirm('Buluttaki akademik alanlar yerel kayıtlarla birleştirilecek. Çakışan kayıtlar değişebilir. Devam edilsin mi?'))return;
          if (saved.profiles) saveProfiles(Object.assign({}, loadProfiles(), academicOnly(saved.profiles)));
          if (saved.kazanim) saveKazAll(Object.assign({}, loadKazAll(), saved.kazanim));
          renderKazanimUI();
          const pCnt = saved.profiles ? Object.keys(saved.profiles).length : 0;
          const kCnt = saved.kazanim ? Object.keys(saved.kazanim).length : 0;
          msgEl.textContent = '✅ Buluttan yüklendi: ' + pCnt + ' öğrenci profili ve ' + kCnt + ' kazanım takip seti güncellendi.';
        } catch (err) {
          msgEl.textContent = '⚠️ Buluttan yükleme hatası: ' + (err && err.message ? err.message : 'Bağlantı hatası');
        }
      });
    }

    refreshCloudStatus(false);

    /* 360° PDR Öğrenci Köprüsü */
    (async function populatePdr360Bridge() {
      const sel = document.getElementById('kbPdr360Select');
      if (!sel || !window.KapsaPdrStore || typeof window.KapsaPdrStore.load !== 'function') return;
      try {
        const st = await window.KapsaPdrStore.load();
        const students = (st && Array.isArray(st.students)) ? st.students : [];
        if (!students.length) {
          sel.innerHTML = '<option value="">— 360° PDR\'de henüz kayıtlı öğrenci yok —</option>';
          return;
        }
        window.__krPdr360Map = {};
        sel.innerHTML = '<option value="">— 360° PDR\'den öğrenci seçin (' + students.length + ' kayıt) —</option>' +
          students.map(function (s, idx) {
            window.__krPdr360Map[s.id] = { s: s, idx: idx };
            const extra = [s.writtenAvg != null ? 'OBP:' + s.writtenAvg : '', s.examNet != null ? s.examNet + ' net' : ''].filter(Boolean).join(' · ');
            return '<option value="' + esc(s.id) + '">' + esc((s.className || 'Genel') + ' · ' + (s.name || 'Öğrenci') + (extra ? ' (' + extra + ')' : '')) + '</option>';
          }).join('');
        sel.addEventListener('change', function () {
          const entry = window.__krPdr360Map && window.__krPdr360Map[sel.value];
          if (!entry) return;
          const s = entry.s;
          const codeEl = document.getElementById('kbCode');
          const clsEl = document.getElementById('kbClass');
          const obpEl = document.getElementById('kbObp');
          const trackEl = document.getElementById('kbTrack');
          const wantQualEl = document.getElementById('kbWantQual');
          let assignedCode = window.KRStudentCode.read(s.name);
          if (!assignedCode) {
            const digits = String(s.schoolNo || '').replace(/\D+/g, '');
            assignedCode = 'OGR-' + (digits || String(entry.idx + 1).padStart(2, '0'));
          }
          if (codeEl) codeEl.value = assignedCode;
          if (clsEl && s.className) {
            const norm = String(s.className).trim().toUpperCase();
            let matched = false;
            Array.from(clsEl.options).forEach(function (o) {
              if (o.value.toUpperCase() === norm) { clsEl.value = o.value; matched = true; }
            });
            if (!matched) {
              const opt = document.createElement('option');
              opt.value = norm; opt.textContent = 'Şube: ' + norm;
              clsEl.appendChild(opt); clsEl.value = norm;
            }
          }
          if (obpEl && s.writtenAvg != null) obpEl.value = s.writtenAvg;
          if (wantQualEl && typeof s.wantQualified === 'boolean') wantQualEl.checked = s.wantQualified;
          if (trackEl && s.className) {
            const gm = String(s.className).match(/\d+/);
            const g = gm ? parseInt(gm[0], 10) : 8;
            if (g === 8) trackEl.value = 'LGS (8. Sınıf)';
            else if (g === 12) trackEl.value = 'YKS (12. Sınıf)';
            else if (g >= 5 && g <= 11) trackEl.value = g + '. Sınıf Ara Kademe';
          }
          const msgEl = document.getElementById('kbSaveMsg');
          if (msgEl) msgEl.textContent = '✅ 360° PDR\'den aktarıldı · Anonim Kod: ' + assignedCode + (s.className ? ' (' + s.className + ')' : '');
          if (typeof renderKazanimUI === 'function') renderKazanimUI();
        });
      } catch (_) {}
    })();

    function buildOutputHtml() {
      if(!validCode(document.getElementById('kbCode').value.trim().toUpperCase()))return alert('Önce öğrenci kodunu girin.');
      const ev = evaluate();
      const code = (document.getElementById('kbCode').value || '').trim() || 'Öğrenci';
      const cls = document.getElementById('kbClass').value;
      const track = document.getElementById('kbTrack').value;
      const need='Öğretmen değerlendirmesi ve bireysel gözlem';
      const limits=['kbMinutes','kbFocus','kbPrev','kbCap'].map(id=>document.getElementById(id).value).filter(Boolean).map(Number);
      if(!limits.length||limits.some(n=>!Number.isInteger(n)||n<5||n>90))return alert('Çalışma süresini 5–90 dakika arasında girin.');
      const blockMin=Math.min(...limits);

      const weak = ev.rows.filter(function (r) { return r.isWeak; });
      const focus = weak.length ? weak : ev.rows.slice(0, 2);

      const stuTips = focus.map(function (r) {
        const g = SUBJ_GUIDE[r.subject] || { stu: 'Günlük kısa tekrar ve düzenli soru çözümü yap.' };
        return '<li><strong>' + esc(r.subject) + (r.written !== null ? ' (Yazılı: ' + r.written + ')' : '') + ':</strong> ' + esc(g.stu) + '</li>';
      }).join('');
      const parTips = focus.map(function (r) {
        const g = SUBJ_GUIDE[r.subject] || { par: 'Kıyaslama yapmadan düzenli çalışma ortamını destekleyin.' };
        return '<li><strong>' + esc(r.subject) + ':</strong> ' + esc(g.par) + '</li>';
      }).join('');

      const city = (document.getElementById('kbCity') && document.getElementById('kbCity').value) || 'İl seçilmedi';
      const dist = (document.getElementById('kbDistrict') && document.getElementById('kbDistrict').value.trim()) || 'İlçe seçilmedi';
      const wVals = ev.rows.map(function (r) { return r.written; }).filter(function (v) { return v !== null; });
      const autoObp = wVals.length ? (wVals.reduce(function (a, b) { return a + b; }, 0) / wVals.length) : null;
      const obpRaw = document.getElementById('kbObp') && document.getElementById('kbObp').value;
      const obp = obpRaw !== '' && obpRaw != null ? Number(obpRaw) : (autoObp !== null ? Number(autoObp.toFixed(1)) : 80);
      const wantQual = !!(document.getElementById('kbWantQual') && document.getElementById('kbWantQual').checked);

      let yerelText = '';
      if (obp >= 90) yerelText = city + ' / ' + dist + ' kayıt alanında en yüksek OBP’li Anadolu Liseleri (yerel yerleştirmede çok güçlü avantaj).';
      else if (obp >= 75) yerelText = city + ' / ' + dist + ' kayıt alanı Anadolu Liseleri ve Proje AİHL bandı (yazılı notlarını +8 puan artırmak üst tercihlere taşır).';
      else yerelText = city + ' / ' + dist + ' kayıt alanı Anadolu / MTAL bandı (OBP’yi 80+ seviyesine taşımak için düşük yazılı derslerine öncelik verilmeli).';

      let qualHtml = '';
      if (wantQual) {
        qualHtml='<p><a href="turkiye-lise-tercih-robotu-2026.html">İl ve programlara göre lise seçeneklerini inceleyin</a></p>';
      }

      /* Seçili / Çalışılıyor kazanımları programa dahil et */
      let kazHtml = '';
      if (kazData && kazData.grades) {
        const gr = (document.getElementById('kbKazGrade') && document.getElementById('kbKazGrade').value) || '8';
        const gObj = kazData.grades[gr];
        const map = getStudentKazMap();
        const focusKaz = [];
        let doneCnt = 0, totCnt = 0;
        if (gObj && gObj.subjects) {
          Object.keys(gObj.subjects).forEach(function (subj) {
            (gObj.subjects[subj] || []).forEach(function (txt, idx) {
              totCnt++;
              const st = map[subj + '::' + idx] || 0;
              if (st === 2) doneCnt++;
              else if (st === 1) focusKaz.push('<li><strong>' + esc(subj) + ':</strong> ' + esc(txt) + '</li>');
            });
          });
        }
        if (focusKaz.length || doneCnt > 0) {
          kazHtml = '<div style="background:#fff;border:1px solid #e4c7d8;border-radius:10px;padding:10px;margin-bottom:8px;font-size:12.5px;">' +
            '<strong style="color:#481332;">📚 ' + esc(gr) + '. Sınıf Kazanım Takibi (Tamamlanan: ' + doneCnt + '/' + totCnt + ')</strong>' +
            (focusKaz.length ? '<ul style="margin:6px 0 0;padding-left:18px;">' + focusKaz.slice(0, 10).join('') + '</ul>' : '<div style="margin-top:4px;color:#166534;">Öncelikli eksik kazanım işaretlenmedi; tamamlanan kazanımlar takip ediliyor.</div>') +
          '</div>';
        }
      }

      return '<h3 style="margin:0 0 8px;color:#481332;font-size:15.5px;">📅 ' + esc(code) + ' (' + esc(cls) + ' · ' + esc(track) + ') — Bütünleşik Çalışma Programı &amp; Kişiye Özel Yol Gösterici</h3>' +
        '<div style="font-size:12.5px;color:#2b2030;margin-bottom:8px;"><strong>Önerilen Etüt Ritmi:</strong> ' + blockMin + ' dk çalışma + 5–10 dk mola (' + esc(need) + ') · <strong>Toplam Deneme Neti:</strong> ' + ev.totalNet + ' · <strong>OBP:</strong> ' + obp + '</div>' +
        '<div style="background:#fff;border:1.5px solid #761c4c;border-radius:10px;padding:10px;margin-bottom:8px;font-size:12.5px;color:#2b2030;">' +
          '<div><strong>🏫 Yerel Yerleştirme (OBP ' + obp + ' · ' + esc(city + ' / ' + dist) + '):</strong> ' + esc(yerelText) + '</div>' +
          qualHtml +
        '</div>' +
        kazHtml +
        (function () {
          try {
            const prog = JSON.parse(localStorage.getItem('kr_okul_ders_prog_v1') || 'null');
            if (!prog) return '';
            const gunler = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma'];
            const rows = gunler.map(function (g, gi) {
              const arr = Array.isArray(prog[gi]) ? prog[gi] : [];
              if (!arr.length) return '';
              return '<tr><td style="padding:5px 7px;border:1px solid #e4c7d8;font-weight:700;">' + g + '</td><td style="padding:5px 7px;border:1px solid #e4c7d8;">' + esc(arr.join(', ')) + '</td><td style="padding:5px 7px;border:1px solid #e4c7d8;">' + esc(arr[0]) + ' (' + blockMin + ' dk Sıcak Tekrar)</td></tr>';
            }).filter(Boolean).join('');
            if (!rows) return '';
            return '<div style="background:#fff;border:1px solid #e4c7d8;border-radius:10px;padding:10px;margin-bottom:8px;font-size:12px;"><strong style="color:#481332;display:block;margin-bottom:6px;">🏫 Haftalık Okul Ders Programı &amp; Aynı Gün Tekrar Akışı</strong><table style="width:100%;border-collapse:collapse;font-size:11.8px;"><thead><tr style="background:#fdf4f8;"><th style="padding:5px 7px;border:1px solid #e4c7d8;text-align:left;">Gün</th><th style="padding:5px 7px;border:1px solid #e4c7d8;text-align:left;">Okul Dersleri</th><th style="padding:5px 7px;border:1px solid #e4c7d8;text-align:left;">Akşam 1. Blok Sıcak Tekrar</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
          } catch (_) { return ''; }
        })() +
        '<div style="background:#fff;border:1px solid #e4c7d8;border-radius:10px;padding:10px;margin-bottom:8px;font-size:12.5px;">' +
          '<strong>Haftalık Öncelikli Dağılım:</strong> Pazartesi–Cuma her gün okul dersleri aynı gün tekrar + <strong>' + focus.map(function (x) { return esc(x.subject); }).join(', ') + '</strong> ağırlıklı ' + blockMin + ' dk soru/telafi bloğu; Cumartesi genel deneme; Pazar hata defteri &amp; eksik konu telafisi.' +
        '</div>' +
        (track.indexOf('LGS') !== -1
          ? '<div style="background:#fdfaf6;border:1px solid #e2d5c3;border-radius:10px;padding:10px;margin-bottom:8px;font-size:12px;line-height:1.5;">' +
              '<strong style="color:#481332;display:block;margin-bottom:4px;">🏫 Afyonkarahisar &amp; Sandıklı Lise Hedef Bilgilendirmesi (LGS &amp; OBP)</strong>' +
              '<div><strong>• Afyonkarahisar Merkez Nitelikli (LGS Sınavlı):</strong> Süleyman Demirel Fen Lisesi, Afyon Lisesi, Kocatepe Anadolu Lisesi, Kamil Miras Anadolu Lisesi, Afyonkarahisar Sosyal Bilimler Lisesi, Gazi MTAL (Proje).</div>' +
              '<div><strong>• Sandıklı Nitelikli (LGS Sınavlı):</strong> Sandıklı Türk Telekom Fen Lisesi, Sandıklı Yunus Emre Anadolu Lisesi <em>(sınavlı kontenjanlar güncel MEB kılavuzundan teyit edilir)</em>.</div>' +
              '<div><strong>• Sandıklı OBP (Sınavsız / Yerel Yerleştirme):</strong> Sandıklı Anadolu Lisesi, Sandıklı Barbaros Anadolu Lisesi, Sandıklı Zübeyde Hanım MTAL, Sandıklı Özçınar MTAL, Sandıklı Şehit Ahmet Yumak AİHL.</div>' +
            '</div>'
          : (track.indexOf('Bursluluk') !== -1 || track.indexOf('Ara Kademe') !== -1
            ? '<div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:10px;margin-bottom:8px;font-size:12px;line-height:1.5;color:#1e3a8a;">' +
                '<strong style="display:block;margin-bottom:4px;">🏆 Ara Sınıflar · Okul Başarısı (OBP) &amp; Bursluluk (İOKBS) Hedef Notu</strong>' +
                'Yazılı notlarını 85+ bandında tutarak OBP’ni güçlendir; hafta sonu 1 adet İOKBS (80 soru / 100 dk) tarzı deneme çözerek bursluluk sınavına düzenli hazırlan.' +
              '</div>'
            : '')) +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;font-size:12.5px;">' +
          '<div style="background:#fff;border:1px solid #e4c7d8;border-radius:10px;padding:10px;"><strong style="color:#481332;">🎓 ' + esc(code) + ' İçin Kişiye Özel Öğrenci Yol Göstericisi</strong><ul style="margin:6px 0 0;padding-left:18px;">' + stuTips + '</ul></div>' +
          '<div style="background:#fff;border:1px solid #e4c7d8;border-radius:10px;padding:10px;"><strong style="color:#481332;">👨‍👩‍👧 Veliye Özel Destek Rehberi</strong><ul style="margin:6px 0 0;padding-left:18px;">' + parTips + '</ul></div>' +
        '</div>';
    }

    document.getElementById('kbBuildPlanBtn').addEventListener('click', function () {
      const out = document.getElementById('kbOutputBox');
      out.style.display = '';
      out.innerHTML = buildOutputHtml()||'';
      out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    document.getElementById('kbPrintBtn').addEventListener('click', function () {
      const html = buildOutputHtml();if(!html)return;
      const w = window.open('', '_blank', 'width=900,height=760');
      if (!w) { alert('Lütfen açılır pencere izni verin.'); return; }
      w.document.open();
      w.document.write('<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>KapsaRota Bütünleşik Çalışma Programı</title><style>@page{size:A4;margin:14mm;}body{font:12.5px/1.55 system-ui,sans-serif;color:#2b2030;}</style></head><body>' + html + '</body></html>');
      w.document.close();
      setTimeout(function () { w.focus(); w.print(); }, 250);
    });

    document.getElementById('kbDocxBtn').addEventListener('click', function () {
      const html=buildOutputHtml();if(!html)return;
      if(!window.KR_DOCX)return alert('Belge bileşeni yüklenemedi.');
      window.KR_DOCX.downloadHtmlAsDocx('kapsarota-calisma-plani.docx','Haftalık çalışma planı',html);
      logWork('Word indirme isteği oluşturuldu');
    });

    // 3) Yapılan Çalışmalar & En Son Kimle Görüşüldü (Yerel + Bulut Kayıt)
    const WORK_LOG_KEY = 'kr_son_calismalar_v1';
    function loadWorkLog() {
      try { const a = JSON.parse(localStorage.getItem(WORK_LOG_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (_) { return []; }
    }
    function logWork(actionText) {
      if(!validCode(document.getElementById('kbCode').value.trim().toUpperCase()))return alert('Önce öğrenci kodunu girin.');
      const code = (document.getElementById('kbCode').value || '').trim() || 'Öğrenci';
      const cls = document.getElementById('kbClass').value;
      const arr = loadWorkLog();
      arr.unshift({
        id: 'wl_' + Date.now(),
        module: 'Koçluk Pro',
        icon: '📝',
        student: code,
        className: cls,
        summary: cls + ' · ' + code + ' — ' + actionText,
        href: 'profesyonel-egitim-koclugu.html',
        at: new Date().toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
      });
      try{writeChecked(WORK_LOG_KEY,arr.slice(0,30))}catch(e){return alert('Günlük kaydedilemedi. Yeniden deneyin.')}
      renderWorkLog();return true;
    }

    const logBox = document.createElement('div');
    logBox.id = 'kbWorkLogBox';
    logBox.style.cssText = 'margin-top:14px;padding:12px 14px;background:#fff;border:1px solid #e8dce4;border-radius:12px;';
    logBox.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
        '<strong style="color:#481332;font-size:13.5px;">🔔 Son Yapılan Çalışmalar &amp; Akademik Çalışmalar (Yalnız cihazda)</strong>' +
        '<a href="ogrenci-arsivi.html" style="font-size:12px;font-weight:700;color:#761c4c;text-decoration:underline;">☁️ Bulut Arşivine Kaydet / Aç →</a>' +
      '</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">' +
        '<input id="kbMeetNote" placeholder="Yalnız akademik işlem. Görüşme içeriği yazmayın." style="flex:1;min-width:200px;padding:7px 9px;border:1px solid #d9c3d1;border-radius:8px;font-size:12.5px;" />' +
        '<button type="button" id="kbLogMeetBtn" style="padding:7px 12px;border-radius:8px;border:none;background:#761c4c;color:#fff;font-size:12.5px;font-weight:700;cursor:pointer;">+ Çalışmayı Kaydet</button>' +
      '</div>' +
      '<div id="kbWorkLogList" style="font-size:12.5px;color:#5c5161;"></div>';
    sec.appendChild(logBox);

    function renderWorkLog() {
      const list = loadWorkLog().slice(0, 6);
      const el = document.getElementById('kbWorkLogList');
      if (!list.length) {
        el.innerHTML = 'Henüz kayıtlı çalışma yok. Program oluşturduğunuzda veya görüşme eklediğinizde burada görünür.';
        return;
      }
      el.innerHTML = list.map(function (it) {
        return '<div style="padding:5px 0;border-bottom:1px solid #f5ebf1;display:flex;justify-content:space-between;gap:8px;">' +
          '<span>' + esc((it.icon || '📌') + ' ' + it.summary) + '</span>' +
          '<span style="color:#761c4c;font-weight:700;white-space:nowrap;">' + esc(it.at || '') + '</span>' +
        '</div>';
      }).join('');
    }
    renderWorkLog();

    document.getElementById('kbLogMeetBtn').addEventListener('click', function () {
      const note = (document.getElementById('kbMeetNote').value || '').trim();
      if (!note) return;
      if(!logWork(note))return;
      document.getElementById('kbMeetNote').value = '';
    });

    // 4) Sayfanın En Altında Sabit "Programı Yazdır" Çubuğu
    const bottomPrintBar = document.createElement('div');
    bottomPrintBar.id = 'kbBottomPrintBar';
    bottomPrintBar.style.cssText = 'margin:16px 0 8px;padding:14px 18px;border-radius:14px;background:linear-gradient(135deg,#481332,#761c4c);color:#fff;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;';
    bottomPrintBar.innerHTML =
      '<div><strong style="font-size:14.5px;display:block;">🖨️ Çalışma Programını Yazdır veya İndir</strong><span style="font-size:12px;opacity:.92;">Tüm düzenlemeler bittiğinde tek tıkla A4 çıktı alın veya Word (.docx) indirin.</span></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
        '<button type="button" id="kbFooterPrintBtn" style="padding:9px 16px;border-radius:9px;border:none;background:#fff;color:#481332;font-size:13px;font-weight:800;cursor:pointer;">🖨️ Programı Yazdır / PDF</button>' +
        '<button type="button" id="kbFooterDocxBtn" style="padding:9px 14px;border-radius:9px;border:1px solid rgba(255,255,255,.5);background:rgba(255,255,255,.15);color:#fff;font-size:13px;font-weight:700;cursor:pointer;">📄 Word (.docx) İndir</button>' +
      '</div>';
    main.appendChild(bottomPrintBar);

    document.getElementById('kbFooterPrintBtn').addEventListener('click', function () {
      document.getElementById('kbPrintBtn').click();

    });
    document.getElementById('kbFooterDocxBtn').addEventListener('click', function () {
      document.getElementById('kbDocxBtn').click();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})(window);