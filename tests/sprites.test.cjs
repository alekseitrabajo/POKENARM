const assert=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib');
const manifest=JSON.parse(fs.readFileSync('sprite-manifest.json','utf8'));
function inspect(file){
 const b=fs.readFileSync('dist/art/'+file);
 assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a',file);
 const w=b.readUInt32BE(16),h=b.readUInt32BE(20);
 assert.equal(b[24],8,file+' debe usar 8 bits');assert.equal(b[25],6,file+' debe usar RGBA');
 const chunks=[];
 for(let p=8;p<b.length;){const n=b.readUInt32BE(p),type=b.toString('ascii',p+4,p+8);if(type==='IDAT')chunks.push(b.subarray(p+8,p+8+n));p+=12+n;}
 const raw=zlib.inflateSync(Buffer.concat(chunks)),stride=w*4,rows=Buffer.alloc(stride*h);
 const paeth=(a,b,c)=>{const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c;};
 for(let y=0;y<h;y++){
  const filter=raw[y*(stride+1)];assert.ok(filter<=4);
  for(let x=0;x<stride;x++){
   const i=y*stride+x,a=x>=4?rows[i-4]:0,up=y?rows[i-stride]:0,c=y&&x>=4?rows[i-stride-4]:0;
   const pred=[0,a,up,Math.floor((a+up)/2),paeth(a,up,c)][filter];
   rows[i]=(raw[y*(stride+1)+1+x]+pred)&255;
  }
 }
 const colors=new Set();let transparent=false;
 for(let i=0;i<rows.length;i+=4){colors.add(rows.subarray(i,i+4).toString('hex'));if(rows[i+3]===0)transparent=true;assert.ok(rows[i+3]===0||rows[i+3]===255,file+' tiene suavizado alfa');}
 return {w,h,colors:colors.size,transparent};
}
for(const a of [...manifest.humanoids,...manifest.creatures]){
 const p=inspect(a.file);
 if(a.width){assert.equal(p.w,a.width,a.file);assert.equal(p.h,a.height,a.file);}
 else{assert.ok(p.w<=a.maxWidth&&p.h<=a.maxHeight,a.file);}
 assert.ok(p.colors<=a.maxColors,a.file+' excede la paleta');assert.ok(p.transparent,a.file+' requiere transparencia');
}
console.log('Sprites: escala, paleta y transparencia correctas');
