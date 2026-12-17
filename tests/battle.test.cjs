const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
class Element{
 constructor(){this.classList={toggle(){}};this.dataset={};this.children=[];this.style={};}
 replaceChildren(...a){this.children=a;} append(...a){this.children.push(...a);}
 setAttribute(){} addEventListener(){} showModal(){}
 getContext(){return new Proxy({}, {get:()=>()=>{},set:()=>true});}
}
const els=new Map(),el=id=>{if(!els.has(id))els.set(id,new Element());return els.get(id);};
const document={getElementById:el,querySelector:()=>null,querySelectorAll:()=>[],createElement:()=>new Element(),addEventListener(){}};
const storage=new Map(),window={PokenArt:{fit:()=>true,background:()=>true}};
const ctx=vm.createContext({window,document,navigator:{},location:{protocol:'http:'},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},performance:{now:()=>0},requestAnimationFrame(){},setTimeout(){},console});
vm.runInContext(fs.readFileSync('dist/content.js','utf8'),ctx);
let game=fs.readFileSync('dist/game.js','utf8');game=game.replace(/\}\)\(\);\s*$/, 'window.test={startBattle,launch,finishLaunch,answer,impact,advance,read:()=>state,progress:()=>progress};})();');
vm.runInContext(game,ctx);
const t=window.test;
function begin(){t.startBattle();t.launch();t.finishLaunch();}
function pick(correct){const i=t.read().choices.findIndex(o=>!!o.correct===correct);assert.ok(i>=0);t.answer(i);t.impact();t.advance();}
begin();for(let i=0;i<3;i++)pick(true);
assert.equal(t.read().mode,'victory');assert.equal(t.progress().xp,400);assert.equal(t.progress().badge,true);
begin();for(let i=0;i<3;i++)pick(false);
assert.equal(t.read().mode,'defeat');assert.equal(JSON.parse(storage.get('pokenarm-progress-v1')).xp,400);
for(const f of fs.readdirSync('dist/art'))assert.ok(fs.statSync('dist/art/'+f).size>100);
console.log('Combate, victoria, derrota, progreso y recursos: correctos');
