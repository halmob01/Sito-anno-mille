/* Agricultural survival pack; only the existing production kernel computes the harvest. */
(function(root,factory){const api=typeof module==='object'?factory(require('../../core/campaign.js'),require('../../economia.js'),require('./campaign.js'),require('./population.js'),require('./trade.js'),require('./urban.js'),require('./politics.js')):factory(root.CampaignCore,root.FeudoEconomy,root.FeudoCampaign,root.FeudoPopulation,root.FeudoTrade,root.FeudoUrban,root.FeudoPolitics);if(typeof module==='object')module.exports=api;else root.FeudoSurvival=api;})(globalThis,function(Core,E,F,P,T,U,V){
'use strict';
const G=E.fieldCampaign;
const config=(version=6)=>{const c=F.config();c.version=version;return c;};
const orders=Object.freeze(['convert','tools','buy','expand']);
const costs=Object.freeze({...G.costs,expand:8,fair:T.fairCost,...Object.fromEntries(Object.entries(U.catalog).map(([id,p])=>[id,p.cost]))});
const building=id=>Object.hasOwn(U.catalog,id);
const ordersFor=m=>m.projects?['convert','tools','expand','fair',...Object.keys(U.catalog)]:typeof m.fairUnlocked==='boolean'?['convert','tools','expand','fair']:orders;
const validTrade=v=>['hold','sell','safe'].includes(v);
const canOrder=(m,selected)=>Array.isArray(selected)&&selected.length<=2&&new Set(selected).size===selected.length&&selected.every(id=>ordersFor(m).includes(id))&&selected.reduce((sum,id)=>sum+costs[id],0)<=m.coins&&(!selected.includes('expand')||m.hectares<24)&&(!selected.includes('fair')||!m.fairUnlocked)&&selected.filter(building).every(id=>U.eligible(m,id))&&G.validOrders(m,selected.filter(id=>id!=='expand'&&id!=='fair'&&!building(id)));
const reliefCost=m=>typeof m.fairUnlocked==='boolean'?T.reliefCost(m):6;
const crisisChoices=m=>['protect',...(m.coins>=reliefCost(m)?['relief']:[]),...(m.rate>8?['sell-tools']:[])];
function harvest(model,selected,trade,event,laborPlan,marketPolicy){
 const active=laborPlan!==undefined,expanded=selected.includes('expand')?3:0,expansionCost=expanded?costs.expand:0;
 const fairOpened=selected.includes('fair'),fairCost=fairOpened?costs.fair:0;
 let before={...model,hectares:model.hectares+expanded,coins:model.coins-expansionCost-fairCost};
 if(marketPolicy)before={...before,fairUnlocked:model.fairUnlocked||fairOpened};
 const construction=model.projects?U.begin(before,selected.filter(building)):null;
 if(construction)before=construction.model;
 const production=active?P.production(before,laborPlan):null;
 if(production)before={...before,artisans:production.workers.artisans};
 const market=marketPolicy?T.options({...before,coins:before.coins-(selected.includes('convert')?costs.convert:0)},event,marketPolicy,production.workers,selected.includes('tools')?5:0):null;
 if(market)before={...before,route:market.quote.route};
 const next=G.resolveCycle(before,selected.filter(id=>id!=='expand'&&id!=='fair'&&!building(id)),event,trade,model.fertility/100*(model.projects&&U.built(model,'mill')?1.1:1),market?{...production.options,...market.production}:production?.options);
 return {next,expanded,expansionCost,workers:production?.workers,fairOpened,fairCost,constructionCost:construction?.cost??0,quote:market?.quote};
}
function domain(start={},version=6){
 const active=version>=3,marketActive=version>=4,urbanActive=version>=5,politicalActive=version>=6;
 return {
 initial({seed}){const base=G.initial(seed).model;const model={...base,...start,...(urbanActive?{projects:{},settlement:'manor'}:{}),...(politicalActive?{politics:V.initial(),government:'lordship'}:{}),fertility:100,foodLoss:0,severeStreak:0,crises:0};return {model:marketActive?{...model,farmers:model.people,artisans:0,merchants:0,fairUnlocked:false,route:'local'}:active?{...model,farmers:model.people,artisans:0,merchants:0}:model,policy:marketActive?{trade:'hold',labor:'land',route:'local',imports:'none',...(politicalActive?{levy:'normal'}:{})}:active?{trade:'hold',labor:'land'}:{trade:'hold'}};},
 prepare(model,policy,command){
  if(Object.keys(command.policy).some(k=>k!=='trade'&&(!active||k!=='labor')&&(!marketActive||!['route','imports'].includes(k))&&(!politicalActive||k!=='levy'))||!canOrder(model,command.orders))throw Error('Invalid order or budget');
  const next={...policy,...command.policy};if(!validTrade(next.trade)||(active&&!P.validPlan(next.labor))||(marketActive&&(!T.validPolicy(next)||(next.route==='fair'&&!model.fairUnlocked&&!command.orders.includes('fair')))))throw Error('Invalid policy');
  if(politicalActive&&!V.valid(model,next.levy))throw Error('Invalid levy');
  return {model,policy:next,public:{orderCost:command.orders.reduce((n,id)=>n+costs[id],0),trade:next.trade}};
 },
 cycle(model,policy,ctx){
  if(model.year!==ctx.cycle)throw Error('Clock mismatch');
  const h=harvest(model,ctx.orders,policy.trade,G.eventAt(ctx.seed,ctx.cycle),active?policy.labor:undefined,marketActive?policy:undefined);
  const {expanded,expansionCost}=h;let next=h.next;
  if(active){const p=P.population(model,next,policy.labor);next={...p.model,ledger:{...next.ledger,population:p.balance,workforce:h.workers}};}
  // A simplified index, not an agronomic estimate. Legumes/fallow mitigate depletion;
  // expansion temporarily reduces soil quality until new land is established.
  const fertility=Math.max(65,Math.min(100,model.fertility+(next.fields===3?2:-2)-(expanded?5:0)));
  const shortage=next.ledger.shortage, severe=shortage>=Math.ceil(model.people/4);
  const severeStreak=severe?model.severeStreak+1:0;
  const n={...next,fertility,foodLoss:model.foodLoss+shortage,severeStreak,crises:model.crises+(shortage>0?1:0),ledger:{...next.ledger,expanded,expansionCost,fertilityBefore:model.fertility,fertilityAfter:fertility,...(marketActive?{fairOpened:h.fairOpened?1:0,fairCost:h.fairCost}: {})}};
  const urban=urbanActive?U.finish(n):null;
  if(urban){Object.assign(n,urban.model);n.ledger={...n.ledger,constructionCost:h.constructionCost,completed:urban.completed,settlement:n.settlement};}
  const political=politicalActive?V.cycle(n,policy):null;
  if(political)Object.assign(n,political.model);
  const result={model:n,ledger:n.ledger};
  if(n.people<=Math.ceil((start.people??40)/2)||severeStreak>=3)result.outcome='collapse';
  else if(shortage>0&&ctx.season.data?.pauseOnShortage)result.interrupt={id:'food-shortage',choices:crisisChoices(n),data:{shortage,peopleLost:model.people-n.people}};
  else if(political?.interrupt)result.interrupt=political.interrupt;
  return result;
 },
 resolve(model,policy,choice){
  if(politicalActive&&['negotiate','enforce','charter'].includes(choice))return V.resolve(model,policy,choice);
  if(!crisisChoices(model).includes(choice))throw Error('Unavailable crisis response');
  // The past shortage and mortality remain in the ledger. Relief is for the next harvest.
  const purchased=choice==='relief'?8:0,buyCost=choice==='relief'?reliefCost(model):0,toolRevenue=choice==='sell-tools'?4:0;
  const n={...model,stock:model.stock+purchased,coins:model.coins-buyCost+toolRevenue,rate:model.rate-(choice==='sell-tools'?1:0)};
  return {model:n,policy:{...policy,trade:'hold'},ledger:{purchased,buyCost,toolRevenue}};
 }
 };
}
const create=(override=config(),start)=>{if(![2,3,4,5,6].includes(override.version))throw Error('Unsupported survival version');return Core.createCampaign(override,domain(start,override.version));};
// Information available before committing: normal harvest and pessimistic scenario, not the seed.
function forecast(model,selected,trade,laborPlan,marketPolicy){
 if(!canOrder(model,selected)||!validTrade(trade)||(typeof model.fairUnlocked==='boolean'&&(!marketPolicy||!T.validPolicy(marketPolicy)||!P.validPlan(laborPlan)||(marketPolicy.route==='fair'&&!model.fairUnlocked&&!selected.includes('fair')))))throw Error('Invalid plan');
 const results=['drought','normal'].map(event=>harvest(model,selected,trade,event,laborPlan,marketPolicy));const rows=results.map(r=>r.next);
 return {harvest:rows.map(r=>r.ledger.harvest),shortage:rows.map(r=>r.ledger.shortage),stock:rows.map(r=>r.stock),goods:rows.map(r=>r.ledger.goods),netCraft:rows.map(r=>r.ledger.goodsRevenue-r.ledger.materialCost),workers:results[0].workers??null,market:marketPolicy?results.map(r=>({...r.quote,purchased:r.next.ledger.marketPurchased,buyCost:r.next.ledger.marketBuyCost,sold:r.next.ledger.sold,grainRevenue:r.next.ledger.grainRevenue})):null};
}
function summarizeTurn(turn){
 const base=F.summarizeTurn(turn);if(!base)return null;
 const sum=(rows,key)=>rows.reduce((n,r)=>n+(r[key]??0),0);
 const cycles=turn.cycles.map(r=>r.ledger),resolutions=turn.resolutions.map(r=>r.ledger);
 const expanded=sum(cycles,'expanded'),expansionCost=sum(cycles,'expansionCost'),relief=sum(resolutions,'purchased'),reliefCost=sum(resolutions,'buyCost'),toolRevenue=sum(resolutions,'toolRevenue');
 const politicalLevy=sum(cycles,'politicalLevy'),politicalChoices=resolutions.filter(r=>r.politicalChoice).map(r=>r.politicalChoice);
 const constructionCost=sum(cycles,'constructionCost'),completed=cycles.flatMap(r=>r.completed??[]);
 const fairCost=sum(cycles,'fairCost'),fairOpened=sum(cycles,'fairOpened'),marketPurchased=sum(cycles,'marketPurchased'),marketBuyCost=sum(cycles,'marketBuyCost'),goods=sum(cycles,'goods');
 const pop=cycles.filter(r=>r.population).map(r=>r.population);const population=pop.length?{opening:pop[0].opening,closing:pop.at(-1).closing,...Object.fromEntries(['births','deaths','arrivals','departures'].map(k=>[k,sum(pop,k)]))}:null;
 return {...base,population,closing:base.closing+relief,moneyChange:base.moneyChange-expansionCost-reliefCost+toolRevenue-fairCost-constructionCost-politicalLevy,completed,politicalChoices,flows:{...base.flows,expanded,expansionCost,relief,reliefCost,toolRevenue,fairCost,fairOpened,marketPurchased,marketBuyCost,goods,constructionCost,politicalLevy}};
}
return {create,config,orders,ordersFor,costs,canOrder,forecast,summarizeTurn,reliefCost};
});
