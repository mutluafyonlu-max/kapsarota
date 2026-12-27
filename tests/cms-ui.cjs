const {JSDOM}=require('jsdom'),fs=require('fs'),assert=require('assert/strict');
const read=n=>fs.readFileSync(n+'.html','utf8');
(async()=>{
 const a=read('admin'),p=read('panel');
 const w=new JSDOM(a+p,{runScripts:'outside-only'}).window;
 w.$=id=>w.document.getElementById(id);
 w.formatBytes=String;w.cmsBusy=false;w.URL.createObjectURL=()=>'blob:test';w.URL.revokeObjectURL=()=>{};
 w.eval(a.slice(a.indexOf('let previewURL;'),a.indexOf("$('cmsCancelEdit').onclick=")));
 const input=w.$('cmsFile');
 Object.defineProperty(input,'files',{writable:true,value:[]});
 for(const [name,type,tag] of [['a.png','image/png','img'],['a.pdf','application/pdf','iframe'],['a.pptx','application/octet-stream',null]]){
 w.$('krDrop').ondrop({preventDefault(){},dataTransfer:{files:[{name,type,size:32}]}});
 assert.equal(w.$('krPreview').firstElementChild?.localName||null,tag);
 }
 const ticks=[];
 const query={select(){return this},eq(){return this},lte(){return this},order(){return this},limit(){return {data:[{title:'Test',file_path:'file.pdf'}]}}};
 w.client={from:()=>query,rpc:(_,v)=>ticks.push(v.is_download),storage:{from:()=>({download:()=>({data:{}})})}};
 w.verifiedUid='test';w.authGeneration=1;w.HTMLAnchorElement.prototype.click=()=>{};
 w.eval(p.slice(p.indexOf('var countedPanel;'),p.indexOf('function showWelcomeUpdates(){'))+';openDocs();openDocs()');
 const box=w.$('memberDocs');box.open=true;await box.ontoggle();
 await w.$('docRows').querySelector('button').onclick();
 assert.deepEqual(ticks,[false,true]);w.close();
})().catch(e=>{console.error(e);process.exit(1)});
