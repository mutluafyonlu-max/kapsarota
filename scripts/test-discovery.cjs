// Run from the repository root with jsdom 26. Only local, synthetic inputs are used.
const {JSDOM, ResourceLoader, VirtualConsole}=require('jsdom');
const fs=require('node:fs'),assert=require('node:assert/strict');
const root='https://kapsarota.test';
class Local extends ResourceLoader {
  fetch(url){
    const u=new URL(url);
    if(u.origin!==root)return null;
    try{return Promise.resolve(fs.readFileSync('.'+u.pathname));}catch{return null;}
  }
}
const tick=()=>new Promise(r=>setTimeout(r,40));
async function check(path,run){
  const errors=[],requests=[],v=new VirtualConsole();
  v.on('jsdomError',e=>{if(e.type!=='not implemented' && e.type!=='css parsing')errors.push(String(e.detail?.stack||e));});
  const {window:w}=new JSDOM(fs.readFileSync(path.split('#')[0],'utf8'),{
    url:root+'/'+path,virtualConsole:v,resources:new Local(),runScripts:'dangerously',
    beforeParse(w){
      w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};
      w.URL.createObjectURL=()=> 'blob:synthetic';w.URL.revokeObjectURL=()=>{};
      w.matchMedia=()=>({matches:false,addEventListener(){},addListener(){}});
      w.confirm=()=>true;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
      w.fetch=async href=>{
        const u=new URL(href,root);
        requests.push(u.href);
        if(u.origin!==root||!fs.existsSync('.'+u.pathname))return new Response('{}',{status:404});
        return new Response(fs.readFileSync('.'+u.pathname));
      };
      Object.defineProperty(w.navigator,'clipboard',{value:{writeText:async text=>{w.copied=text;}}});
    }
  });
  try{
    await new Promise(r=>w.addEventListener('load',r,{once:true}));await tick();
    const $=id=>w.document.getElementById(id),set=(id,value,type='change')=>{
      $(id).value=value;$(id).dispatchEvent(new w.Event(type,{bubbles:true}));
    };
    await run(w,$,set,requests);
    assert.deepEqual(errors,[]);
    console.log('PASS',path);
  }finally{w.close();}
}
async function main(){
  await check('index.html',async(w,$,set,req)=>{
    const role=$('roleButtons').querySelector('button[value="1"]');
    role.click();assert.ok($('kr-personal').children.length);
    $('kr-find').focus();await tick();
    for(const [q,goal] of [['ara rapor','#ara'],['uc aylik','#udr'],['plan 3','#plan3'],['bep pro','bep-pro.html'],['duygu duzenleme','#duygu'],['afyonkarahisar','il/afyonkarahisar-universiteleri.html'],['donem sonu','donem-sonu-asistani.html']]){
      set('kr-find',q,'input');
      assert.ok($('kr-hits').firstChild?.href.endsWith(goal),q+' → '+$('kr-hits').firstChild?.href);
    }
    assert.equal(req.filter(s=>s===root+'/site-haritasi.html').length,1);
    set('kr-find','<qwertyyq>','input');assert.equal($('kr-hits').childElementCount,0);
    $('kr-find').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
    assert.equal($('kr-find').value,'');assert.equal($('kr-hits').hidden,true);
  });
  await check('site-haritasi.html',async(w,$)=>{
    const pdf=w.document.querySelectorAll('li[data-search] a[href$=".pdf"]').length;
    const total=w.document.querySelectorAll('li[data-search] a').length;
    assert.equal($('dirTotal').textContent,(total-pdf)+' sayfa · '+pdf+' PDF');
  });
  await check('donem-sonu-asistani.html#bep',async(w,$,set)=>{
    assert.match($('role').textContent,/BEP/);
    for(const a of w.document.querySelectorAll('nav a')){
      w.location.hash=a.hash;await tick();
      for(const link of $('list').querySelectorAll('a'))assert.ok(fs.existsSync('.'+link.pathname));
    }
    const first=$('list').querySelector('input');
    first.click();assert.equal($('n').textContent,'1 / 5');
    $('todo').click();assert.ok(first.closest('li').hidden);
    set('period','2');assert.equal($('n').textContent,'0 / 5');
    set('period','1');assert.equal($('n').textContent,'1 / 5');
    w.location.hash='#pdr';await tick();assert.equal($('n').textContent,'0 / 5');
    w.location.hash='#bep';await tick();assert.equal($('n').textContent,'1 / 5');
    $('reset').click();assert.equal($('n').textContent,'0 / 5');
  });
  await check('rehberlik-ve-egitim-atolyeleri.html',async(w,$,set)=>{
    for(const b of w.document.querySelectorAll('[data-msg]')){
      b.click();await tick();assert.ok(w.copied.endsWith('.pdf'));assert.ok(fs.existsSync('.'+new URL(w.copied.split(' ').at(-1)).pathname));
    }
    assert.ok($('plan7').hidden);$('demo').click();
    assert.equal($('weekList').children.length,7);assert.match($('focusReport').textContent,/Matematik/);
    set('mistake','time');assert.match($('weekList').textContent,/süre tutmadan/);
    set('weakLesson','0');set('focusTopic','Paragrafta anlam');set('schoolGoal','Fen lisesi');
    assert.match($('focusReport').textContent,/Fen lisesi · Türkçe · Paragrafta anlam/);
    $('demo').click();assert.ok($('plan7').hidden);
    const inputs=[...$('scores').querySelectorAll('input')];
    inputs.forEach((el,i)=>{el.value=i%2 ? '0' : '5';el.dispatchEvent(new w.Event('input'));});
    inputs[0].value='0';set('weakLesson','-1');$('add').click();
    assert.match($('focusReport').textContent,/Türkçe · .*0,00 net/);
    assert.equal($('remember').checked,false);
    assert.equal(w.localStorage.getItem('kr.okul.atolye.lgs.v1'),null);
  });
  await check('danismanlik-tedbiri-formlari.html#ara',async(w,$,set)=>{
    assert.equal($('ara').getAttribute('aria-pressed'),'true');
    assert.equal($('araControls').hidden,false);
    assert.equal($('aRiskTrend').value,'');
    assert.ok($('modeHeading').compareDocumentPosition($('krTedbirSahaHub'))&w.Node.DOCUMENT_POSITION_FOLLOWING);
    $('zarf').click();$('docBox').value='ESKİ BELGE';
    $('ara').click();
    set('aWork','Kurgusal çalışma 312','input');
    const preview=$('richPreviewWrap').innerHTML;
    let doc,print;
    const mk=w.KR_DOCX.buildDocxUint8Array;
    w.KR_DOCX.downloadHtmlAsDocx=(...a)=>doc=a;
    w.KR_DOCX.exportPdf=(...a)=>print=a;
    $('dlWordBtn').click();$('printPdfBtn').click();$('copyBtn').click();await tick();
    assert.equal(doc[0],'KapsaRota-5395-ARA.docx');
    assert.equal(doc[2],print[1]);
    for(const output of [preview,doc[2],print[1],w.copied]){
      assert.match(output,/Kurgusal çalışma 312/);assert.doesNotMatch(output,/ESKİ BELGE/);
    }
    assert.ok(mk(doc[1],doc[2]).length>2000);
    set('aChildSess','-1','input');doc=null;$('dlWordBtn').click();assert.equal(doc,null);
    w.location.hash='#udr';await tick();assert.equal($('udrControls').hidden,false);
    w.location.hash='#plan3';await tick();assert.equal($('plan3Controls').hidden,false);
  });
}
main().catch(error=>{console.error(error);process.exitCode=1;});
