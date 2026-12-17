const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ids=['doc_medrano',...[1,2,3,4].flatMap(n=>['masculino','femenino'].map(s=>'mip_'+n+'_'+s))];
const dirs=['frente','espalda','izquierda','derecha'];
const files=[];
for(const id of ids)for(const dir of dirs)for(let frame=1;frame<=3;frame++){
 const p='art/mips/'+id+'/'+dir+'_'+frame+'.png';assert.ok(fs.existsSync('dist/'+p),p);files.push('./'+p);
}
const sw=vm.createContext({self:{addEventListener(){}}});vm.runInContext(fs.readFileSync('dist/sw.js','utf8'),sw);
const cached=vm.runInContext('FILES',sw);for(const f of files)assert.ok(cached.includes(f),'Sin caché: '+f);
class Image {constructor(){this.complete=true;this.naturalWidth=34;this.naturalHeight=50;}}
const env=vm.createContext({window:{},Image,Promise,Map,document:{}});
vm.runInContext(fs.readFileSync('dist/art.js','utf8'),env);
let last;const ctx={drawImage(im){last=im.src;}};
for(const id of ids)for(const dir of dirs)for(let frame=1;frame<=3;frame++){
 assert.ok(env.window.PokenArt.mip(ctx,id,dir,frame,0,50,34,50));assert.equal(last,'./art/mips/'+id+'/'+dir+'_'+frame+'.png');
}
assert.equal(env.window.PokenArt.mip(ctx,'desconocido','frente',2,0,0,1,1),false);
console.log('108 fotogramas MIP y Doc disponibles, renderizables y en caché');
