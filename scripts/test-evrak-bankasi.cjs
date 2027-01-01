const assert=require('node:assert/strict'),fs=require('fs');
class Field{
 focus(){} scrollIntoView(){}
 constructor(){this.options=[];this.selectedIndex=0}
 add(o){this.options.push(o)}
 replaceChildren(...a){this.options=a;this.selectedIndex=0}
 click(){if(!this.disabled)this.onclick()}
 get value(){return this.options[this.selectedIndex]?.value??this.v??''}
 set value(v){this.v=v}
}
const nodes={},document={getElementById:k=>nodes[k]??=new Field(),createElement:tag=>({get outerHTML(){return '<'+tag+'>'+this.textContent.replaceAll('<','&lt;')+'</'+tag+'>'}})};
class Option{constructor(text,v){this.text=text;this.value=String(v??text)}}
const confirm=()=>false,window={KR_DOCX:{downloadHtmlAsDocx:(f,t,h)=>word=h,exportPdf:(t,h)=>pdf=h}};let word,pdf;
document.getElementById('deType').options=['Öğrenci','Veli','5395'].map(x=>new Option(x));
eval(fs.readFileSync('kr-evrak-bankasi.js','utf8'));
const {deType:t,deTopic:s,deStage:g,deMake:m,deText:a}=nodes;
assert.equal(nodes.deCase.options.length,100);
for(let i=0;i<100;i++){
 nodes.deFind.value=String(i+1);nodes.deFind.oninput();assert.equal(nodes.deCase.options.length,1);
 nodes.deExample.click();assert(nodes.deText.value.includes('Öğrenci —')&&!nodes.deText.value.includes('undefined'));
 nodes.deBlank.click();assert(!nodes.deText.value.includes('Öğrenci —')&&nodes.deText.value.includes('İZLEM FORMU'));
}
nodes.deFind.value='olmayanörnek';nodes.deFind.oninput();assert(nodes.deBlank.disabled);
console.log('100 OK');
const set=new Set();
for(let i=0;i<3;i++){
 t.selectedIndex=i;t.onchange();
 for(let j=0;j<(i===2?1:25);j++)for(let k=0;k<g.options.length;k++){
 s.selectedIndex=j;g.selectedIndex=k;m.click();assert(!a.value.includes('undefined'));set.add(a.value)
 }}
assert.equal(set.size,154);
a.value='<script>deneme';a.oninput();m.click();assert.equal(a.value,'<script>deneme');
nodes.deWord.click();nodes.dePdf.click();assert.equal(word,pdf);assert(word.includes('&lt;script>')&&!word.includes('Kurgusal'));console.log('154 OK');