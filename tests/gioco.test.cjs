const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../gioco/economia.js'),C=require('../gioco/campagna.js');

function pick(s){
 // Strategia di riferimento: un cantiere quando possibile, altrimenti vendi; sempre la prima opzione possibile del dilemma.
 const t=C.current(s);
 const d=t.dilemma?t.dilemma.options.find(o=>C.optionAllowed(s,o)).id:null;
 const list=C.available(s,d);
 const project=list.find(o=>o.key==='project');
 const a=project??list.find(o=>o.key==='community'&&o.id!=='corvee');
 const b=list.find(o=>o.key!==a.key&&(o.id==='sell'||o.key==='grain'))??list.find(o=>o.key!==a.key);
 return [[a.id,b.id],d];
}
function playAll(seed){let s=C.start(seed);while(C.current(s)){const [ids,d]=pick(s);s=C.advance(s,ids,d);}return s;}

test('calendario: 20 turni, 5 capitoli da 4 turni, anni crescenti',()=>{
 assert.equal(C.TOTAL,20);
 assert.deepEqual(C.levels.map(l=>l[1].length),[4,4,4,4,4]);
 for(let i=1;i<C.calendar.length;i++)assert.ok(C.calendar[i].year>C.calendar[i-1].year);
});

test('stessa partita, stessi imprevisti; il primo anno è sempre normale',()=>{
 for(let seed=1;seed<30;seed++){
  const a=C.start(seed),b=C.start(seed);
  assert.deepEqual(C.current(a),C.current(b));
  assert.equal(C.current(a).weather,'fair');
 }
 assert.deepEqual(playAll(5),playAll(5));
});

test('anteprima esatta e senza effetti sullo stato',()=>{
 let s=C.start(3);
 while(C.current(s)){
  const [ids,d]=pick(s),frozen=structuredClone(s);
  const p=C.preview(s,ids,d);
  assert.deepEqual(s,frozen);
  const next=C.advance(s,ids,d);
  const exp=C.snapshot(p.result.state);
  const got=next.history.at(-1).after;
  assert.deepEqual(got,exp);
  s=next;
 }
});

test('regole degli ordini: due, diversi, di gruppi diversi; dilemma obbligatorio',()=>{
 const s=C.start(1);
 assert.throws(()=>C.preview(s,['sell'],'keep'),/two distinct/);
 assert.throws(()=>C.preview(s,['sell','sell'],'keep'),/two distinct/);
 assert.throws(()=>C.preview(s,['sell','buy'],'keep'),/conflicting/);
 assert.throws(()=>C.preview(s,['sell','feast'],null),/dilemma decision required/);
 assert.throws(()=>C.preview(s,['sell','build-mill'],'keep'),/unavailable/); // il mulino arriva nel secondo capitolo
 assert.ok(C.preview(s,['sell','feast'],'keep'));
});

test('bilancio del grano: apertura + entrate - uscite = chiusura',()=>{
 let s=C.start(11);
 while(C.current(s)){
  const t=C.current(s),[ids,d]=pick(s),p=C.preview(s,ids,d),f=p.result.flow;
  const fx=t.dilemma?.options.find(o=>o.id===d)??{};
  const start=Math.max(0,s.economy.grain+(fx.grain??0));
  assert.equal(start+f.harvest-f.tribute-f.raided+f.bought-f.eaten-f.shared-f.sold-f.spoiled,p.result.state.grain);
  assert.ok(p.result.state.grain>=0&&p.result.state.coins>=0&&p.result.state.people>=10);
  s=C.advance(s,ids,d);
 }
});

test('la rotazione triennale: primo raccolto più scarso, poi più grano',()=>{
 const base=E.initial(),ctx={weather:'fair',level:0};
 const now=E.cycle(base,{},ctx),rotated=E.cycle(base,{project:'rotation'},ctx);
 assert.ok(rotated.flow.harvest<now.flow.harvest);
 const after=E.cycle(rotated.state,{},ctx),stay=E.cycle(now.state,{},ctx);
 assert.ok(after.flow.harvest>stay.flow.harvest);
});

test('mura contro le razzie; la carta abbassa il tributo',()=>{
 const e=E.initial();e.grain=100;e.coins=50;
 const raided=E.cycle(e,{},{weather:'fair',raid:true,level:2});
 const walled=E.cycle({...e,built:{walls:true}},{},{weather:'fair',raid:true,level:2});
 assert.ok(raided.flow.raided>0);assert.equal(walled.flow.raided,0);
 const lord=E.cycle(e,{},{weather:'fair',level:4}),free=E.cycle({...e,charter:true},{},{weather:'fair',level:4});
 assert.ok(free.flow.tribute<lord.flow.tribute);
});

test('tre turni di crisi di fila: il villaggio crolla',()=>{
 let s=C.start(2);s={...s,economy:{...s.economy,grain:0,people:120,trust:10}};
 for(let i=0;i<3&&C.current(s);i++){const [ids,d]=pick(s);s=C.advance(s,ids,d);}
 assert.equal(s.collapsed,true);
 assert.equal(C.current(s),null);
 assert.equal(C.ending(s),'collapse');
});

test('la strategia di riferimento arriva in fondo e la mappa ha di che cambiare',()=>{
 for(const seed of [1,2,3,4,5,6,7,8]){
  const s=playAll(seed),sum=C.summary(s);
  assert.equal(sum.finished,true);
  assert.equal(s.collapsed,false,'seed '+seed);
  assert.ok(E.rank(s.economy).index>=2,'seed '+seed+' rank '+E.rank(s.economy).id);
  assert.ok(sum.facts.built.length>=5);
  assert.equal(sum.facts.chapters.length,5);
 }
});

test('ogni turno offre almeno due gruppi di ordini possibili',()=>{
 for(const seed of [1,9,17]){
  let s=C.start(seed);
  while(C.current(s)){
   const keys=new Set(C.available(s).filter(o=>o.id!=='corvee').map(o=>o.key));
   assert.ok(keys.size>=2,'turno '+s.index);
   const [ids,d]=pick(s);s=C.advance(s,ids,d);
  }
 }
 // Anche senza monete e senza grano
 let s=C.start(4);s={...s,economy:{...s.economy,coins:0,grain:0}};
 assert.ok(new Set(C.available(s).filter(o=>o.id!=='corvee').map(o=>o.key)).size>=2);
});

test('ogni ordine ha un luogo sulla mappa',()=>{
 for(const o of C.orders)assert.ok(C.placeOf(o.id).length>=1,o.id);
});

test('testi: ogni chiave usata dal gioco esiste',()=>{
 const T=require('../gioco/testi.js'),has=k=>Object.hasOwn(T.it,k),miss=[];
 const need=k=>{if(!has(k))miss.push(k);};
 for(const o of C.orders){need('action.'+o.id);need('action.desc.'+o.id);for(const p of C.placeOf(o.id))need('place.'+p);need('group.'+o.key);}
 for(const id of Object.keys(E.catalogue))need('project.'+id);need('project.charter');
 for(const d of Object.values(C.dilemmas)){need('dilemma.'+d.id);for(const o of d.options){need('dilemma.'+d.id+'.'+o.id);need('dilemma.'+d.id+'.'+o.id+'.desc');}}
 for(const [id] of C.levels){need('level.'+id);need('chapter.'+id+'.body');need('objective.'+id);}
 for(let i=0;i<C.TOTAL;i++)need('news.'+i);
 for(const [id] of E.ranks)need('rank.'+id);
 for(const w of ['good','fair','poor'])need('weather.'+w);
 for(const e of ['collapse','freecity','lordcity','unjust','borough','village']){need('ending.'+e+'.title');need('ending.'+e+'.body');}
 for(const w of ['cost','requires','needWorkshops','needRoad','full','nobody','notPoor','charter'])need('why.'+w);
 for(const k of ['hunger','rotation','trust','crowded','charter','save','invest'])need('advice.'+k);
 for(const k of ['built','rank','raid','abandoned','houses','drought','charter'])need('mapnews.'+k);
 // Chiavi scritte per esteso nell'interfaccia
 const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'../gioco/app.js'),'utf8');
 for(const m of src.matchAll(/\bt\('([a-zA-Z.]+)'/g))if(!m[1].endsWith('.'))need(m[1]);
 assert.deepEqual([...new Set(miss)],[]);
 assert.equal(T.t('turn',{n:3,total:20}),'Turno 3 di 20');
});

test('punteggio di classe: solo a fine partita, tra 0 e 100, coerente con capitoli, livello e fiducia',()=>{
 assert.equal(C.score(C.start(5)),null);
 for(const seed of [1,2,3,7,11]){
  let s=C.start(seed);
  while(C.current(s)){const [ids,d]=pick(s);s=C.advance(s,ids,d);}
  const r=C.score(s);
  assert.ok(r.total>=0&&r.total<=C.SCORE_MAX);
  assert.equal(r.chapters,12*s.history.filter(x=>x.chapter?.met).length);
  if(s.collapsed)assert.equal(r.total,r.chapters);
  else assert.equal(r.total,r.chapters+r.rank+r.trust);
 }
});

test('classifica: il quiz resta feudo-ii su 8, Anno Mille ha una chiave separata su 100',()=>{
 const F=require('../classifica.js');
 assert.equal(F.game,'feudo-ii');assert.equal(F.max,8);
 const A=F.make({game:'anno-mille',max:100,storage:'anno-mille:classe:v1'});
 assert.equal(A.game,'anno-mille');assert.equal(A.max,100);
 assert.notEqual(A.load,F.load);
});
