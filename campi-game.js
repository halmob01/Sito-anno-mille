/* Vertical prototype for the fields lab. Reuses FeudoEconomy.season, not a second accounting engine.
   Seeded draw/hash copied from halmob01/laika src/core/turns.js @ 413de4bb0008593e6d96ec00aeca2120a5863b9a. */
(function(root,factory){const api=factory(typeof module==='object'?require('./economia.js'):root.FeudoEconomy);if(typeof module==='object')module.exports=api;else root.FeudoFieldGame=api;})(globalThis,function(E){
'use strict';
function hash(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619) >>> 0;
  return h;
}
function draw(seed, ...parts) {
  let t = hash(seed + '|' + parts.join('|')) + 0x6D2B79F5;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const YEARS=6;
const ids=Object.freeze(['convert','tools','buy','sell','safe']);
const events=Object.freeze({
 normal:{weather:1,tribute:7,price:1},
 drought:{weather:.60,tribute:7,price:1},
 rain:{weather:.75,tribute:7,price:1},
 fair:{weather:1,tribute:7,price:2},
 tribute:{weather:.9,tribute:12,price:1}
});
function initial(seed=0){if(!E.validSeed(seed))throw Error('Invalid seed');return {seed,model:{...E.initial(seed),coins:8,stock:10,market:true},history:[],shortage:0};}
function event(g){const y=g.model.year;if(y>=YEARS)return null;return ['normal',draw(g.seed,1)<.5?'drought':'rain','fair','tribute',draw(g.seed,4)<.5?'drought':'rain',draw(g.seed,5)<.5?'normal':'fair'][y];}
const costs=Object.freeze({convert:5,tools:5,buy:6,sell:0,safe:0});
function available(g,id,selected=[]){
 if(g.model.year>=YEARS||!ids.includes(id))return false;
 const orders=[...new Set([...selected,id])];
 if(orders.length>2||orders.some(x=>!ids.includes(x))||orders.reduce((sum,x)=>sum+costs[x],0)>g.model.coins)return false;
 if(orders.includes('sell')&&orders.includes('safe'))return false;
 if(orders.includes('buy')&&(orders.includes('sell')||orders.includes('safe')))return false;
 if(orders.includes('convert')&&g.model.fields!==2)return false;
 if(orders.includes('tools')&&g.model.rate>=12)return false;
 return true;
}
function step(g,orders){
 if(!Array.isArray(orders)||orders.length>2||new Set(orders).size!==orders.length||g.model.year>=YEARS||orders.some(id=>!available(g,id,orders)))throw Error('Invalid orders');
 const m=g.model,buy=orders.includes('buy'),convert=orders.includes('convert'),trade=orders.includes('sell')||orders.includes('safe'),tools=orders.includes('tools');
 // Buying grain and selling grain are mutually exclusive in a harvest. All orders must be affordable before harvest.
 const purchased=buy?8:0,buyCost=buy?costs.buy:0,conversion=convert?costs.convert:0;
 const e=events[event(g)],next=E.season({...m,fields:convert?3:m.fields,stock:m.stock+purchased,coins:m.coins-buyCost-conversion},{weather:e.weather,tributeDue:e.tribute,price:e.price,transitionFactor:convert?.7:1,sell:trade,save:orders.includes('safe')?20:5,invest:tools});
 const record={year:next.year,event:event(g),orders:[...orders],purchased,buyCost,conversion,fields:next.fields,stock:next.stock,coins:next.coins,people:next.people,rate:next.rate,ledger:{...next.ledger}};
 return {seed:g.seed,model:next,history:[...g.history,record],shortage:g.shortage+next.ledger.shortage};
}
function replay(seed,history){if(!Array.isArray(history)||history.length>YEARS)throw Error('Invalid history');return history.reduce((g,orders)=>step(g,orders),initial(seed));}
function goals(g){return {food:g.shortage===0,stock:g.model.stock>=15,coins:g.model.coins>=5};}
return {YEARS,ids,events,costs,initial,event,available,step,replay,goals};
});
