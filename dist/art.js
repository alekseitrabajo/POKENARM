/* Local pixel art assets. All images are shipped with the game for offline use. */
window.PokenArt=(()=>{
 const names=['campus','arena','doc','leader','att-gyne','att-peds','att-internal','creature-0','creature-1','creature-2','title','pokenarm-logo','classroom',...['att-surgery','classmate-0','classmate-1','classmate-2'],...['m','f'].flatMap(s=>['down','left','right','up'].map(d=>'i-'+s+'-'+d))];
 const mipIds=['doc_medrano',...[1,2,3,4].flatMap(n=>['masculino','femenino'].map(s=>'mip_'+n+'_'+s))];
 names.push(...['cirugia','ginecologia','pediatria','medicina_interna'].map(s=>'mips-especialidad/'+s));
 names.push(...mipIds.flatMap(id=>['frente','espalda','izquierda','derecha'].map(d=>'mips/'+id+'/'+d+'_2')));
 const images={}, tinted=new Map();
 const specialtyByColor={'#d52d35':'cirugia','#ed78ab':'ginecologia','#287bdc':'pediatria','#279950':'medicina_interna'};
 function loadSprite(path){
   if(!images[path]){
     const im=new Image();images[path]=im;
     im.onload=()=>document.dispatchEvent(new Event('pokenartready'));
     im.src='./art/'+path+'.png';
   }
 }
 const ready=Promise.all(names.map(name=>new Promise(resolve=>{
   const im=new Image();images[name]=im;im.onload=()=>resolve();im.onerror=()=>resolve();im.src='./art/'+name+(name==='campus'?'.webp':name==='pokenarm-logo'?'.svg':'.png');
 })));
 function get(name,color){
   const im=images[name];if(!im||!im.complete||!im.naturalWidth)return null;
   const intern=/^i-[mf]-(down|left|right|up)$/.test(name)||/^classmate-[012]$/.test(name)||/^mips\/mip_/.test(name);
   if(!color||(!intern&&name!=='mip'&&name!=='doc'))return im;
   const key=name+color;if(tinted.has(key))return tinted.get(key);
   const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;
   const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);
   const data=x.getImageData(0,0,c.width,c.height),p=data.data;
   const hex=parseInt(color.slice(1),16),target=[hex>>16,(hex>>8)&255,hex&255];
   for(let y=0;y<c.height;y++)for(let j=0;j<c.width;j++){
     const fy=y/c.height,fx=j/c.width,i=(y*c.width+j)*4,r=p[i],g=p[i+1],b=p[i+2];
     const coat=name==='mip'?(fy>.29&&fy<.66):(fy>.43&&fy<.78&&(fx<.39||fx>.61||name.endsWith('up')||name.includes('/espalda_')));
     if(p[i+3]&&coat&&Math.max(r,g,b)-Math.min(r,g,b)<55&&(r+g+b)/3>135){
       const light=(r+g+b)/3/225;
       for(let k=0;k<3;k++)p[i+k]=Math.min(255,Math.round(target[k]*light));
     }
   }
   x.putImageData(data,0,0);tinted.set(key,c);return c;
 }
 function fit(ctx,name,x,y,w,h,color){
   const im=get(name,color);if(!im)return false;
   const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,scale=Math.min(w/iw,h/ih);
   const dw=Math.round(iw*scale),dh=Math.round(ih*scale);
   ctx.imageSmoothingEnabled=false;ctx.drawImage(im,Math.round(x-dw/2),Math.round(y-dh),dw,dh);return true;
 }
 const staffIds={'att-surgery':'cirugia','att-gyne':'ginecologia','att-peds':'pediatria','att-internal':'medicina_interna'};
 function staff(ctx,name,direction,frame,x,y,w,h){
   const id=staffIds[name];if(!id)return fit(ctx,name,x,y,w,h);
   const path='staff/'+id+'/'+direction+'_'+frame;
   if(!images[path]){const im=new Image();images[path]=im;im.src='./art/'+path+'.png';}
   return fit(ctx,path,x,y,w,h)||fit(ctx,name,x,y,w,h);
 }
 function mip(ctx,id,face,frame,x,y,w,h,color){
   const direction={down:'frente',up:'espalda',left:'izquierda',right:'derecha'}[face]||face;
   if(!mipIds.includes(id)||!['frente','espalda','izquierda','derecha'].includes(direction)||![1,2,3].includes(frame))return false;
   const spec=specialtyByColor[(color||'').toLowerCase()];
   const path='mips/'+id+'/'+direction+'_'+frame;
   if(spec&&id.startsWith('mip_')){
     const atlas='mips-especialidad/'+spec;
     loadSprite(atlas);
     const im=get(atlas);
     if(im){
       const dirs=['frente','espalda','izquierda','derecha'];
       const match=/^mip_([1-4])_(masculino|femenino)$/.exec(id);
       const row=((Number(match[1])-1)*2+(match[2]==='femenino'?1:0))*3+frame-1;
       const scale=Math.min(w/34,h/50),dw=Math.round(34*scale),dh=Math.round(50*scale);
       ctx.imageSmoothingEnabled=false;
       ctx.drawImage(im,dirs.indexOf(direction)*34,row*50,34,50,Math.round(x-dw/2),Math.round(y-dh),dw,dh);
       return true;
     }
     loadSprite(path);
     return fit(ctx,path,x,y,w,h)||fit(ctx,'mips/'+id+'/'+direction+'_2',x,y,w,h);
   }
   loadSprite(path);
   return fit(ctx,path,x,y,w,h,color)||fit(ctx,'mips/'+id+'/'+direction+'_2',x,y,w,h,color);
 }
 function background(ctx,name,w,h){const im=get(name);if(!im)return false;ctx.imageSmoothingEnabled=false;ctx.drawImage(im,0,0,w,h);return true;}
 return {ready,fit,staff,mip,background};
})();
