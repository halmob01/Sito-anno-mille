/* Deterministic teaching model. All quantities and coefficients are hypothetical. */
(function(root,factory){const api=factory(typeof module==='object'?require('./agricoltura.js'):root.Agricoltura);if(typeof module==='object')module.exports=api;else root.FeudoEconomy=api;})(globalThis,function(A){
'use strict';
const validSeed=seed=>Number.isInteger(seed)&&seed>=0&&seed<=0xffffffff;
const initial=seed=>({fields:2,hectares:12,rate:10,people:40,artisans:0,stock:5,coins:0,market:false,route:'none',year:0,ledger:null,...(validSeed(seed)?{eventSeed:seed}: {})});
// A seed belongs to a game, never to a redraw or preview. Zero/absent preserves the previous scenario.
function marketEvent(s){return ['harvest','bridge','drought'][validSeed(s.eventSeed)?s.eventSeed%3:0];}
function conditions(s){const eventId=marketEvent(s),aftermath=s.aftermath||null;
 return {marketEvent:eventId,weather:eventId==='drought'?.65:eventId==='bridge'?1:.8,travel:eventId==='bridge'?6:3,followingWeather:aftermath==='drought'?.9:1,extraToll:aftermath==='bridge'?2:0,extraMaterial:s.ironShortage?1:0};
}
function borgoEvent(s){return validSeed(s.eventSeed)&&Math.floor(s.eventSeed/3)%2===1?'iron':s.route==='fair'?'order':'local_demand';}
function trade(s,p,choice){const c=conditions(s),fair=choice==='fiera',sell=choice!=='conserva';const aftermath=c.marketEvent==='harvest'?null:c.marketEvent;
 const n=season({...s,market:true,route:fair?'fair':'local'},{sell,weather:c.weather,save:sell?(p?.reserve??5):15,fee:fair?c.travel:0,price:fair?2:1});
 return {...n,...(aftermath?{aftermath}:{}),ledger:{...n.ledger,eventId:c.marketEvent}};
}
function specialize(s,recruits){const id=borgoEvent(s),c=conditions(s),n=season(s,{sell:true,migrate:recruits,weather:c.followingWeather});return {...n,...(id==='iron'?{ironShortage:true}:{}),ledger:{...n.ledger,eventId:id,carryDrought:c.followingWeather<1}};}
function terms(s,choice,p){
 const charter=choice==='autonomia'&&p?.charter===true;
 const tribute=choice==='patto'?(p?.tribute??7):charter?5:7;
 const settlement=choice==='patto'?(7-tribute)*2:charter?5:0;
 const reserve=choice==='riserva_comune'?(p?.commonReserve??15):choice==='autonomia'?5:8;
 return {charter,tribute,settlement,reserve,government:charter?'recognized':choice==='autonomia'?'association':choice==='patto'?'agreement':'common'};
}
function govern(s,choice,p){const c=conditions(s),local=choice==='riserva_comune',autonomy=choice==='autonomia',fair=!local&&s.route==='fair',fee=fair?(autonomy?4:2)+c.extraToll:0,t=terms(s,choice,p);
 const n=season(local?{...s,route:'local'}:s,{sell:true,save:t.reserve,tributeDue:t.tribute,workshop:true,materialPrice:(autonomy?1:2)+c.extraMaterial,goodsPrice:fair?7:5,fee});
 // The proposed agreement is valid only when payment and grain obligation can be met.
 const paid=t.settlement<=n.coins&&n.ledger.unpaidTribute===0&&n.ledger.fee===fee?t.settlement:0;
 return {...n,coins:n.coins-paid,government:t.government,ledger:{...n.ledger,tributeDue:t.tribute,settlement:paid,settlementDue:t.settlement,commonReserve:local?t.reserve:0,extraToll:fair?c.extraToll:0,extraMaterial:c.extraMaterial}};
}
function season(s,{weather=1,transitionFactor=1,tributeDue=7,save=5,sell=false,invest=false,migrate=false,fee=0,price=1,workshop=false,goodsPrice=5,materialPrice=2,laborFactor=null,marketBonus=0,goodsLimit=Infinity,exchange=null,millingFactor=1}={}){
 if(!Number.isInteger(tributeDue)||tributeDue<0||!Number.isFinite(weather)||weather<0||weather>2||!Number.isInteger(save)||save<0||!Number.isInteger(fee)||fee<0)throw Error('Invalid season');
 // Specialization reduces agricultural labor in subsequent seasons.
 if(!Number.isSafeInteger(marketBonus)||marketBonus<0||!(goodsLimit===Infinity||Number.isSafeInteger(goodsLimit)&&goodsLimit>=0))throw Error('Invalid production limit');
 if(laborFactor!==null&&(!Number.isFinite(laborFactor)||laborFactor<0||laborFactor>1))throw Error('Invalid labor factor');
 if(!Number.isFinite(millingFactor)||millingFactor<1||millingFactor>1.2)throw Error('Invalid processing factor');
 const labor=laborFactor??Math.max(.5,1-s.artisans/s.people);
 const potential=Math.floor(A.harvest(s.hectares,s.fields,s.rate*weather*labor*millingFactor));
 const harvest=Math.floor(A.harvest(s.hectares,s.fields,s.rate*weather*labor*millingFactor*transitionFactor));
 const seed=8,tribute=tributeDue;
 const market=exchange?exchange({available:harvest+s.stock,need:seed+tribute+s.people,reserve:save,coins:s.coins,investmentReserve:invest?5:0,allowSale:sell&&s.market}):null;
 const available=harvest+s.stock+(market?.purchased??0);
 const paidSeed=Math.min(seed,available),paidTribute=Math.min(tribute,available-paidSeed);
 const food=Math.min(s.people,available-paidSeed-paidTribute),shortage=s.people-food;
 const remaining=available-paidSeed-paidTribute-food;
 const stock=Math.min(save,remaining),surplus=remaining-stock;
 const sold=market?market.sold:sell&&s.market?surplus:0;
 const craftBudget=market?s.coins-market.buyCost-market.fee-(invest?5:0):s.coins;
 const goods=workshop&&s.market?Math.min(s.artisans,Math.floor(craftBudget/materialPrice),goodsLimit):0,materialCost=goods*materialPrice,goodsRevenue=goods*goodsPrice,grainRevenue=market?market.grainRevenue:sold*price+Math.min(sold,marketBonus);
 const grossCoins=s.coins+grainRevenue+goodsRevenue-materialCost-(market?.buyCost??0),paidFee=market?market.fee:Math.min(fee,grossCoins),coins=grossCoins-paidFee;
 const investment=invest&&coins>=5?5:0;
 const people=shortage?Math.max(1,s.people-Math.ceil(shortage/4)):s.people+(surplus+stock>=10?2:0);
 const recruits=migrate===true?2:migrate||0;
 const artisans=recruits&&s.market&&shortage===0&&surplus>=2*recruits+1?Math.min(people,s.artisans+recruits):Math.min(people,s.artisans);
 return {...s,year:s.year+1,rate:s.rate+(investment?1:0),people,artisans,stock:stock+surplus-sold,coins:coins-investment,ledger:{harvest,transitionLoss:potential-harvest,opening:s.stock+(market?.purchased??0),...(market?{market:market.quote,marketPurchased:market.purchased,marketBuyCost:market.buyCost}:{}),seed:paidSeed,tribute:paidTribute,unpaidSeed:seed-paidSeed,unpaidTribute:tribute-paidTribute,food,shortage,reserve:stock,surplus,sold,investment,fee:paidFee,weather,grainRevenue,goods,materialCost,goodsRevenue}};
}
// The opening agricultural campaign is an extension of the same ledger.
// Seeded hash/draw: laika src/core/turns.js @ 413de4bb0008593e6d96ec00aeca2120a5863b9a.
const fieldCampaign=(function(E){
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
function eventAt(seed,y){if(!E.validSeed(seed)||!Number.isSafeInteger(y)||y<0)throw Error('Invalid event index');const opening=['normal',draw(seed,1)<.5?'drought':'rain','fair','tribute',draw(seed,4)<.5?'drought':'rain',draw(seed,5)<.5?'normal':'fair'];if(y<YEARS)return opening[y];const choices=Object.keys(events);return choices[Math.floor(draw(seed,'cycle',y)*choices.length)];}
function event(g){return g.model.year>=YEARS?null:eventAt(g.seed,g.model.year);}
const costs=Object.freeze({convert:5,tools:5,buy:6,sell:0,safe:0});
function validOrders(m,orders){
 if(!Array.isArray(orders)||new Set(orders).size!==orders.length||orders.length>2||orders.some(x=>!ids.includes(x))||orders.reduce((sum,x)=>sum+costs[x],0)>m.coins)return false;
 if(orders.includes('sell')&&orders.includes('safe'))return false;
 if(orders.includes('buy')&&(orders.includes('sell')||orders.includes('safe')))return false;
 if(orders.includes('convert')&&m.fields!==2)return false;
 if(orders.includes('tools')&&m.rate>=12)return false;
 return true;
}
function available(g,id,selected=[]){return g.model.year<YEARS&&ids.includes(id)&&validOrders(g.model,[...new Set([...selected,id])]);}
// One production cycle shared by the six-harvest adapter and the multiscale campaign.
function resolveCycle(m,orders,eventId,tradePolicy='hold',fertilityFactor=1,production={}){
 if(!production||Object.keys(production).some(k=>!['laborFactor','workshop','goodsLimit','goodsPrice','materialPrice','marketBonus','exchange','millingFactor','tributeDue','save'].includes(k)))throw Error('Invalid production options');
 if(!Number.isFinite(fertilityFactor)||fertilityFactor<.5||fertilityFactor>1.2)throw Error('Invalid fertility factor');
 if(!validOrders(m,orders)||!Object.prototype.hasOwnProperty.call(events,eventId)||!['hold','sell','safe'].includes(tradePolicy))throw Error('Invalid production cycle');
 const buy=orders.includes('buy'),convert=orders.includes('convert'),tools=orders.includes('tools');
 const tradeMode=buy?'hold':orders.includes('sell')?'sell':orders.includes('safe')?'safe':tradePolicy;
 const trade=tradeMode!=='hold';
 // Buying grain and selling grain are mutually exclusive in a harvest. All orders must be affordable before harvest.
 const purchased=buy?8:0,buyCost=buy?costs.buy:0,conversion=convert?costs.convert:0;
 const e=events[eventId],next=E.season({...m,fields:convert?3:m.fields,stock:m.stock+purchased,coins:m.coins-buyCost-conversion},{weather:e.weather*fertilityFactor,tributeDue:e.tribute,price:e.price,transitionFactor:convert?.7:1,sell:trade,save:tradeMode==='safe'?20:5,invest:tools,...production});
 next.ledger={...next.ledger,fieldEvent:eventId,purchased:purchased+(next.ledger.marketPurchased??0),buyCost:buyCost+(next.ledger.marketBuyCost??0),conversionCost:conversion};return next;
}
function step(g,orders){
 if(g.model.year>=YEARS||!validOrders(g.model,orders))throw Error('Invalid orders');
 const next=resolveCycle(g.model,orders,event(g)),{purchased,buyCost,conversionCost:conversion}=next.ledger;
 const record={year:next.year,event:event(g),orders:[...orders],purchased,buyCost,conversion,fields:next.fields,stock:next.stock,coins:next.coins,people:next.people,rate:next.rate,ledger:{...next.ledger}};
 return {seed:g.seed,model:next,history:[...g.history,record],shortage:g.shortage+next.ledger.shortage};
}
function replay(seed,history){if(!Array.isArray(history)||history.length>YEARS)throw Error('Invalid history');return history.reduce((g,orders)=>step(g,orders),initial(seed));}
function goals(g){return {food:g.shortage===0,stock:g.model.stock>=15,coins:g.model.coins>=5};}
return {YEARS,ids,events,costs,initial,event,eventAt,draw,available,validOrders,resolveCycle,step,replay,goals};
})({initial,season,validSeed});
const rules={
 rotazione:{biennale:s=>season({...s,fields:2}),triennale:(s,p)=>season({...s,fields:3},{transitionFactor:p?.transition===true?.7:1})},
 riserve:{riserva:s=>season(s,{save:10}),attrezzi:(s,p)=>season({...s,market:true},{sell:true,invest:true,save:p?.reserve??5}),scambio_misto:(s,p)=>season({...s,market:true},{sell:true,invest:true,save:p?.reserve??15})},
 mercato:{locale:(s,p)=>trade(s,p,'locale'),fiera:(s,p)=>trade(s,p,'fiera'),conserva:s=>trade(s,null,'conserva')},
 borgo:{campagna:s=>specialize(s,0),borgo:(s,p)=>specialize(s,p?.workers??2),apprendista:s=>specialize(s,1)},
 comune:{patto:(s,p)=>govern(s,'patto',p),autonomia:(s,p)=>govern(s,'autonomia',p),riserva_comune:(s,p)=>govern(s,'riserva_comune',p)}
};
function allocatable(sceneId,choiceId){return (sceneId==='riserve'&&['attrezzi','scambio_misto'].includes(choiceId))||(sceneId==='mercato'&&['locale','fiera'].includes(choiceId));}
function assess(s,sceneId,choiceId,plan){
 const apply=rules[sceneId]?.[choiceId];if(!apply)throw Error('Scelta economica sconosciuta');
 const baseline=apply(s);let reason='';
 // The six harvests replace the original first harvest; never charge it twice.
 if(sceneId==='rotazione'&&plan&&Object.prototype.hasOwnProperty.call(plan,'harvests')){
  try{
   if(s.year!==0||Object.keys(plan).length!==1||!Array.isArray(plan.harvests)||plan.harvests.length!==fieldCampaign.YEARS)throw Error('Invalid field campaign');
   const g=fieldCampaign.replay(s.eventSeed??0,plan.harvests);
   if(g.model.fields!==(choiceId==='triennale'?3:2))throw Error('Rotation mismatch');
   return {allowed:true,reason:'',next:g.model};
  }catch(_){return {allowed:false,reason:'Cronaca dei raccolti non valida.',next:baseline};}
 }

 const limit=baseline.ledger.reserve+baseline.ledger.surplus;
 const transition=sceneId==='rotazione'&&choiceId==='triennale'&&plan?.transition===true&&Object.keys(plan).length===1;
 const allocation=allocatable(sceneId,choiceId)&&plan&&Number.isInteger(plan.reserve)&&plan.reserve>=0&&plan.reserve<=limit&&Object.keys(plan).every(k=>k==='reserve'||k==='convert')&&(plan.convert===undefined||typeof plan.convert==='boolean');
 const staffing=sceneId==='borgo'&&choiceId==='borgo'&&plan&&Object.keys(plan).length===1&&Number.isInteger(plan.workers)&&plan.workers>=2&&plan.workers<=6;
 const negotiation=sceneId==='comune'&&plan&&Object.keys(plan).length===1&&((choiceId==='patto'&&Number.isInteger(plan.tribute)&&plan.tribute>=4&&plan.tribute<=7)||(choiceId==='autonomia'&&typeof plan.charter==='boolean')||(choiceId==='riserva_comune'&&Number.isInteger(plan.commonReserve)&&plan.commonReserve>=8&&plan.commonReserve<=20));
 if(plan!==undefined&&!transition&&!allocation&&!staffing&&!negotiation)return {allowed:false,reason:'Piano non valido.',next:baseline};
 let next=plan===undefined?baseline:apply(s,plan);
 if(plan?.convert===true){if(s.fields!==2||sceneId!=='riserve'||!['attrezzi','scambio_misto'].includes(choiceId)||next.ledger.investment!==5||next.coins<5)return {allowed:false,reason:'Per passare alla triennale servono altre 5 monete dopo gli attrezzi.',next};next={...next,fields:3,coins:next.coins-5,ledger:{...next.ledger,conversion:5}};}
 if(sceneId==='riserve'&&['attrezzi','scambio_misto'].includes(choiceId)&&next.ledger.investment!==5)reason='Per acquistare gli attrezzi servono 5 monete, ottenibili anche vendendo le eccedenze di questo raccolto.';
 if(sceneId==='mercato'&&choiceId==='fiera'&&(next.ledger.fee!==conditions(s).travel||next.ledger.sold===0))reason='Per partecipare alla fiera servono eccedenze da vendere e '+conditions(s).travel+' monete per il viaggio.';
 if(sceneId==='borgo'&&choiceId==='borgo'){
 const workers=plan?.workers??2,setup=2*(workers-2);
 if(next.artisans-s.artisans!==workers)reason='Per '+workers+' artigiani servono mercato attivo e almeno '+(2*workers+1)+' sacchi eccedenti dopo la riserva.';
 else if(next.coins<setup)reason='Per ampliare la bottega servono '+setup+' monete.';
 else if(staffing)next={...next,coins:next.coins-setup,ledger:{...next.ledger,setup,workers}};
 }
 if(sceneId==='borgo'&&choiceId==='apprendista'&&next.artisans<=s.artisans)reason='Per un apprendista servono mercato attivo e almeno 3 sacchi eccedenti dopo gli obblighi.';
 if(sceneId==='comune'&&choiceId==='autonomia'&&s.artisans===0)reason='In questo scenario non si è ancora formato un gruppo di artigiani urbani che possa promuovere l’associazione.';
 if(negotiation&&plan.charter===true&&s.artisans<2)reason='Per chiedere il riconoscimento in questo scenario occorrono almeno due artigiani.';
 if(negotiation&&next.ledger.settlementDue!==next.ledger.settlement)reason='Il signore non accetta: occorrono '+next.ledger.settlementDue+' monete per l’accordo e il pagamento integrale dei tributi e dei pedaggi dovuti.';
 return {allowed:!reason,reason,next};
}
function event(s,sceneId){if(sceneId==='riserve')return 'offer';if(sceneId==='mercato')return marketEvent(s);if(sceneId==='borgo')return borgoEvent(s);if(sceneId==='comune')return s.route==='fair'?'toll':'winter';return null;}
function replay(decisions,seed){let s=initial(seed);for(const d of decisions){const a=assess(s,d.sceneId,d.choiceId,d.plan);if(!a.allowed)throw Error(a.reason);s=a.next;}return s;}
// All actual harvests, including intermediate agricultural years; used by the final chronicle.
function timeline(decisions,seed){
 const integrated=Array.isArray(decisions[0]?.plan?.harvests);
 let s=integrated?fieldCampaign.initial(seed??0).model:initial(seed);
 const states=[s];
 for(const d of decisions){
  const a=assess(s,d.sceneId,d.choiceId,d.plan);if(!a.allowed)throw Error(a.reason);
  if(d.sceneId==='rotazione'&&d.plan?.harvests){
   let g=fieldCampaign.initial(seed??0);
   for(const orders of d.plan.harvests){g=fieldCampaign.step(g,orders);states.push(g.model);}
  }else states.push(a.next);
  s=a.next;
 }
 return states;
}
function restoreFieldDraft(seed,raw){
 if(!raw||!Array.isArray(raw.harvests)||!Array.isArray(raw.selected)||raw.selected.length>2||new Set(raw.selected).size!==raw.selected.length)throw Error('Invalid field draft');
 const game=fieldCampaign.replay(seed??0,raw.harvests);
 if(raw.selected.some(id=>!fieldCampaign.available(game,id,raw.selected)))throw Error('Invalid field orders');
 return {harvests:game.history.map(r=>r.orders),selected:[...raw.selected]};
}
return {initial,season,assess,replay,timeline,fieldCampaign,restoreFieldDraft,event,allocatable,conditions,validSeed,terms};});