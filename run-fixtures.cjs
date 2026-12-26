'use strict';
const fs=require('node:fs');
const guard=require('./guard.js');
const file=process.argv[2]||__dirname+'/examples/contract-fixtures.json';
try{
  const raw=fs.readFileSync(file,'utf8');if(raw.length>2e6)throw Error('Fixture bundle too large');
  const bundle=JSON.parse(raw);
  if(!Array.isArray(bundle.fixtures)||!bundle.fixtures.length||bundle.fixtures.length>100)throw Error('Expected 1–100 fixtures');
  guard.compile(bundle.rules);
  let failures=0;
  for(const f of bundle.fixtures){
    if(!f||!['pass','block'].includes(f.expect)||!Object.hasOwn(f,'input'))throw Error('Invalid fixture');
    const actual=guard.validate(f.input,bundle.rules).ok?'pass':'block';
    const equal=actual===f.expect;
    if(!equal)failures++;
    console.log(equal?'PASS':'FAIL',String(f.name).replace(/[\x00-\x1f\x7f]/g,'').slice(0,100),'expected '+f.expect+', got '+actual);
  }
  console.log(bundle.fixtures.length-failures+'/'+bundle.fixtures.length+' matched');
  process.exitCode=failures?1:0;
}catch(e){console.error('Fixture runner:',e.message);process.exitCode=1;}
