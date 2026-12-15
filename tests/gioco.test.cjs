const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../gioco/economia.js'),C=require('../gioco/campagna.js');

function pick(s){
 // Strategia di riferimento: prima nessuno senza cibo, poi un cantiere, poi vendere; sempre la prima opzione possibile del dilemma.
 const t=C.current(s);
 const d=t.dilemma?t.dilemma.options.find(o=>C.optionAllowed(s,o)).id:null;
 const list=C.available(s,d);let best=null,bv=-Infinity;
 for(const a of list)for(const b of list){
  if(a.id>=b.id||a.key===b.key)continue;
  let r;try{r=C.preview(s,[a.id,b.id],d).result;}catch{continue;}
  const v=-r.gap*100+(a.key==='project'||b.key==='project'?10:0)+(a.id==='sell'||b.id==='sell'?2:0)+E.points(r.state)*.01;
  if(v>bv){bv=v;best=[a.id,b.id];}
 }
 return [best,d];
}
function playAll(seed){let s=C.start(seed);while(C.current(s)){const [ids,d]=pick(s);s=C.advance(s,ids,d);}return s;}

test('calendario: 30 turni, 5 capitoli da 6 turni, anni crescenti dal 1000 al 1265',()=>{
 assert.equal(C.TOTAL,30);
 assert.deepEqual(C.levels.map(l=>l[1].length),[6,6,6,6,6]);
 assert.equal(C.calendar[0].year,1000);assert.equal(C.calendar.at(-1).year,1265);
 // una decisione nei turni 1, 3 e 5 di ogni capitolo
 assert.deepEqual(Object.keys(C.dilemmas).map(Number),C.calendar.filter(t=>t.step%2===0).map(t=>t.index));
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
 assert.equal(T.t('turn',{n:3,total:30}),'Turno 3 di 30');
 const R=require('../gioco/ripasso.js');assert.ok(R.chapters);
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

test('barra della missione: avanzamento coerente con l’obiettivo del capitolo, senza mutare lo stato',()=>{
 const T=require('../gioco/testi.js');
 for(const seed of [1,2,3]){
  let s=C.start(seed);
  while(C.current(s)){
   const before=JSON.stringify(s),p=C.progress(s),t=C.current(s);
   assert.equal(JSON.stringify(s),before);
   assert.equal(p.id,t.id);assert.equal(p.turns,6);assert.equal(p.step,t.step);assert.equal(p.left,6-t.step);
   assert.ok(p.items.length>=1);
   for(const it of p.items){
    assert.equal(typeof it.done,'boolean');
    assert.ok(Object.hasOwn(T.it,'progress.'+it.id),'testo progress.'+it.id);
    if('value' in it)assert.ok(Number.isFinite(it.value)&&Number.isFinite(it.target));
   }
   // Se l'obiettivo risulta raggiunto, tutte le condizioni (esclusi i passaggi intermedi) sono fatte, e viceversa.
   const needed=p.items.filter(x=>!x.step);
   assert.equal(p.met,needed.every(x=>x.done&&!x.failed),'seed '+seed+' turno '+s.index);
   const [ids,d]=pick(s);s=C.advance(s,ids,d);
  }
 }
 // Prima condizione del capitolo 1: «nessuno senza cibo» si perde con un turno di fame e non torna più.
 let s=C.start(4);s={...s,economy:{...s.economy,grain:0,people:60}};
 const t=C.current(s);const d=t.dilemma.options[0].id;const list=C.available(s,d);
 s=C.advance(s,[list.find(o=>o.key==='community').id,list.find(o=>o.id==='sell').id],d);
 const fed=C.progress(s).items.find(x=>x.id==='fed');
 assert.equal(fed.failed,true);assert.equal(fed.done,false);
});

test('fine capitolo: una domanda per capitolo, opzioni ben formate e ordine mostrato stabile e vario',()=>{
 const R=require('../gioco/ripasso.js');
 assert.deepEqual(Object.keys(R.chapters).sort(),C.levels.map(l=>l[0]).sort());
 const shown=[0,0,0];
 for(const [id,q] of Object.entries(R.chapters)){
  assert.equal(q.options.length,3,id);
  assert.equal(new Set(q.options.map(o=>o.id)).size,3);
  assert.ok(q.options.some(o=>o.id===q.answer));
  assert.equal(q.recap.length,3);
  for(const o of q.options){assert.ok(o.feedback.length>20,id+' '+o.id);if(o.id!==q.answer)assert.ok(o.error,id+' '+o.id+' senza errore tipico');}
  // la risposta giusta non è sempre la più lunga e resta fra 0,85 e 1,15 della sbagliata più lunga
  const right=q.options.find(o=>o.id===q.answer).text.length,longest=Math.max(...q.options.filter(o=>o.id!==q.answer).map(o=>o.text.length));
  assert.ok(right/longest>=.85&&right/longest<=1.15,id+' '+right/longest);
  // la risposta giusta non compare parola per parola nel ripasso mostrato dopo
  assert.ok(!q.recap.some(r=>r.includes(q.options.find(o=>o.id===q.answer).text.replace(/\.$/,''))));
  for(let seed=1;seed<=300;seed++){const o=R.order(seed,id);assert.deepEqual([...o].sort(),['a','b','c']);assert.deepEqual(R.order(seed,id),o);shown[o.indexOf(q.answer)]++;}
 }
 const total=shown.reduce((a,b)=>a+b);
 for(const n of shown)assert.ok(n/total>.25&&n/total<.42,'posizioni mostrate '+shown.join('/'));
 const lengths=Object.values(R.chapters).filter(q=>{const r=q.options.find(o=>o.id===q.answer).text.length;return q.options.every(o=>o.id===q.answer||o.text.length<r);});
 assert.ok(lengths.length<=2,'la giusta è la più lunga in '+lengths.length+' domande su 5');
});
