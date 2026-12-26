const fs=require('node:fs');
const read=name=>fs.readFileSync(__dirname+'/'+name,'utf8');
const html=read('shell.html').replace('/* GUARD */',()=>read('guard.js')).replace('/* UI */',()=>read('ui.js'));
fs.writeFileSync(__dirname+'/index.html',html);
