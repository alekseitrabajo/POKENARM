const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
class Element{
 constructor(){this.hidden=false;this.children=[];this.dataset={};this.style={};this.width=768;this.height=512;}
 replaceChildren(...a){this.children=a;} append(...a){this.children.push(...a);}
 setAttribute(){} getContext(){return new Proxy({}, {get:()=>()=>{},set:()=>true});}
 click(){this.onclick?.({preventDefault(){},detail:0});}
}
const elements=new Map(),el=id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id);};
const document={body:new Element(),querySelector:id=>id==='#gameConfirm'?null:el(id),getElementById:el,querySelectorAll:()=>[],createElement:()=>new Element(),addEventListener(){}};
const storage=new Map(),localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
let timers=[],confirmation,mipCalls=[],staffCalls=[];
const window={PokenArt:{fit:()=>true,staff:(...a)=>{staffCalls.push(a);return true;},mip:(...a)=>{mipCalls.push(a);return true;},background:()=>true,ready:{then(){}}},PokenConfirm:o=>{confirmation=o;}};
const location={search:'',protocol:'http:',href:''};
const ctx=vm.createContext({window,document,localStorage,location,URLSearchParams,navigator:{},performance:{now:()=>1000},requestAnimationFrame(){},setInterval:()=>1,clearInterval(){},setTimeout:fn=>{timers.push(fn);return timers.length;},clearTimeout(){},console});
const run=s=>vm.runInContext(s,ctx);
for(const f of ['academies.js','lesson.js','staff.js','intro.js'])run(fs.readFileSync('dist/'+f,'utf8'));
assert.equal(run('s'),0);
run("newGame();for(let i=0;i<4;i++){finishText();advance()}");assert.equal(run('s'),5);
run("profile.gender='Mujer';profile.name='Aleksei';scene(7);askAcademy(1,1)");
for(let i=0;i<3;i++)el('#storyActions').children[0].click();
assert.equal(run('s'),8);assert.equal(run('profile.spec'),1);
for(let spec=0;spec<4;spec++){
 run('profile.spec='+spec);
 const others=JSON.parse(run('JSON.stringify(teachingSpecs())'));
 assert.equal(others.length,3);assert.ok(!others.includes(spec));
}
run('profile.spec=1');

run('finishText();advance();finishText();advance()');assert.equal(run('s'),11);
el('#storyActions').children[0].click();
for(let i=0;i<3;i++){el('#storyActions').children[0].click();timers.pop()();}
assert.equal(run('lesson.phase'),'alone');el('#storyActions').children[0].click();el('#storyActions').children[0].click();
assert.equal(run('s'),12);
run("var previousLesson=lesson,previousLessonTime=lessonTime;s=11;lesson={phase:'late',index:3};lessonTime=0;drawLesson();");
assert.ok(mipCalls.some(a=>a[1]==='mip_4_femenino'&&a[8]==='#ed78ab'),'La protagonista debe usar la bata elegida');
const teacher=staffCalls.at(-1);
assert.equal(teacher[1],'att-gyne');
assert.ok(teacher[5]<=193-60,'El adscrito y la protagonista no deben superponerse');
run('s=12;lesson=previousLesson;lessonTime=previousLessonTime');

assert.ok(mipCalls.some(a=>a[1]==='mip_4_femenino'));
assert.ok(mipCalls.some(a=>a[1]==='mip_1_femenino'));
assert.ok(mipCalls.some(a=>a[1]==='mip_2_masculino'));
assert.ok(mipCalls.some(a=>a[1]==='mip_3_femenino'));
for(let i=0;i<3;i++){run('answerLesson((cases[lesson.order[lesson.turn]].correct+1)%4);continueLesson()');}
assert.equal(run('lesson.phase'),'result');el('#storyActions').children[0].click();timers.pop()();
assert.equal(run('s'),10);assert.equal(run('tubes'),3);
function route(start,end){
 const q=[[start,[]]],seen=new Set();
 while(q.length){const [p,path]=q.shift(),key=p.x+','+p.y;if(seen.has(key))continue;seen.add(key);
 if(p.x===end.x&&p.y===end.y)return path;
 for(const [d,dx,dy] of [['up',0,-1],['down',0,1],['left',-1,0],['right',1,0]]){
 const x=p.x+dx,y=p.y+dy;if(run('walkable('+x+','+y+')'))q.push([{x,y},[...path,d]]);
 }}throw Error('No walkable route');
}
for(const door of Object.values(JSON.parse(run('JSON.stringify(doors)')))){
 assert.ok(route({x:24,y:27},door).length,'Acceso al edificio '+JSON.stringify(door));
}
assert.equal(run('walkable(23,18)'),false,'La fuente debe bloquear el paso');
for(const d of route({x:24,y:15},{x:36,y:12}))run('move('+JSON.stringify(d)+')');
el('#menu').children[0].click();assert.equal(location.href,'./gimnasio.html');
run('restart()');assert.ok(confirmation);assert.ok(storage.has('pokenarm.intro.v1'));confirmation.onConfirm();
assert.equal(run('s'),0);assert.equal(storage.has('pokenarm.intro.v1'),false);
console.log('Introducción, confirmaciones, enseñanza, derrota, tubos, campus y reinicio correctos');
