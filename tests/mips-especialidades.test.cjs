const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const specs={'#d52d35':'cirugia','#ed78ab':'ginecologia','#287bdc':'pediatria','#279950':'medicina_interna'};
const manifest=JSON.parse(fs.readFileSync('sprite-manifest.json','utf8'));
const sw=vm.createContext({self:{addEventListener(){}}});vm.runInContext(fs.readFileSync('dist/sw.js','utf8'),sw);
const cache=new Set(vm.runInContext('FILES',sw));
class Image {constructor(){this.complete=true;this.naturalWidth=136;this.naturalHeight=1200;}}
const env=vm.createContext({window:{},Image,Promise,Map,document:{},Event:class{}});
vm.runInContext(fs.readFileSync('dist/art.js','utf8'),env);
let last;const ctx={drawImage(im,...args){last={src:im.src,args};}};
let count=0;
for(const [color,spec] of Object.entries(specs)){
 const path='mips-especialidad/'+spec+'.png',b=fs.readFileSync('dist/art/'+path);
 assert.ok(manifest.atlases.some(a=>a.file===path));assert.ok(cache.has('./art/'+path));
 assert.equal(b.readUInt32BE(16),136);assert.equal(b.readUInt32BE(20),1200);
 for(let n=1;n<=4;n++)for(const sex of ['masculino','femenino'])
 for(const [col,dir] of ['frente','espalda','izquierda','derecha'].entries())for(let frame=1;frame<=3;frame++){
  assert.ok(env.window.PokenArt.mip(ctx,'mip_'+n+'_'+sex,dir,frame,0,50,34,50,color));
  assert.equal(last.src,'./art/'+path);
  assert.deepEqual(last.args.slice(0,4),[col*34,(((n-1)*2+(sex==='femenino'?1:0))*3+frame-1)*50,34,50]);
  count++;
 }
}
assert.equal(count,384);
console.log('32 variantes y 384 fotogramas en atlas integrados y disponibles sin conexión');
