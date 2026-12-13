/* Anno Mille — dalla situazione del villaggio al modello della mappa di Feudo II (mappa.js).
 * La mappa resta derivata dallo stato: nessun dato proprio, nessun caso. */
(function(root,factory){const node=typeof module==='object'&&module.exports;const api=factory(node?require('./economia.js'):root.AnnoMilleEconomia,node?require('../mappa.js'):root.FeudoMap);if(node)module.exports=api;else root.AnnoMilleMappa=api;})(globalThis,function(E,M){
'use strict';
const projectIds=['mill','granary','bridge','workshops','market','housing','walls'];

// entry = voce dello storico del turno appena giocato (per siccità, razzie, case abbandonate, merci vendute).
function model(e,entry=null,year=1000){
 const r=E.rank(e),built={};
 for(const id of projectIds)if(e.built[id])built[id]=1;
 const houses=Math.max(3,Math.min(15,Math.round(e.people/6.5)));
 const lost=entry?.flow?.lost??0;
 return {
  people:e.people,fields:e.fields,year,rate:e.tools?11:10,artisans:e.artisans,merchants:e.merchants,
  market:Boolean(e.built.bridge||e.built.road||e.built.market||e.merchants),route:e.built.road?'fair':e.built.bridge||e.merchants?'local':'none',
  infrastructure:{built,site:null},settlement:r.id,stock:e.grain,coins:e.coins,
  houses,outside:Math.max(0,Math.min(12,Math.round((e.people-100)/7))),
  townhall:Boolean(e.built.townhall),cathedral:Boolean(e.built.cathedral),walls:Boolean(e.built.walls),gates:Boolean(e.built.walls),
  cleared:e.cleared,charter:e.charter,abandoned:lost?Math.min(houses-1,Math.ceil(lost/4)):0,
  raided:Boolean(entry?.flow?.raided),drought:entry?.weather==='poor',
  ledger:{sold:entry?.flow?.sold??0,goods:entry&&e.artisans?Math.min(e.artisans,6):0}
 };
}
function markup(e,entry,year,prefix='map',previous=null){return M.markup(model(e,entry,year),prefix,previous?model(previous.e,previous.entry,previous.year):null);}

// Le novità visibili sulla mappa dopo un turno, in parole semplici (massimo quattro).
function news(before,after,entry){
 const out=[];
 for(const n of entry?.notes??[])if(n.startsWith('built:'))out.push(n);
 const r0=E.rank(before).id,r1=E.rank(after).id;if(r0!==r1)out.push('rank:'+r1);
 if(entry?.flow?.raided)out.push('raid');
 if(entry?.flow?.lost)out.push('abandoned');
 if(after.people-before.people>=5)out.push('houses');
 if(entry?.weather==='poor')out.push('drought');
 if(after.charter&&!before.charter)out.push('charter');
 return out.slice(0,4);
}
return {model,markup,news};
});
