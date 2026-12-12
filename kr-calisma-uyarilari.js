/* Shared, browser-local academic guidance. No network or cross-profile lookup. */
(function(root){
  'use strict';
  const fmt = n => Number(n).toLocaleString('tr-TR', { maximumFractionDigits: 2 });
  const clean = (value, size = 60) => typeof value === 'string' ? value.trim().slice(0, size) : '';
  const key = name => clean(name).toLocaleLowerCase('tr-TR').normalize('NFC').replace(/\s+/g, ' ');
  function number(value, low, high) {
    if ((typeof value !== 'number' && typeof value !== 'string') || String(value).trim() === '') return null;
    const n = Number(String(value).replace(',', '.'));
    return Number.isFinite(n) && n >= low && n <= high ? n : null;
  }
  function normalize(value) {
    const rows = new Map();
    for (const raw of Array.isArray(value) ? value : []) {
      const subject = clean(raw?.subject);
      const grade = number(raw?.grade, 0, 100);
      const net = number(raw?.net, -180, 180);
      let total = number(raw?.total, 1, 180);
      if (total !== null && (!Number.isInteger(total) || (net !== null && Math.abs(net) > total))) total = null;
      const goal = number(raw?.goal, 0, total ?? 180);
      if (subject && (grade !== null || net !== null)) rows.set(key(subject), { subject, grade, net, total, goal });
    }
    return [...rows.values()].slice(0, 40);
  }
  function analyze(raw) {
    const rows = normalize(raw), alerts = [];
    for (const {subject, grade, net, total, goal} of rows) {
      const written = grade !== null && grade < 60;
      const limit = goal ?? (total === null ? null : total / 2);
      const exam = net !== null && limit !== null && net < limit;
      if (!written && !exam) continue;
      const cause = [
        written ? 'yazılı ' + fmt(grade) + '/100 (planlama eşiği 60)' : '',
        exam ? 'deneme ' + fmt(net) + ' net (' + (goal !== null ? 'hedef ' + fmt(goal) : fmt(total) + ' soruda öneri eşiği ' + fmt(limit)) + ')' : ''
      ].filter(Boolean).join('; ');
      const action = written && exam ? 'Önce konu tekrarı ve açık uçlu örnek, ardından kısa süreli branş denemesi ve yanlış analizi.'
        : written ? 'Yazılıda eksik kalan konuyu tekrar et, ardından birkaç açık uçlu soruyla kontrol et.'
        : 'Kısa branş denemesi çöz; yanlışları konu, işlem, soru okuma ve süre olarak ayır.';
      const severity = (written ? (60 - grade) / 60 : 0) + (exam ? (limit - net) / Math.max(1, goal !== null ? limit : total) : 0);
      alerts.push({subject, written, exam, cause, action, severity});
    }
    alerts.sort((a,b) => Number(b.written && b.exam) - Number(a.written && a.exam) || b.severity - a.severity || a.subject.localeCompare(b.subject,'tr'));
    const missingScale = rows.some(row => row.net !== null && row.total === null && row.goal === null);
    const message = !rows.length ? 'Yazılı veya deneme sonucu girilmedi; düşük performans varsayılmadı.'
      : alerts.length ? '' : 'Girilen ve karşılaştırılabilen sonuçlarda ek öncelik uyarısı yok.';
    return {alerts,message,missingScale};
  }
  function lines(data) {
    return [data.message, ...data.alerts.map(a => a.subject + ': ' + a.cause + '. ' + a.action),
      data.missingScale ? 'Bazı deneme netlerinde soru sayısı veya hedef net yok; bu kayıtlar düşük net olarak sınıflandırılmadı.' : ''].filter(Boolean);
  }
  function merge(raw,item){ return normalize(normalize(raw).filter(r=>key(r.subject)!==key(item.subject)).concat(item)); }
  function warnings(target, data) {
    const d = target.ownerDocument;
    target.replaceChildren(...lines(data).map(text => {
      const p = d.createElement('p'); p.textContent = text; return p;
    }));
  }
  function mount(target, initial, onChange, options = {}) {
    const d=target.ownerDocument;
    let rows=normalize(initial);
    target.innerHTML = `<details data-score-editor><summary>Ders bazında yazılı ve deneme sonuçları</summary>
      <p>Son sonucu girin. Yazılıda 60'ın altı, denemede hedefin altı öncelik önerir. Hedef yoksa branş soru sayısının yarısı kullanılır. Bu eşikler resmî başarı ölçütü değildir.</p>
      <div class="kr-score-fields" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,130px),1fr));gap:.5rem">
        <label>Ders<input data-score="subject" maxlength="60" autocomplete="off" placeholder="Matematik" style="width:100%"></label>
        <label>Son yazılı (0–100)<input data-score="grade" type="number" min="0" max="100" step=".01" style="width:100%"></label>
        <label>Son branş neti<input data-score="net" type="number" min="-180" max="180" step=".01" style="width:100%"></label>
        <label>Branş soru sayısı<input data-score="total" type="number" min="1" max="180" step="1" style="width:100%"></label>
        <label>Hedef net (isteğe bağlı)<input data-score="goal" type="number" min="0" max="180" step=".01" style="width:100%"></label>
      </div>
      <button type="button" data-score-save>Sonucu kaydet / güncelle</button>
      <p role="status" data-score-status></p><div data-score-list></div>
    </details>`;
    const fields = Object.fromEntries([...target.querySelectorAll('[data-score]')].map(e=>[e.dataset.score,e]));
    const status=target.querySelector('[data-score-status]');
    const list=target.querySelector('[data-score-list]');
    const details=target.querySelector('details');
    details.open=Boolean(options.open);
    let change=0;
    function render(){
      list.replaceChildren();
      for(const row of rows){
        const line=d.createElement('p'), name=d.createElement('strong');
        name.textContent=row.subject+': ';
        line.append(name,d.createTextNode([row.grade===null?'':fmt(row.grade)+'/100 yazılı',row.net===null?'':fmt(row.net)+' net'+(row.total===null?'':' / '+fmt(row.total)+' soru'),row.goal===null?'':'hedef '+fmt(row.goal)].filter(Boolean).join(' · ')+' '));
        for(const [label,action] of [['Düzenle',()=>{for(const [k,input] of Object.entries(fields)) input.value=row[k]??'';fields.subject.focus();}],['Kaldır',()=>persist(rows.filter(x=>key(x.subject)!==key(row.subject)),'Sonuç kaldırıldı.')]]){
          const b=d.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-label',row.subject+' sonucunu '+label.toLocaleLowerCase('tr'));b.addEventListener('click',action);line.append(b);
        }
        list.append(line);
      }
    }
    async function persist(next,msg){
      const seq=++change, previous=rows;
      rows=next;render();
      try{if(await onChange(next)===false)throw Error('storage');if(seq===change)status.textContent=msg;}
      catch(_){if(seq===change){rows=previous;render();status.textContent='Sonuç kaydedilemedi.';}}
    }
    target.querySelector('[data-score-save]').addEventListener('click',()=>{
      if(!clean(fields.subject.value)){status.textContent='Ders adını yazın.';return;}
      for(const input of Object.values(fields))if(!input.checkValidity()){input.reportValidity();return;}
      const raw=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value]));
      if(raw.grade===''&&raw.net===''){status.textContent='Yazılı notu veya branş neti girin.';return;}
      if(raw.total!==''&&((raw.net!==''&&Math.abs(+raw.net)>+raw.total)||(raw.goal!==''&&+raw.goal>+raw.total))){status.textContent='Net veya hedef branş soru sayısını aşamaz.';return;}
      if(rows.length>=40&&!rows.some(row=>key(row.subject)===key(raw.subject))){status.textContent='En fazla 40 ders kaydedilebilir.';return;}
      if(options.keepMissing){
        const old=rows.find(r=>key(r.subject)===key(raw.subject));
        if(old)for(const n of ['net','total','goal','grade'])if(raw[n]==='')raw[n]=old[n];
        if(raw.total!=null&&raw.total!==''&&(Math.abs(+raw.net)>+raw.total||+raw.goal>+raw.total)){status.textContent='Önceki net ve soru sayısını kontrol edin.';return;}
      }
      persist(merge(rows,raw),'Sonuç kaydedildi; öneriler güncellendi.');
      for(const v of Object.values(fields))v.value='';
    });
    render();
  }
  const api={key,normalize,analyze,lines,warnings,mount};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.KR_CALISMA_UYARILARI=api;
})(typeof window==='undefined'?globalThis:window);
