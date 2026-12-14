const fs = require('node:fs');
const assert = require('node:assert/strict');
const {JSDOM, ResourceLoader, VirtualConsole} = require('jsdom');
const root = 'https://pdr-fixture.test';
const wait = async (predicate) => {
  for (let i=0;i<100;i++) {
    if (await predicate()) return;
    await new Promise(r => setTimeout(r, 15));
  }
  assert.fail('Expected UI state did not arrive');
};
class Local extends ResourceLoader {
  fetch(url) {
    const u = new URL(url);
    if (u.origin !== root) return null;
    try { return Promise.resolve(fs.readFileSync('.' + u.pathname)); } catch { return null; }
  }
}
const json = x => JSON.parse(JSON.stringify(x));
let metadata = {kr_pdr360_hub_v1: {recentOps: [{label: 'legacy-not-a-backup'}]}};
let updates = 0, commit = true, deny = false;
async function open() {
  const errors = [];
  const console = new VirtualConsole();
  console.on('jsdomError', e => { if (!/not implemented/i.test(e.message)) errors.push(e); });
  const {window:w} = new JSDOM(fs.readFileSync('pdr-ogrenci-merkezi.html','utf8'), {
    url: root + '/pdr-ogrenci-merkezi.html', resources: new Local(), runScripts: 'dangerously', virtualConsole: console,
    beforeParse(w) {
      w.TextEncoder = TextEncoder;
      w.scrollTo = () => {};
      w.HTMLElement.prototype.scrollIntoView = () => {};
      w.confirm = () => !deny;
      w.fetch = async url => new Response(fs.readFileSync('.' + new URL(url,root).pathname));
      w.__krPdrSb = {auth: {
        getUser: async () => ({data:{user:{id:'fixture',email_confirmed_at:'2026-12-14T00:00:00Z',user_metadata:json(metadata)}}}),
        updateUser: async ({data}) => { updates++; if (commit) metadata={...metadata,...json(data)}; return {}; }
      }};
    }
  });
  await wait(() => w.document.getElementById('krPdrCloudSaveBtn'));
  await wait(() => w.KapsaPdrStore && w.KapsaPdrCloud);
  return {w, errors, $:id=>w.document.getElementById(id)};
}
(async () => {
  const page = await open();
  const {w,$} = page;
  const status = () => $('krPdrCloudState').textContent;
  $('krPdrCloudLoadBtn').click();
  await wait(() => status().includes('Eski işlem geçmişi'));
  assert.equal((await w.KapsaPdrStore.load()).students.length, 0);
  $('mName').value = 'ÖĞR-01';
  $('mClass').value = '8/A';
  $('mNo').value = '998877';
  $('mRiskText').value = 'PRIVATE_RISK';
  $('mParentContact').value = 'PRIVATE_CONTACT';
  $('mWrittenAvg').value = '72.5';
  $('mExamNet').value = '0';
  w.document.querySelector('.m-subj-grade[data-subj="Matematik"]').value = '52';
  $('singleStudentForm').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
  await wait(async () => (await w.KapsaPdrStore.load()).students.length === 1 &&
    $('mName').value === '');
  let example = (await w.KapsaPdrStore.load()).students[0];
  assert.equal(example.writtenAvg, 72.5);
  assert.equal(example.examNet, 0);
  assert.deepEqual(json(example.academicScores),[{subject:'Matematik',grade:52}]);
  await w.KapsaPdrStore.updateStudent(example.id,{parentContact:'PRIVATE_CONTACT',pdrNote:'PRIVATE_NOTE'});
  await w.KapsaPdrStore.upsertStudents([{name:'Named Fixture',className:'7/A',writtenAvg:85}]);
  assert.throws(()=>w.KapsaPdrCloud.prepare([{name:'Named Fixture'}]),/örnek kayıt yok/);
  assert.throws(() => w.KapsaPdrCloud.prepare(Array.from({length:100},(_,i)=>({
    name:'TEST-'+(100+i),grade:7,writtenAvg:80
  }))), /boyut sınırını aşıyor/);
  deny=true;
  $('krPdrCloudSaveBtn').click();
  await wait(() => status().includes('iptal'));
  assert.equal(updates,0);
  deny=false;
  $('krPdrCloudSaveBtn').click();
  await wait(() => status().includes('kaydedildi ve doğrulandı'));
  assert.equal(updates,1);
  const snapshot = metadata[w.KapsaPdrCloud.KEY];
  assert.deepEqual(snapshot.students,[{code:'ÖĞR-01',grade:8,academicScores:[{subject:'Matematik',grade:52}],writtenAvg:72.5,examNet:0}]);
  assert.doesNotMatch(JSON.stringify(snapshot), /PRIVATE|Named Fixture|998877|8\/A|recentOps/);
  assert.match(status(), /1 kayıt cihazda kalır/);
  const fresh = await open();
  assert.equal((await fresh.w.KapsaPdrStore.load()).students.length,0);
  fresh.$('krPdrCloudLoadBtn').click();
  await wait(() => fresh.$('krPdrCloudState').textContent.includes('1 kayıt geri yüklendi'));
  example=(await fresh.w.KapsaPdrStore.load()).students[0];
  assert.equal(example.name,'ÖĞR-01');
  assert.equal(example.examNet,0);
  assert.equal(example.academicScores[0].grade,52);
  await fresh.w.KapsaPdrStore.updateStudent(example.id,{examNet:44});
  fresh.$('krPdrCloudLoadBtn').click();
  await wait(() => fresh.$('krPdrCloudState').textContent.includes('1 mevcut kayıt korundu'));
  assert.equal((await fresh.w.KapsaPdrStore.load()).students[0].examNet,44);
  commit=false;
  await fresh.w.KapsaPdrStore.updateStudent(example.id,{examNet:42});
  fresh.$('krPdrCloudSaveBtn').click();
  await wait(() => fresh.$('krPdrCloudState').textContent.includes('doğrulanamadı'));
  assert.deepEqual(page.errors,[]);
  assert.deepEqual(fresh.errors,[]);
  w.close(); fresh.w.close();
  console.log('PDR manual save, explicit opt-in, payload minimization, remote read-back and fresh-device restore passed.');
})().catch(e=>{console.error(e);process.exit(1);});
