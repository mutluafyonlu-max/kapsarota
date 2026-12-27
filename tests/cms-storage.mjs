import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync('admin.html','utf8');
const source=html.slice(html.indexOf('async function cmsApi'),html.indexOf('function renderCmsList'));
const old='docs/'+ 'a'.repeat(36)+'-old.pdf';
const file='docs/'+ 'b'.repeat(36)+'-new.pdf';
async function run(status,refs=[],storage=200,id='1'){
  const calls=[];
  const ctx=vm.createContext({
    cmsItems:[{id:'1',file_path:old}],session:()=>({access_token:'fake'}),
    $:()=>({hidden:false}),PUBLIC_KEY:'fake',URL_BASE:'',CMS_TABLE:'/table',BUCKET:'test',
    fetch:async(url,{method})=>{
      calls.push([method,url]);
      if(method==='GET')return Response.json(refs);
      if(method==='DELETE')return new Response('',{status:storage});
      if(!status)throw Error('offline');
      return Response.json(status===201?[]:[{}],{status});
    }
  });
  vm.runInContext(source,ctx);
  const msg=await ctx.saveCmsRecord(id,{file_path:file}).catch(e=>e.message);
  return {calls,msg};
}
const ok=await run(200);
assert.ok(ok.calls[0][1].includes('file_path=eq.'+encodeURIComponent(old)));
assert.deepEqual(ok.calls.at(-1),['DELETE','/storage/v1/object/test/'+old]);
assert.equal((await run(200,[{}])).calls.length,2);
assert.match((await run(200,[],403)).msg,/doğrulanamadı/);
for(const status of [0,403,500])assert.equal((await run(status)).calls.length,1);
for(const status of [400,409,201])assert.deepEqual((await run(status)).calls.at(-1),['DELETE','/storage/v1/object/test/'+file]);
assert.equal((await run(200,[],200,'')).calls.length,1);
console.log('CMS storage checks passed');

const uploads=[];
const env=vm.createContext({session:()=>({access_token:'fake'}),crypto,URL_BASE:'',BUCKET:'test',PUBLIC_KEY:'fake',
  fetch:async(url,opts)=>{uploads.push(opts.headers['Content-Type']);return {ok:true}}});
vm.runInContext(html.slice(html.indexOf('function sanitizeFileName'),html.indexOf('function formatBytes'))+source,env);
const upload=(name,bytes,type='')=>env.uploadCmsFile(new File([Uint8Array.from(bytes)],name,{type}),'docs');
for(const [ext,header] of Object.entries({ppt:[208,207,17,224,161,177,26,225],pptx:[80,75,3,4],jpg:[255,216,255],jpeg:[255,216,255],png:[137,80,78,71,13,10,26,10],webp:[82,73,70,70,0,0,0,0,87,69,66,80]})){
  const result=await upload('test.'+ext.toUpperCase(),header);
  assert.equal(result.file_mime,uploads.at(-1));
  await assert.rejects(upload('test.'+ext,[1,2,3]));
}
await assert.rejects(upload('x.svg',[1]));
await assert.rejects(upload('x.png',[]));
await assert.rejects(upload('x.jpg',[255,216,255],'image/png'));
await assert.rejects(env.uploadCmsFile({name:'x.pdf',size:20971521},'docs'));
assert.equal(uploads.length,6);
console.log('CMS upload filters passed');
