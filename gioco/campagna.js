/* Anno Mille — campagna di 30 turni in 5 capitoli da 6, sul modello di Guerra totale:
 * notizia e dilemma, due ordini, anteprima esatta, resoconto, obiettivo di capitolo, allarme e finali descrittivi. */
(function(root,factory){const E=typeof module==='object'&&module.exports?require('./economia.js'):root.AnnoMilleEconomia;const api=factory(E);if(typeof module==='object'&&module.exports)module.exports=api;else root.AnnoMilleCampagna=api;})(globalThis,function(E){
'use strict';

// [capitolo, anni dei sei turni]: dal 1000 al 1265, passi di circa nove anni arrotondati a cinque.
const levels=[['land',[1000,1010,1020,1025,1035,1045]],['surplus',[1055,1065,1075,1080,1090,1100]],['fair',[1110,1120,1130,1135,1145,1155]],['borough',[1165,1175,1185,1190,1200,1210]],['town',[1220,1230,1240,1245,1255,1265]]];
const calendar=levels.flatMap(([id,years],level)=>years.map((year,i)=>({id,year,level,step:i}))).map((t,index)=>({...t,index}));
const TOTAL=calendar.length;

// Ordini: key = gruppo; due ordini dello stesso gruppo non si possono dare insieme.
const orders=[
 {id:'sell',key:'grain',min:0,policy:{grain:'sell'}},
 {id:'buy',key:'grain',min:0,policy:{grain:'buy'}},
 {id:'share',key:'grain',min:0,policy:{grain:'share'}},
 {id:'feast',key:'community',min:0,policy:{community:'feast'}},
 {id:'corvee',key:'community',min:0,policy:{community:'corvee'}},
 {id:'tax',key:'community',min:2,policy:{community:'tax'}},
 {id:'guard',key:'community',min:0,policy:{community:'guard'}},
 {id:'gift',key:'lord',min:0,policy:{lord:'gift'}},
 {id:'plead',key:'lord',min:0,policy:{lord:'plead'}},
 {id:'artisans',key:'work',min:1,policy:{work:'artisans'}},
 {id:'merchants',key:'work',min:2,policy:{work:'merchants'}},
 {id:'fields',key:'work',min:1,policy:{work:'fields'}},
 ...Object.keys(E.catalogue).map(id=>({id:'build-'+id,key:'project',min:E.catalogue[id].min,policy:{project:id}}))
];
// Luogo della mappa a cui appartiene ogni ordine: toccando un luogo si vedono i suoi ordini.
const places={fields:['rotation','tools','clear','fields','share'],granary:['granary','mill','sell','buy','share'],castle:['gift','plead','guard','charter','walls','corvee','tax'],market:['sell','buy','merchants','market','road','bridge','tax'],houses:['artisans','workshops','housing','housing2','feast','townhall'],church:['feast','cathedral','share']};
function placeOf(orderId){const id=orderId.replace(/^build-/,'');return Object.keys(places).filter(p=>places[p].includes(id));}

// Una decisione nei turni 1, 3 e 5 di ogni capitolo (indici pari).
const dilemmas={
 0:{id:'seed',options:[{id:'keep',trust:-4},{id:'eat',grain:10,yieldMult:.85}]},
 2:{id:'monks',options:[{id:'accept',tools:1,yieldMult:.9},{id:'refuse',trust:2}]},
 4:{id:'forest',options:[{id:'pay',coins:-3,trust:3,needCoins:3},{id:'without',trust:-3}]},
 6:{id:'lordmill',options:[{id:'accept',build:'mill',trust:-6},{id:'refuse',trust:2}]},
 8:{id:'pilgrims',options:[{id:'host',grain:-8,trust:4,people:3},{id:'refuse',trust:-2}]},
 10:{id:'neighbours',options:[{id:'help',grain:-10,trust:5,people:2},{id:'sell',grain:-10,coins:8,trust:-3}]},
 12:{id:'merchant',options:[{id:'partner',merchants:2,coins:-4},{id:'refuse'}]},
 14:{id:'fairday',options:[{id:'village',coins:-6,trust:4,people:4},{id:'lord',coins:3,trust:-2}]},
 16:{id:'toll',options:[{id:'pay',coins:-6,trust:2,needCoins:6},{id:'accept',tradeMult:.6,trust:-2}]},
 18:{id:'guild',options:[{id:'allow',trust:5,artisans:2},{id:'forbid',trust:-5,coins:4}]},
 20:{id:'plague',options:[{id:'close',tradeMult:0,people:-2},{id:'open',people:-8,trust:-4}]},
 22:{id:'school',options:[{id:'open',coins:-6,trust:4,artisans:1,needCoins:6},{id:'no',trust:-2}]},
 24:{id:'charter',options:[{id:'buy',coins:-20,charter:true,trust:10,needCoins:20},{id:'stay',trust:-6}]},
 26:{id:'youth',options:[{id:'welcome',people:8,grain:-10},{id:'limit',trust:-3}]},
 28:{id:'statutes',options:[{id:'all',coins:-4,trust:6,needCoins:4},{id:'rich',coins:6,trust:-6}]}
};

// Estrazione deterministica (stessa partita = stessi imprevisti): hash a 32 bit.
function draw(seed,index,salt=0){let x=(seed^Math.imul(index+1+salt*977,2654435761))>>>0;x=Math.imul(x^x>>>16,2246822507);x=Math.imul(x^x>>>13,3266489909);x^=x>>>16;return (x>>>0)/4294967296;}

function start(seed=1){
 if(!Number.isSafeInteger(seed))throw Error('invalid seed');
 return {version:1,seed,index:0,economy:E.initial(),history:[],alarm:0,collapsed:false};
}
const over=s=>s.collapsed||s.index>=TOTAL;

function current(s){
 if(over(s))return null;
 const t=calendar[s.index];
 const w=draw(s.seed,s.index);
 // Il primo turno ha sempre un'annata normale: si impara senza sfortuna.
 const weather=s.index===0?'fair':w<.25?'poor':w<.75?'fair':'good';
 const raid=t.level>=2&&!s.economy.built.walls&&draw(s.seed,s.index,7)<.2;
 return {...t,weather,raid,dilemma:dilemmas[s.index]??null};
}

function optionAllowed(s,o){return !o.needCoins||s.economy.coins>=o.needCoins;}

// Ordini visibili in questo turno, con il motivo se non si possono dare.
function choices(s,decision=null){
 const t=current(s);if(!t)return [];
 const fx=t.dilemma?.options.find(o=>o.id===decision)??{},gift=fx.build;
 // I costi si valutano dopo la decisione del turno (che può togliere o dare monete).
 const e={...s.economy,coins:Math.max(0,s.economy.coins+(fx.coins??0)),grain:Math.max(0,s.economy.grain+(fx.grain??0)),charter:s.economy.charter||Boolean(fx.charter),built:gift?{...s.economy.built,[gift]:true}:s.economy.built};
 return orders.filter(o=>o.min<=t.level).map(o=>{
  let why=null;
  if(o.policy.project){const c=E.canBuild(e,o.policy.project,t.level);if(!c.ok)why=c.why==='cost'?'cost':c.why;}
  if(o.id==='corvee')why=null; // vale solo insieme a un cantiere: controllato nell'anteprima
  if(o.id==='artisans'&&e.artisans>=E.artisanCap(e))why=e.built.workshops?'full':'needWorkshops';
  if(o.id==='merchants'&&!e.built.road)why='needRoad';
  else if(o.id==='merchants'&&e.merchants>=E.merchantCap(e))why='full';
  if(o.id==='fields'&&!e.artisans&&!e.merchants)why='nobody';
  if(o.id==='feast'&&e.coins<E.params.feast.coins)why='cost';
  if(o.id==='gift'&&(e.coins<E.params.gift.coins||e.charter))why=e.charter?'charter':'cost';
  if(o.id==='plead'&&(t.weather!=='poor'||e.charter))why=e.charter?'charter':'notPoor';
  return {...o,why,cost:o.policy.project?E.catalogue[o.policy.project].cost:o.id==='feast'?E.params.feast.coins:o.id==='gift'?E.params.gift.coins:0};
 }).filter(o=>o.why!=='done'&&o.why!=='later'&&!(gift&&o.policy.project===gift));
}
const available=(s,decision=null)=>choices(s,decision).filter(o=>!o.why);

function effectsFor(t,decision){
 const d=t.dilemma;
 if(d&&decision===null)throw Error('dilemma decision required');
 if(!d&&decision!==null)throw Error('unexpected decision');
 if(!d)return {};
 const o=d.options.find(x=>x.id===decision);if(!o)throw Error('unknown option');
 const {id,needCoins,...fx}=o;return fx;
}
function context(s,t,decision){return {weather:t.weather,raid:t.raid,level:t.level,effects:effectsFor(t,decision)};}
function policyFor(s,ids,decision=null){
 if(!Array.isArray(ids)||ids.length!==2||new Set(ids).size!==2)throw Error('two distinct orders required');
const list=available(s,decision);const chosen=ids.map(id=>list.find(o=>o.id===id));
 if(chosen.some(o=>!o))throw Error('unavailable order');
 if(chosen[0].key===chosen[1].key)throw Error('conflicting orders');
 return Object.assign({},chosen[0].policy,chosen[1].policy);
}

function preview(s,ids,decision=null){
 const t=current(s);if(!t)throw Error('campaign over');
 const d=t.dilemma?.options.find(o=>o.id===decision);
 if(d&&!optionAllowed(s,d))throw Error('option unaffordable');
 const result=E.cycle(s.economy,policyFor(s,ids,decision),context(s,t,decision));
 return {result,turn:t,ids:[...ids],decision};
}
const snapshot=e=>({grain:e.grain,coins:e.coins,people:e.people,trust:e.trust,points:E.points(e)});
// Effetto di un solo ordine rispetto a non darlo (stessa decisione del turno): mostrato sotto ogni ordine.
function previewOrder(s,id,decision=null){
 const t=current(s);if(!t)return null;
 const dec=t.dilemma?(decision??t.dilemma.options.find(x=>optionAllowed(s,x)).id):null;
 const o=available(s,dec).find(x=>x.id===id);if(!o)return null;
 try{
  const ctx=context(s,t,dec);
  const base=E.cycle(s.economy,{},ctx),next=E.cycle(s.economy,o.policy,ctx);
  const a=snapshot(base.state),b=snapshot(next.state);
  return Object.fromEntries(Object.keys(a).map(k=>[k,b[k]-a[k]]));
 }catch{return null;}
}
// Ciò che si sa prima di decidere: clima dell'anno, fabbisogno, scorte di sicurezza, razzie.
function outlook(s){
 const t=current(s);if(!t)return null;
 const e=s.economy;
 return {weather:t.weather,raid:t.raid,need:e.people,storage:e.built.granary?E.params.granaryStorage:E.params.storage,housing:E.housing(e)};
}

const objectives={
 land:(e,h)=>e.fields===3&&h.every(x=>x.gap===0),
 surplus:(e)=>(e.built.mill||e.built.granary)&&e.people>=50,
 fair:(e)=>Boolean(e.built.road),
 borough:(e)=>E.rank(e).index>=2,
 town:(e)=>E.rank(e).index>=3
};
// Avanzamento dell'obiettivo del capitolo in corso, condizione per condizione (barra della missione).
// Descrive lo stato, non suggerisce ordini. done = condizione soddisfatta ora; failed = non più recuperabile in questo capitolo.
function progress(s){
 const t=current(s);if(!t)return null;
 const e=s.economy,inLevel=s.history.filter(x=>calendar[x.index].level===t.level),pts=E.points(e),at=id=>E.ranks.find(r=>r[0]===id)[1];
 const items={
  land:[{id:'fields',value:e.fields,target:3,done:e.fields>=3},{id:'fed',done:inLevel.every(x=>x.gap===0),failed:inLevel.some(x=>x.gap>0)}],
  surplus:[{id:'store',done:Boolean(e.built.mill||e.built.granary)},{id:'people',value:e.people,target:50,done:e.people>=50}],
  fair:[{id:'bridge',done:Boolean(e.built.bridge),step:true},{id:'road',done:Boolean(e.built.road)}],
  borough:[{id:'borough',value:pts,target:at('borough'),done:pts>=at('borough')}],
  town:[{id:'town',value:pts,target:at('town'),done:pts>=at('town')}]
 }[t.id];
 const turns=levels[t.level][1].length;
 return {id:t.id,level:t.level,step:t.step,turns,left:turns-t.step,items,met:Boolean(objectives[t.id](e,inLevel))};
}
const chapterReward=5;
const crisisTurn=(e,gap)=>gap>=6||e.trust<=15;

function advance(s,ids,decision=null){
 const p=preview(s,ids,decision),r=p.result,e0=r.state;
 const stressed=crisisTurn(e0,r.gap),alarm=stressed?s.alarm+1:Math.max(0,s.alarm-1);
 const entry={index:s.index,year:p.turn.year,ids:p.ids,decision,weather:p.turn.weather,raid:p.turn.raid,gap:r.gap,flow:r.flow,built:r.built,notes:r.notes,
  after:snapshot(e0),rank:E.rank(e0).id,stressed};
 let economy=e0;
 const last=!calendar[s.index+1]||calendar[s.index+1].level!==p.turn.level;
 if(last){
  const inLevel=[...s.history,entry].filter(x=>calendar[x.index].level===p.turn.level);
  const met=Boolean(objectives[p.turn.id](e0,inLevel));
  entry.chapter={id:p.turn.id,met};
  if(met)economy={...e0,trust:Math.min(100,e0.trust+chapterReward)};
 }
 return {...s,index:s.index+1,economy,alarm,collapsed:alarm>=3,history:[...s.history,entry]};
}

// Finali descrittivi: raccontano che posto è diventato il villaggio, non danno un voto.
function ending(s){
 const e=s.economy,r=E.rank(e);
 if(s.collapsed)return 'collapse';
 if(r.index>=3&&e.charter)return 'freecity';
 if(r.index>=3)return e.trust<40?'unjust':'lordcity';
 if(r.index>=2)return e.trust<40?'unjust':'borough';
 return 'village';
}
function facts(s){
 const h=s.history,used={};
 for(const x of h)for(const id of x.ids)used[id]=(used[id]??0)+1;
 return {
  famineTurns:h.filter(x=>x.gap>0).length,lost:h.reduce((n,x)=>n+x.flow.lost,0),
  lowestTrust:Math.min(100,...h.map(x=>x.after.trust)),
  built:[...new Set(h.flatMap(x=>x.notes.filter(n=>n.startsWith('built:')).map(n=>n.slice(6))))].filter(b=>!['tools','clear','rotation'].includes(b)),
  raids:h.filter(x=>x.flow.raided).length,droughts:h.filter(x=>x.weather==='poor').length,
  topOrders:Object.entries(used).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,3).map(([id])=>id),
  chapters:h.filter(x=>x.chapter).map(x=>x.chapter),
  series:h.map(x=>({year:x.year,...x.after,rank:x.rank}))
 };
}
// Punteggio per la classifica di classe (0-100), solo a partita finita: 12 per capitolo riuscito,
// 5 per gradino raggiunto (fino a citta = 20), fiducia/5 (fino a 20). Se il villaggio crolla contano solo i capitoli.
const SCORE_MAX=100;
function score(s){
 if(!over(s))return null;
 const chapters=s.history.filter(x=>x.chapter?.met).length,e=s.economy;
 const part={chapters:chapters*12,rank:s.collapsed?0:E.rank(e).index*5,trust:s.collapsed?0:Math.floor(Math.max(0,Math.min(100,e.trust))/5)};
 return {...part,met:chapters,total:Math.min(SCORE_MAX,part.chapters+part.rank+part.trust)};
}
function summary(s){return {finished:over(s),collapsed:s.collapsed,ending:ending(s),turns:s.index,initial:E.initial(),final:s.economy,facts:facts(s)};}

return {levels,calendar,TOTAL,orders,places,placeOf,dilemmas,start,current,choices,available,optionAllowed,preview,previewOrder,outlook,objectives,progress,chapterReward,advance,ending,facts,summary,snapshot,draw,score,SCORE_MAX};
});
