// CRM API Contract Guard Generator | MIT | review before deployment
// n8n JavaScript Code node: Run Once for All Items; On Error = Stop Workflow.
// Rules only. No fixture values embedded, no HTTP requests, no credential handling.
const guard = (function createGuard() {
  "use strict";
  const types = ["string","number","integer","boolean","object","array","null","nonempty-array"];
  const own = (obj,key) => Object.prototype.hasOwnProperty.call(obj,key);
  const esc = s => String(s).replace(/~/g,"~0").replace(/\//g,"~1").replace(/\*/g,"~2");
  function split(path) {
    if (typeof path !== "string" || path.length > 512 ||
        (path !== "" && !path.startsWith("/")) || /~(?![012])/u.test(path))
      throw Error("Use a slash-delimited path (empty means root); escape ~, / and literal * as ~0, ~1, ~2.");
    const parts = path === "" ? [] : path.slice(1).split("/");
    if (parts.length > 32) throw Error("Maximum path depth is 32.");
    return parts.map(p => ({wild:p==="*",key:p.replace(/~[012]/g,m=>({"~0":"~","~1":"/","~2":"*"})[m])}));
  }
  function actual(v) {
    if (v === null) return "null";
    if (Array.isArray(v)) return "array";
    if (typeof v === "number") return Number.isFinite(v) ? "number" : "non-finite number";
    return typeof v;
  }
  function accepts(v,t) {
    if(t==="integer") return Number.isSafeInteger(v);
    if(t==="nonempty-array") return Array.isArray(v)&&v.length>0;
    return actual(v)===t;
  }
  function compile(rules) {
    if(!Array.isArray(rules)||rules.length<1||rules.length>64) throw Error("Select 1–64 explicit rules.");
    const seen=new Set();
    return rules.map(r=>{
      if(!r||typeof r.required!=="boolean"||!Array.isArray(r.types)||!r.types.length||
         r.types.some(t=>!types.includes(t))) throw Error("Each rule needs an explicit presence choice and accepted types.");
      const parts=split(r.path);
      
      const identity=JSON.stringify(parts.map(p=>[p.wild,p.key]));
      if(seen.has(identity))throw Error("Duplicate path: "+r.path);
      seen.add(identity);
      return {path:r.path,parts,required:r.required,types:[...new Set(r.types)]};
    });
  }
  function validate(value,rules) {
    const compiled=compile(rules), findings=[];
    let visits=0,limited=false;
    function add(rule,path,reason,found) {
      if(findings.length<100) findings.push({rule:rule.path,path,reason,expected:rule.types.join(" | "),found});
      else limited=true;
    }
    function walk(v,rule,i,path) {
      if(++visits>50000){limited=true;return;}
      if(i===rule.parts.length){
        if(!rule.types.some(t=>accepts(v,t))) add(rule,path,"TYPE",actual(v));
        return;
      }
      const p=rule.parts[i];
      if(p.wild){
        if(!Array.isArray(v)){add(rule,path,"ARRAY_REQUIRED",actual(v));return;}
        // Empty arrays have no elements to inspect. Choose nonempty-array for strict nonempty.
        for(let j=0;j<v.length&&!limited;j++){
          if(!own(v,j)){add(rule,path+"/"+j,"MISSING","missing");continue;}
          walk(v[j],rule,i+1,path+"/"+j);
        }
        return;
      }
      if(v===null||typeof v!=="object"){
        add(rule,path,"PARENT_TYPE",actual(v)); return;
      }
      const next=path+"/"+esc(p.key);
      // Array paths must be valid index positions, not length, prototype, or custom attributes.
      if(Array.isArray(v)&&!/^(0|[1-9][0-9]*)$/.test(p.key)){
        add(rule,next,"ARRAY_INDEX_REQUIRED",actual(v));return;
      }
      if(!own(v,p.key)){
        if(rule.required)add(rule,next,"MISSING","missing");
        return;
      }
      walk(v[p.key],rule,i+1,next);
    }
    for(const rule of compiled){if(limited)break;walk(value,rule,0,"");}
    if(limited)findings.push({rule:"",path:"",reason:"LIMIT",expected:"within validation limits",found:"limit reached"});
    return {ok:findings.length===0,findings};
  }
  function discover(value){
    const found=new Map();let steps=0;
    function visit(v,path,depth){
      if(++steps>10000||depth>20||found.size>=200)return;
      if(!found.has(path))found.set(path,new Set());
      found.get(path).add(actual(v));
      if(Array.isArray(v)){for(let i=0;i<v.length&&steps<=10000&&found.size<200;i++)visit(v[i],path+"/*",depth+1);}
      else if(v!==null&&typeof v==="object"){
        for(const k of Object.keys(v)){if(steps>10000||found.size>=200)break;visit(v[k],path+"/"+esc(k),depth+1);}
      }
    }
    visit(value,"",0);
    return [...found].map(([path,observed])=>({path,observed:[...observed]}));
  }
  function exportCode(rules) {
    const cleaned=compile(rules).map(({path,required,types})=>({path,required,types}));
    const serialized=JSON.stringify(cleaned,null,2).replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029");
    return "// CRM API Contract Guard Generator | MIT | review before deployment\n"+
      "// n8n JavaScript Code node: Run Once for All Items; On Error = Stop Workflow.\n"+
      "// Rules only. No fixture values embedded, no HTTP requests, no credential handling.\n"+
      "const guard = ("+createGuard.toString()+")();\n"+
      "const rules = "+serialized+";\n"+
      "const items = $input.all();\n"+
      "if (!Array.isArray(items) || items.length === 0 || items.length > 10000) throw new Error('CRM contract guard: empty or excessive batch');\n"+
      "for (let i = 0; i < items.length; i++) {\n"+
      "  const result = guard.validate(items[i].json, rules);\n"+
      "  if (!result.ok) { const f = result.findings[0]; throw new Error('CRM contract guard blocked item '+(i+1)+': '+f.reason+' at '+(f.path || '<root>')); }\n"+
      "}\nreturn items;\n";
  }
  return {types,compile,validate,discover,exportCode};
})();
const rules = [
  {
    "path": "/records",
    "required": true,
    "types": [
      "array"
    ]
  },
  {
    "path": "/records/*/id",
    "required": true,
    "types": [
      "string"
    ]
  },
  {
    "path": "/records/*/amount",
    "required": true,
    "types": [
      "number"
    ]
  },
  {
    "path": "/records/*/active",
    "required": true,
    "types": [
      "boolean"
    ]
  },
  {
    "path": "/records/*/email",
    "required": false,
    "types": [
      "string"
    ]
  },
  {
    "path": "/pagination/next",
    "required": true,
    "types": [
      "null",
      "string"
    ]
  }
];
const items = $input.all();
if (!Array.isArray(items) || items.length === 0 || items.length > 10000) throw new Error('CRM contract guard: empty or excessive batch');
for (let i = 0; i < items.length; i++) {
  const result = guard.validate(items[i].json, rules);
  if (!result.ok) { const f = result.findings[0]; throw new Error('CRM contract guard blocked item '+(i+1)+': '+f.reason+' at '+(f.path || '<root>')); }
}
return items;
