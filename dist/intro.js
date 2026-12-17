'use strict';
const $=s=>document.querySelector(s),C=$('#game'),g=C.getContext('2d'),D=$('#dialog'),M=$('#menu'),START=$('#start');
const art=window.PokenArt,academies=window.PokenAcademies,cases=window.PokenLessonCases;
const KEY='pokenarm.intro.v1',PROGRESS='pokenarm-progress-v1';
const doors={gym:{x:36,y:12},teaching:{x:23,y:14},surgery:{x:11,y:26},pediatrics:{x:12,y:12},internal:{x:36,y:26}};
const spawn={x:24,y:27};
// Caminos del campus, expresados en celdas de 32 píxeles del mapa original.
const areas=[[12,12,12,15],[36,12,37,15],[5,15,20,16],[20,15,27,15],[27,15,44,16],
 [20,15,20,21],[27,15,27,21],[20,21,28,21],[23,14,24,15],[23,21,24,30],
 [10,28,36,28],[11,26,11,28],[36,26,36,28]];
const staff=window.PokenStaff;
function teachingSpecs(){
 return [0,1,2,3].filter(i=>i!==profile.spec).slice(0,3);
}
function teacherAt(n){return staff.attending[teachingSpecs()[n]];}
function currentAttending(){return staff.attending[profile.spec]||{name:'Adscripto de '+(academies[profile.spec]?.name||'la especialidad'),sprite:'i-m-down'};}
let s=0,profile={gender:'Hombre',name:'',spec:null},pos={...spawn},dir='down',saved=null,lesson=null,tubes=0;
let typing=false,timer,full='',pendingSpec=null,confirmStep=0,extra=0,walkFrom=null,walkTime=0,walkStep=0,lessonTime=0,exitTimer;
try{saved=JSON.parse(localStorage.getItem(KEY));}catch{}
if(saved&&saved.mapVersion!==3){saved.pos={...spawn};saved.mapVersion=3;}
const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
function txt(t,x,y,size,c,align='left',stroke){
 g.font='bold '+size+'px monospace';g.textAlign=align;
 if(stroke){g.lineWidth=3;g.strokeStyle=stroke;g.strokeText(t,x,y);}
 g.fillStyle=c;g.fillText(t,x,y);
}
function color(){return academies[profile.spec]?.color||null;}
function intern(x,y,h,gender=profile.gender,coat=null,face='down'){
 art.mip(g,'mip_4_'+(gender==='Mujer'?'femenino':'masculino'),face,2,x,y,h*.7,h,coat);
}
function title(){
 if(!art.background(g,'title',360,240))R(0,0,360,240,'#173849');
 R(0,2,360,2,'#ff6714');R(0,235,360,2,'#ff6714');
 if(!art.fit(g,'pokenarm-logo',113,108,220,64))txt('POKENARM',12,88,30,'#ffe15a','left','#243eab');
 txt('Edición 2027',109,128,14,'#fff4de','center','#17283b');
 txt('Camino a la residencia',109,143,8,'#fff4de','center','#17283b');
}
function backdrop(){if(!art.background(g,'campus',360,240))R(0,0,360,240,'#a8ca83');R(0,0,360,240,'#19283d77');}
function draw(){
 g.setTransform(1,0,0,1,0,0);
 if(s===10){world();return;}
 g.scale(C.width/360,C.height/240);
 if(s===0){title();return;}
 if(s===11||s===12){drawLesson();return;}
 backdrop();
 if(s===4){art.mip(g,'doc_medrano','right',2,103,174,65,116);const q=Math.min(1,(performance.now()-lessonTime)/850);intern(155+83*q,172-50*Math.sin(q*Math.PI),76,'Hombre');}
 else if(s===5||s===6||s===7)intern(145,170,115);
 else if(s===8)intern(180,170,120,profile.gender,color());
 else art.fit(g,'doc',180,170,90,125);
}
function walkable(x,y){
 if(x<0||y<0||x>=48||y>=32)return false;
 return areas.some(([l,t,r,b])=>x>=l&&x<=r&&y>=t&&y<=b);
}
function at(p,d){return p.x===d.x&&p.y===d.y;}
function world(){
 const q=walkFrom?Math.min(1,(performance.now()-walkTime)/145):1;
 const px=walkFrom?walkFrom.x+(pos.x-walkFrom.x)*q:pos.x,py=walkFrom?walkFrom.y+(pos.y-walkFrom.y)*q:pos.y;
 const x=px*16+8,y=py*16+14,z=1.15,cx=Math.max(0,Math.min(768-768/z,x-384/z)),cy=Math.max(0,Math.min(512-512/z,y-256/z));
 g.save();g.scale(z,z);g.translate(-Math.round(cx),-Math.round(cy));art.background(g,'campus',768,512);
 g.translate(0,q<1&&walkStep%2?-2:0);
 art.mip(g,'mip_4_'+(profile.gender==='Mujer'?'femenino':'masculino'),dir,q<1?[1,2,3,2][walkStep%4]:2,x,y,24,35,color());g.restore();
 R(5,478,758,29,'#182a3de8');txt((profile.gender==='Mujer'?'Dra. ':'Dr. ')+profile.name+' · Campus'+(tubes?' · Tubos × '+tubes:''),14,497,13,'#fff1d8');
}
function move(d){
 if(s!==10)return;dir=d;
 const [dx,dy]=({up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]})[d],x=pos.x+dx,y=pos.y+dy;
 if(!walkable(x,y)){draw();return;}
 walkFrom={...pos};walkTime=performance.now();walkStep++;pos={x,y};
 stopType();D.hidden=true;hideMenu();draw();
 if(Object.values(doors).some(d=>at(pos,d)))interact();
}
function stopType(){clearInterval(timer);typing=false;}
function dialog(t){
 stopType();full=t;D.hidden=false;D.textContent='';let i=0;typing=true;
 timer=setInterval(()=>{D.textContent=t.slice(0,++i);if(i>=t.length)finishText();},16);
}
function finishText(){stopType();D.textContent=full;const a=document.createElement('span');a.className='arrow';a.textContent=' ▼';D.append(a);}
function hideMenu(){M.hidden=true;M.replaceChildren();}
function menu(items){
 M.hidden=false;M.replaceChildren();
 for(const item of items){const b=document.createElement('button');b.type='button';b.textContent=item.label;b.onclick=item.fn;M.append(b);}
}
function hidePanels(){$('#academies').hidden=true;$('#storyPanel').hidden=true;}
function panel(meta,title,text,actions,source=null){
 D.hidden=true;hideMenu();$('#storyPanel').hidden=false;
 $('#storyMeta').textContent=meta;$('#storyTitle').textContent=title;$('#storyText').textContent=text;
 const a=$('#storyActions');a.replaceChildren();
 for(const [label,fn] of actions){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;a.append(b);}
 const src=$('#storySource');src.replaceChildren();
 if(source){const link=document.createElement('a');link.href=source.url;link.target='_blank';link.rel='noopener';link.textContent=source.source;src.append(link);}
}
function store(){
 const data={s,profile:{...profile},pos:{...pos},dir,mapVersion:3,lesson,tubes};
 try{localStorage.setItem(KEY,JSON.stringify(data));saved=data;return true;}catch{return false;}
}
function newGame(){
 profile={gender:'Hombre',name:'',spec:null};pos={...spawn};dir='down';lesson=null;tubes=0;extra=0;pendingSpec=null;scene(1);
}
function resume(){
 if(!saved){newGame();return;}
 profile={...saved.profile};pos={...saved.pos};dir=saved.dir||'down';lesson=saved.lesson||null;tubes=saved.tubes||0;
 scene([10,11,12].includes(saved.s)?saved.s:10,true);
}
function scene(n,restoring=false){
 clearTimeout(exitTimer);s=n;document.body.dataset.scene=String(n);stopType();D.hidden=true;hideMenu();hidePanels();START.hidden=n!==0;START.textContent=saved?'Continuar':'Empezar';draw();
 if(n===0){
   START.hidden=!!saved;START.onclick=newGame;
   if(saved)menu([{label:'Continuar',fn:resume},{label:'Nueva partida',fn:()=>window.PokenConfirm({title:'Nueva partida',text:'Se comenzará una nueva introducción. El progreso del gimnasio se conservará.',confirmLabel:'Comenzar',onConfirm:newGame})}]);
 }else if(n===1)dialog('¡Hola! Este es el mundo de la prerresidencia.');
 else if(n===2)dialog('Me llamo el Dr. Medrano, pero todos me llaman Doc.');
 else if(n===3)dialog('Este mundo está habitado por muchas entidades poderosas: administrativos, estudiantes, enfermer@s, internos, residentes, adscritos, especialistas y los legendarios subespecialistas. ¡Una infinidad!');
 else if(n===4)dialog('Este es un médico interno de pregrado (MIP). Algunos los usan para combatir o para tareas diarias, como recoger resultados de laboratorio.');
 else if(n===5){
   dialog('Cuéntame algo de ti. ¿Hombre o mujer?');
   menu(['Hombre','Mujer'].map(v=>({label:v,fn:()=>{profile.gender=v;scene(6);}})));
 }else if(n===6){
   dialog('¿Cómo te llamas?');M.hidden=false;M.style.bottom='';M.style.left='';
   const form=document.createElement('form'),label=document.createElement('label'),input=document.createElement('input'),b=document.createElement('button');
   label.textContent='Nombre del personaje';input.required=true;input.maxLength=18;input.placeholder='Tu nombre';input.setAttribute('aria-label','Nombre');b.type='submit';b.textContent='Confirmar';
   form.append(label,input,b);form.onsubmit=e=>{e.preventDefault();if(input.value.trim()){profile.name=input.value.trim();scene(7);}};M.append(form);
 }else if(n===7){
   dialog('Tu rival será el ENARM. ¿Qué especialidad deseas?');finishText();D.hidden=true;
   $('#academies').hidden=false;const grid=$('#academyGrid');grid.replaceChildren();
   academies.forEach(a=>{const b=document.createElement('button');b.type='button';b.className='academy-card';b.innerHTML=window.PokenEmblem(a.id);const label=document.createElement('span');label.textContent=a.name;b.append(label);b.onclick=()=>askAcademy(a.id,1);grid.append(b);});
 }else if(n===8){
   extra=0;dialog('¡Felicidades, '+(profile.gender==='Mujer'?'Dra. ':'Dr. ')+profile.name+'! Has elegido '+academies[profile.spec].name+'.');
 }else if(n===11){
   if(!lesson)lesson={phase:'arrive',index:0,wins:0,losses:0,turn:0};
   lessonTime=performance.now();renderLesson();if(lesson.phase==='exit')scheduleExit();
 }else if(n===12){
   if(!lesson||!lesson.order)beginBattle();else renderLesson();
 }else if(n===10){walkFrom=null;}
 if(n>=10&&!restoring)store();
}
function askAcademy(id,step){
 pendingSpec=id;confirmStep=step;$('#academies').hidden=true;
 const name=academies[id].name;
 const prompts=['¿Estás seguro de elegir '+name+'?','¿Estás completamente seguro de esta especialidad?','¿Confirmas tu elección definitiva de '+name+'?'];
 panel('Confirmación '+step+' de 3','Tu academia',prompts[step-1],[
  ['Sí, estoy '+(profile.gender==='Mujer'?'segura':'seguro'),()=>{if(step<3)askAcademy(id,step+1);else{profile.spec=id;pendingSpec=null;scene(8);}}],
  ['Volver a elegir',()=>{pendingSpec=null;scene(7);}]
 ]);
}
function advance(){
 if(!$('#gameConfirm')&&s===0){saved?resume():newGame();return;}
 if($('#gameConfirm'))return;
 if(s===10){if(typing){finishText();return;}if(!M.hidden)return;interact();return;}
 if([5,6,7,11,12].includes(s))return;
 if(typing){finishText();return;}
 if(s===8&&extra===0){extra=1;dialog('Recuerda este momento durante las guardias y las batallas duras. ¡Que te diviertas!');return;}
 if(s===8){lesson=null;scene(11);return;}
 scene(s+1);
}
function interact(){
 if(s!==10)return;const near=d=>Math.abs(pos.x-d.x)+Math.abs(pos.y-d.y)<=1;
 if(near(doors.teaching)){
  dialog('Centro de enseñanza. El adscrito está listo para otro desafío.');
  menu([{label:'Retar al adscrito',fn:()=>{lesson={phase:'late',index:3,wins:0,losses:0,turn:0};scene(11);}},
   {label:'Volver',fn:()=>{hideMenu();D.hidden=true;}}]);return;
 }
 if(near(doors.gym)){
  dialog('Servicio de ginecología y obstetricia. La Dra. MAG te espera.');
  menu([{label:'Retar a la ginecóloga',fn:()=>{store();location.href='./gimnasio.html';}},{label:'Volver',fn:()=>{hideMenu();D.hidden=true;}}]);
 }else if(near(doors.surgery)||near(doors.pediatrics)||near(doors.internal)){
  const name=near(doors.surgery)?'Cirugía':near(doors.pediatrics)?'Pediatría':'Medicina Interna';
  dialog('Academia de '+name+'. Este servicio aún no está habilitado.');
  menu([{label:'Volver al campus',fn:()=>{hideMenu();D.hidden=true;}}]);
 }else{hideMenu();dialog('El centro de enseñanza está en el centro y ginecología en el edificio rosa.');}
}
function drawLesson(){
 if(s===12){
  R(0,0,360,240,'#19283d');g.save();g.translate(0,18);art.background(g,'arena',360,202);g.restore();
  intern(90,190,78,profile.gender,color());art.fit(g,currentAttending().sprite,267,128,55,88);
  R(8,6,155,21,'#23364c');txt('Tu equipo · '+(3-lesson.losses)+' PS',13,21,9,'#fff1d8');
  R(197,6,155,21,'#23364c');txt('Adscrito · '+(3-lesson.wins)+' PS',202,21,9,'#fff1d8');return;
 }
 art.background(g,'classroom',360,240);
 const phase=lesson?.phase||'arrive',index=lesson?.index||0;
 const elapsed=Math.min(1,(performance.now()-lessonTime)/850);
 for(let n=0;n<3;n++){
   if(n<index)continue;
   const leaving=phase==='exit'&&n===index, q=leaving?elapsed:0;
   const sexes=profile.gender==='Mujer'?['femenino','masculino','femenino']:['masculino','femenino','masculino'];
   const step=leaving&&q<1?[1,2,3,2][Math.floor(performance.now()/140)%4]:2;
   art.mip(g,'mip_'+(n+1)+'_'+sexes[n],leaving?'up':'down',step,(48+n*60)*(1-q)+180*q,193-84*q,35,57,leaving?academies[teachingSpecs()[n]].color:null);
 }
 if(phase==='assign'||phase==='arrive'||phase==='exit'){
  for(let n=index;n<3;n++){
   let x=83+n*66,y=133;
   if(phase==='arrive'){x=180+(x-180)*elapsed;y=109+24*elapsed;}
   if(phase==='exit'&&n===index){x=x+(180-x)*elapsed;y=133-24*elapsed;}
   const leaving=phase==='exit'&&n===index, moving=(phase==='arrive'||leaving)&&elapsed<1;
   const step=[1,2,3,2][Math.floor(performance.now()/140)%4];
   art.staff(g,teacherAt(n).sprite,leaving?'espalda':'frente',moving?step:2,x,y,35,54);
  }
 }
 if(phase==='late'||phase==='escort'){
  const q=phase==='late'?elapsed:1;
  const step=phase==='late'&&q<1?[1,2,3,2][Math.floor(performance.now()/140)%4]:2;
  art.staff(g,currentAttending().sprite,'frente',step,180+(225-180)*q,106+22*q,40,65);
 }
 intern(265,193,60,profile.gender,['late','escort'].includes(phase)&&elapsed>.5?color():null);
 R(6,6,112,17,'#23364c');txt('Centro de enseñanza',11,18,8,'#fff1d8');
}
function scheduleExit(){
 clearTimeout(exitTimer);exitTimer=setTimeout(()=>{
  if(s!==11||lesson.phase!=='exit')return;
  lesson.index++;lesson.phase=lesson.index===3?'alone':'assign';lessonTime=performance.now();store();renderLesson();draw();
 },900);
}
function lessonChange(phase){lesson.phase=phase;lessonTime=performance.now();store();renderLesson();draw();}
function renderLesson(){
 hidePanels();D.hidden=true;
 const p=lesson.phase;
 if(p==='arrive')panel('Centro de enseñanza','Tres internos te esperan','Los tres llevan batas blancas. Los adscritos entran al salón para conocer a sus internos.',[['Acercarse a los adscritos',()=>lessonChange('assign')]]);
 else if(p==='assign')panel('Centro de enseñanza','Conoce a los adscritos','Interactúa con '+teacherAt(lesson.index).name+' para que su interno reciba el color de su especialidad.',[
  ['Hablar con '+teacherAt(lesson.index).name,()=>{lessonChange('exit');scheduleExit();}]
 ]);
 else if(p==='exit')panel('Centro de enseñanza','Especialidad asignada',teacherAt(lesson.index).name+' entrega la bata de su especialidad y sale con su interno.',[]);
 else if(p==='alone')panel('Centro de enseñanza','Te has quedado a solas','Los demás internos ya se fueron. Tu adscrito todavía no llega.',[['Esperar al adscrito',()=>lessonChange('late')]]);
 else if(p==='late')panel('Centro de enseñanza','Llegó tarde el adscrito',currentAttending().name+' llega con la bata de '+academies[profile.spec].name+'. Tu bata toma el mismo color. Está listo para ponerte a prueba.',[['Iniciar desafío',()=>{beginBattle();scene(12);}]] );
 else if(p==='battle'){
  const item=cases[lesson.order[lesson.turn%lesson.order.length]];
  panel('Desafío de enseñanza · '+lesson.wins+' aciertos · '+lesson.losses+' fallos',item.title,item.case,
   lesson.choices.map(i=>[item.options[i],()=>answerLesson(i)]));
 }else if(p==='feedback'){
  const item=cases[lesson.last.caseIndex];
  panel(lesson.last.correct?'Respuesta correcta':'Respuesta incorrecta',item.title,item.why,[
   [lesson.wins===3||lesson.losses===3?'Ver resultado':'Siguiente caso',continueLesson]
  ],item);
 }else if(p==='result'){
  const lost=lesson.losses===3;
  panel('Resultado del desafío',lost?'El adscrito te entrega tubos de laboratorio':'¡Desafío superado!',
   lost?'«Aprenderás con la práctica. Toma estos tubos de laboratorio; los necesitarás. Ven, te acompaño».':'«Excelente trabajo. Ven, te acompañaré al campus».',
   [['Salir con el adscrito',()=>{if(lost&&!lesson.rewarded){tubes+=3;lesson.rewarded=true;}lessonChange('escort');setTimeout(finishEscort,850);}]]);
 }else if(p==='escort')panel('Centro de enseñanza','De camino al campus','Sales del centro de enseñanza con el adscrito.',[['Continuar al campus',finishEscort]]);
}
function finishEscort(){if(s!==12||lesson?.phase!=='escort')return;pos={x:24,y:15};dir='down';lesson=null;scene(10);}
function shuffled(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function setLessonChoices(){lesson.choices=shuffled([0,1,2,3]);}
function beginBattle(){
 lesson={phase:'battle',index:3,wins:0,losses:0,turn:0,order:shuffled(cases.map((_,i)=>i)),choices:[],last:null,rewarded:false};setLessonChoices();
}
function answerLesson(i){
 if(lesson.phase!=='battle')return;
 const caseIndex=lesson.order[lesson.turn%lesson.order.length],correct=cases[caseIndex].correct===i;
 lesson.last={caseIndex,correct};if(correct)lesson.wins++;else lesson.losses++;
 lessonChange('feedback');
}
function continueLesson(){
 if(lesson.wins===3||lesson.losses===3){lessonChange('result');return;}
 lesson.turn++;setLessonChoices();lessonChange('battle');
}
function restart(){
 window.PokenConfirm({title:'Reiniciar partida',text:'Se borrarán el personaje, las insignias, la experiencia y los objetos guardados en este dispositivo.',onConfirm:()=>{
  try{localStorage.removeItem(KEY);localStorage.removeItem(PROGRESS);}catch{}
  saved=null;profile={gender:'Hombre',name:'',spec:null};pos={...spawn};dir='down';lesson=null;tubes=0;extra=0;walkFrom=null;scene(0);
 }});
}
START.onclick=()=>{};D.onclick=advance;$('#action').onclick=advance;
$('#back').onclick=()=>{if($('#gameConfirm'))return;if(s===10){D.hidden=true;hideMenu();}else if(s>0&&s<8){scene(Math.max(0,s-1));}else if(s===8){scene(7);}};
$('#save').onclick=()=>{if([10,11,12].includes(s)){const ok=store();if(s===10)dialog(ok?'¡Partida guardada!':'No se pudo guardar la partida.');else if(ok){const b=$('#save');b.textContent='Guardado';setTimeout(()=>b.textContent='Guardar',1200);}}};
$('#reset').onclick=restart;
document.querySelectorAll('[data-dir]').forEach(b=>{
 let delay,repeat;const stop=()=>{clearTimeout(delay);clearInterval(repeat);};
 b.onpointerdown=e=>{if(s!==10)return;e.preventDefault();stop();move(b.dataset.dir);delay=setTimeout(()=>{repeat=setInterval(()=>move(b.dataset.dir),150);},350);};
 b.onpointerup=stop;b.onpointercancel=stop;b.onpointerleave=stop;b.onclick=e=>{if(e.detail===0)move(b.dataset.dir);};
});
document.addEventListener('keydown',e=>{
 if($('#gameConfirm')||e.target.tagName==='INPUT'||(e.repeat&&s!==10))return;
 const d={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'}[e.key];
 if(d&&s===10){e.preventDefault();move(d);}
 else if(['Enter',' '].includes(e.key)&&e.target.tagName!=='BUTTON'){e.preventDefault();advance();}
 else if(e.key==='Escape')$('#back').click();
});
if(new URLSearchParams(location.search).get('resume')==='1'&&saved&&[10,11,12].includes(saved.s))resume();else scene(0);
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
function frame(t){
 if((s===4&&t-lessonTime<900)||(s===10&&walkFrom&&t-walkTime<180)||(s===11&&['arrive','exit','late'].includes(lesson?.phase)&&t-lessonTime<900))draw();
 requestAnimationFrame(frame);
}
document.addEventListener('pokenartready',draw);
requestAnimationFrame(frame);art.ready.then(()=>draw());
