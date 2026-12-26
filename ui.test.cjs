'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
class Element{
 constructor(tag){this.tagName=tag;this.children=[];this.value='';this.checked=false;this.disabled=false;this.handlers={};this.textContent='';this.attrs={};}
 append(...e){for(const x of e){x.parent=this;this.children.push(x);}}
 replaceChildren(){this.children=[];}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);}
 setAttribute(k,v){this.attrs[k]=v;}
 addEventListener(e,f){this.handlers[e]=f;}
 click(){if(!this.disabled&&this.handlers.click)this.handlers.click();}
 input(v){this.value=v;this.handlers.input?.();}
 focus(){} select(){}
}
function mount(){
 const html=fs.readFileSync(__dirname+'/index.html','utf8');
 const elements=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element('fixture')]));
 const body=new Element('body'),downloads=[];
 const doc={getElementById:id=>elements[id],createElement:tag=>{const el=new Element(tag);if(tag==='a')el.click=()=>downloads.push(el.download);return el;},body};
 const ctx={document:doc,Blob,URL:{createObjectURL:()=> 'blob:local-only',revokeObjectURL:()=>{}},setTimeout:fn=>fn(),navigator:{clipboard:{writeText:async()=>{}}}};
 vm.createContext(ctx);
 for(const script of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(script[1],ctx);
 return {e:elements,downloads};
}
function nestedText(el){return [el.textContent,...el.children.map(nestedText)].join(' ')}
test('actual inline HTML initial state and synthetic example',()=>{let {e}=mount();assert(e['download-code'].disabled);e.example.click();assert.equal(e.verdict.textContent,'Fixtures match expectations');assert.match(nestedText(e.findings),/Changed response — BLOCKED/);assert.match(nestedText(e.findings),/\/records\/0\/amount · TYPE/);assert.equal(e['download-code'].disabled,false);assert.match(e.code.value,/\$input\.all\(\)/)});
test('export gating, privacy checkbox, downloads and changed expectation',()=>{const {e,downloads}=mount();e.example.click();e['download-code'].click();assert.deepEqual(downloads,['n8n-contract-guard.js']);e['download-fixtures'].click();assert.match(e.message.textContent,/Confirm/);e['confirm-redacted'].checked=true;e['download-fixtures'].click();assert.deepEqual(downloads,['n8n-contract-guard.js','contract-fixtures.json']);e.changed.input(e.baseline.value);assert(e['download-code'].disabled);assert.equal(e['confirm-redacted'].checked,false);e.run.click();assert.equal(e.verdict.textContent,'Review required');e.expect.input('pass');e.run.click();assert.equal(e.verdict.textContent,'Fixtures match expectations');});
test('discovery selection and malformed JSON block',()=>{const {e}=mount();e.baseline.input('{"<img src=x onerror=alert(1)>":false}');e.changed.input('{"<img src=x onerror=alert(1)>":0}');e.expect.input('block');e.discover.click();assert.equal(e.rules.children.length,0);e.suggestions.children.find(x=>x.textContent.includes('onerror')).click();assert.equal(e.rules.children.length,1);e.run.click();assert.equal(e.verdict.textContent,'Fixtures match expectations');assert.match(nestedText(e.findings),/onerror/);e.baseline.input('invalid');e.run.click();assert(e['download-code'].disabled);assert.match(e.message.textContent,/valid JSON/);});
test('clear removes fixture, rules and generated content',()=>{const {e}=mount();e.example.click();e['confirm-redacted'].checked=true;e.clear.click();assert.equal(e.baseline.value,'');assert.equal(e.changed.value,'');assert.equal(e.rules.children.length,0);assert.equal(e.suggestions.children.length,0);assert.equal(e.code.value,'');assert(e['download-code'].disabled);assert.equal(e['confirm-redacted'].checked,false)});
test('manual rule addition and removal invalidates code',()=>{const {e}=mount();e.example.click();e.add.click();assert(e['download-code'].disabled);const row=e.rules.children.at(-1);row.children[0].input('/test');row.children[3].click();assert.equal(e.rules.children.length,6);});
