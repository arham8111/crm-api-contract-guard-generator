(()=>{
  "use strict";
  const G=createGuard(),$=id=>document.getElementById(id);
  let candidates=[],result=null;
  const good={records:[{id:"demo-01",amount:0,active:false,email:"demo@example.invalid"},{id:"demo-02",amount:42,active:true}],pagination:{next:null}};
  const drift={records:[{contactId:"demo-01",amount:"0",active:false},{id:"demo-02",amount:null,active:true}],paging:{cursor:"example-only"}};
  function make(tag,text,cls){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;}
  function parse(id){const raw=$(id).value;if(raw.length>500000)throw Error("Fixture exceeds 500,000 characters.");return JSON.parse(raw);}
  function message(s){$("message").textContent=s;}
  function resetOutput(){result=null;$("findings").replaceChildren();$("verdict").textContent="Not yet checked";$("verdict").className="badge neutral";$("code").value="";$("copy").disabled=true;$("download-code").disabled=true;$("download-fixtures").disabled=true;}
  function invalidate(){$("confirm-redacted").checked=false;resetOutput();message("Inputs or rules changed; run the guard again.");}
  function addRule(path="",typeList=["string"],required=true){
    if($("rules").children.length>=64){message("Maximum 64 rules.");return;}
    const row=make("div",undefined,"rule");
    const p=make("input");p.value=path;p.placeholder="/records/*/id";p.setAttribute("aria-label","JSON path");
    const t=make("input");t.value=typeList.join(", ");t.placeholder="string, null";t.setAttribute("aria-label","Accepted types");
    const presence=make("select");presence.setAttribute("aria-label","Presence");
    for(const v of ["Required","Optional"]){const o=make("option",v);o.value=v;presence.append(o);}presence.value=required?"Required":"Optional";
    const del=make("button","Remove","quiet");del.type="button";del.addEventListener("click",()=>{row.remove();invalidate();});
    for(const input of [p,t,presence])input.addEventListener("input",invalidate);
    row.append(p,t,presence,del);$("rules").append(row);invalidate();
  }
  function rules(){return [...$("rules").children].map(r=>{const [p,t,s]=r.children;return {path:p.value,types:t.value.split(",").map(x=>x.trim()).filter(Boolean),required:s.value==="Required"};});}
  function showCandidates(){
    $("suggestions").replaceChildren();
    for(const c of candidates){
      const b=make("button",(c.path||"<root>")+" · "+c.observed.join(" | "),"candidate");b.type="button";
      b.addEventListener("click",()=>addRule(c.path,c.observed.filter(x=>G.types.includes(x)),true));
      $("suggestions").append(b);
    }
  }
  function discover(){try{candidates=G.discover(parse("baseline"));showCandidates();message("Observed paths only. Select the fields your workflow truly depends on; the list is capped at 200.");}catch(e){candidates=[];showCandidates();message("Baseline JSON is invalid or too large.");}}
  function display(label,res){
    const h=make("h3",label+" — "+(res.ok?"PASS":"BLOCKED"));
    $("findings").append(h);
    if(res.ok){$("findings").append(make("p","All selected rules passed.","muted"));return;}
    const list=make("ul");
    for(const f of res.findings) list.append(make("li",(f.path||"<root>")+" · "+f.reason+" · expected "+f.expected+"; found "+f.found));
    $("findings").append(list);
  }
  function run(){
    resetOutput();
    try{
      let base,changed;
      try{base=parse("baseline");changed=parse("changed");}catch{throw Error("Both fixtures must be valid JSON and under the size limit.");}
      const r=rules(), b=G.validate(base,r), c=G.validate(changed,r);
      display("Baseline",b);display("Changed response",c);
      const expected=$("expect").value==="pass";
      const matches=b.ok&&c.ok===expected;
      $("verdict").textContent=matches?"Fixtures match expectations":"Review required";
      $("verdict").className="badge "+(matches?"pass":"bad");
      if(!matches){message("Export locked: baseline must pass and changed fixture must match your selected expectation. Revise rules or fixtures, not the expectation just to force success.");return;}
      result={rules:r,fixtures:[{name:"baseline",input:base,expect:"pass"},{name:"changed",input:changed,expect:expected?"pass":"block"}]};
      $("code").value=G.exportCode(r);
      $("copy").disabled=false;$("download-code").disabled=false;$("download-fixtures").disabled=false;
      message("Guard generated. Review the selected rules and generated code before attaching to any workflow.");
    }catch(e){message(e.message);}
  }
  function download(name,body,type){
    const url=URL.createObjectURL(new Blob([body],{type}));
    const a=make("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  $("discover").addEventListener("click",discover);
  $("add").addEventListener("click",()=>addRule());
  $("run").addEventListener("click",run);
  $("example").addEventListener("click",()=>{
    $("baseline").value=JSON.stringify(good,null,2);$("changed").value=JSON.stringify(drift,null,2);
    $("rules").replaceChildren();$("expect").value="block";
    for(const [path,t,req] of [["/records",["array"],true],["/records/*/id",["string"],true],["/records/*/amount",["number"],true],["/records/*/active",["boolean"],true],["/records/*/email",["string"],false],["/pagination/next",["string","null"],true]])addRule(path,t,req);
    discover();run();
  });
  $("clear").addEventListener("click",()=>{$("baseline").value="";$("changed").value="";$("rules").replaceChildren();$("suggestions").replaceChildren();candidates=[];$("confirm-redacted").checked=false;$("expect").value="block";resetOutput();message("Cleared. Your clipboard and downloaded files, if any, are outside this page.");});
  for(const id of ["baseline","changed","expect"])$(id).addEventListener("input",()=>{if(id==="baseline"){candidates=[];showCandidates();}invalidate();});
  $("copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText($("code").value);message("Code copied. Review before deploying.");}catch{$("code").focus();$("code").select();message("Clipboard unavailable. Use your normal copy shortcut or download the code.");}});
  $("download-code").addEventListener("click",()=>{if(result)download("n8n-contract-guard.js",$("code").value,"text/javascript");});
  $("download-fixtures").addEventListener("click",()=>{
    if(!result)return;
    if(!$("confirm-redacted").checked){message("Confirm the fixtures contain only redacted or synthetic data before downloading them.");return;}
    download("contract-fixtures.json",JSON.stringify(result,null,2),"application/json");
  });
  resetOutput();
})();
