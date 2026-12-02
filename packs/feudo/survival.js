/* Agricultural survival pack; only the existing production kernel computes the harvest. */
(function(root,factory){const api=typeof module==='object'?factory(require('../../core/campaign.js'),require('../../economia.js'),require('./campaign.js'),require('./population.js'),require('./trade.js'),require('./urban.js'),require('./politics.js'),require('./events.js')):factory(root.CampaignCore,root.FeudoEconomy,root.FeudoCampaign,root.FeudoPopulation,root.FeudoTrade,root.FeudoUrban,root.FeudoPolitics,root.FeudoEvents);if(typeof module==='object')module.exports=api;else root.FeudoSurvival=api;})(globalThis,function(Core,E,F,P,T,U,Q,D){
'use strict';
const G=E.fieldCampaign;
const config=(version=7)=>{const c=F.config();c.version=version;return c;};
const orders=Object.freeze(['convert','tools','buy','expand']);
const costs=Object.freeze({...G.costs,expand:8,fair:T.fairCost,...U.costs,charter:Q.charterCost});
const ordersFor=m=>m.infrastructure?['convert','tools','expand','fair',...U.ids,...(m.politics?['charter']:[])]:typeof m.fairUnlocked==='boolean'?['convert','tools','expand','fair']:orders;
const validTrade=v=>['hold','sell','safe'].includes(v);
const canOrder=(m,selected)=>Array.isArray(selected)&&selected.length<=2&&new Set(selected).size===selected.length&&selected.every(id=>ordersFor(m).includes(id))&&selected.reduce((sum,id)=>sum+costs[id],0)<=m.coins&&(!selected.includes('expand')||m.hectares<24)&&(!selected.includes('fair')||!m.fairUnlocked)&&(!selected.includes('charter')||Q.eligible(m))&&(!m.infrastructure||U.available(m,selected))&&G.validOrders(m,selected.filter(id=>id!=='expand'&&id!=='fair'&&id!=='charter'&&!id.startsWith('build-')));
const reliefCost=m=>typeof m.fairUnlocked==='boolean'?T.reliefCost(m):6;
const crisisChoices=m=>['protect',...(m.coins>=reliefCost(m)?['relief']:[]),...(m.rate>8?['sell-tools']:[])];
function harvest(model,selected,trade,event,laborPlan,marketPolicy,raid=false,paced=false){
 const active=laborPlan!==undefined,expanded=selected.includes('expand')?3:0,expansionCost=expanded?costs.expand:0;
 const fairOpened=selected.includes('fair'),fairCost=fairOpened?costs.fair:0;
 let before={...model,hectares:model.hectares+expanded,coins:model.coins-expansionCost-fairCost};
 const charterCost=selected.includes('charter')?Q.charterCost:0;
 if(charterCost)before={...before,coins:before.coins-charterCost,politics:Q.grant(before.politics)};
 if(marketPolicy)before={...before,fairUnlocked:model.fairUnlocked||fairOpened};
 const prepared=model.infrastructure?U.prepare(before,selected,selected.filter(id=>id==='convert'||id==='tools').reduce((n,id)=>n+costs[id],0)):null;
 if(prepared)before=prepared.model;
 const urban=prepared?U.benefits(prepared.active):undefined;
 const production=active?P.production(before,laborPlan):null;
 const work=prepared?U.work(prepared,production.workers):null;
 if(work){production.workers=work.workers;production.options.laborFactor=work.workers.farmers/before.people;}
 if(production)before={...before,artisans:production.workers.artisans};
 const market=marketPolicy?T.options({...before,coins:before.coins-(selected.includes('convert')?costs.convert:0)},event,marketPolicy,production.workers,selected.includes('tools')?5:0,urban):null;
 if(market)before={...before,route:market.quote.route};
 let next=G.resolveCycle(before,selected.filter(id=>id!=='expand'&&id!=='fair'&&id!=='charter'&&!id.startsWith('build-')),event,trade,model.fertility/100,market?{...production.options,...market.production,...(urban?{millingFactor:urban.millingFactor}:{}),...(before.politics?{tributeDue:Q.tribute(before.politics,marketPolicy.governance,event)}:{}),...(paced&&trade==='safe'?{save:Math.ceil(before.people*.6)}:{})}:production?.options);
 if(prepared){const u=U.finish(next,prepared,work,raid);next={...u.model,ledger:{...next.ledger,...u.ledger}};}
 return {next,expanded,expansionCost,workers:production?.workers,fairOpened,fairCost,quote:market?.quote,urban,charterCost};
}
function domain(start={},version=7){
 const paced=version>=8,active=version>=3,marketActive=version>=4,urbanActive=version>=5,politicalActive=version>=6,eventActive=version>=7;
 return {
 initial({seed}){const base=G.initial(seed).model;const model={...base,...start,fertility:100,foodLoss:0,severeStreak:0,crises:0,...(paced?{lastFoodTurn:-1,lastFoodSevere:false,lastDilemmaTurn:-1,urbanWork:[]}:{})};return {model:marketActive?{...model,farmers:model.people,artisans:0,merchants:0,fairUnlocked:false,route:'local',...(urbanActive?{infrastructure:U.initial(),settlement:'manor'}:{}),...(politicalActive?{politics:Q.initial()}:{}) ,...(eventActive?{events:D.initial()}:{})}:active?{...model,farmers:model.people,artisans:0,merchants:0}:model,policy:marketActive?{trade:'hold',labor:'land',route:'local',imports:'none',...(politicalActive?{governance:'moderate'}:{})}:active?{trade:'hold',labor:'land'}:{trade:'hold'}};},
 prepare(model,policy,command){
  if(Object.keys(command.policy).some(k=>k!=='trade'&&(!active||k!=='labor')&&(!marketActive||!['route','imports'].includes(k))&&(!politicalActive||k!=='governance'))||!canOrder(model,command.orders))throw Error('Invalid order or budget');
  const next={...policy,...command.policy};if((politicalActive&&!Q.valid(next.governance))||!validTrade(next.trade)||(active&&!P.validPlan(next.labor))||(marketActive&&(!T.validPolicy(next)||(next.route==='fair'&&!model.fairUnlocked&&!command.orders.includes('fair')))))throw Error('Invalid policy');
  return {model,policy:next,public:{orderCost:command.orders.reduce((n,id)=>n+costs[id],0),trade:next.trade}};
 },
 cycle(model,policy,ctx){
  if(model.year!==ctx.cycle)throw Error('Clock mismatch');
  const h=harvest(model,ctx.orders,policy.trade,G.eventAt(ctx.seed,ctx.cycle),active?policy.labor:undefined,marketActive?policy:undefined,urbanActive&&ctx.cycle>=6&&G.draw(ctx.seed,'raid',ctx.cycle)<.08,paced);
  const {expanded,expansionCost}=h;let next=h.next;
  if(active){const p=P.population(model,next,policy.labor,h.urban,paced);next={...p.model,ledger:{...next.ledger,population:p.balance,workforce:h.workers}};if(urbanActive)next.settlement=U.classify(next);}
  // A simplified index, not an agronomic estimate. Legumes/fallow mitigate depletion;
  // expansion temporarily reduces soil quality until new land is established.
  const fertility=Math.max(65,Math.min(100,model.fertility+(next.fields===3?2:-2)-(expanded?5:0)));
  const shortage=next.ledger.shortage, severe=shortage>=Math.ceil(model.people/4);
  const severeStreak=severe?model.severeStreak+1:0;
  const n={...next,fertility,foodLoss:model.foodLoss+shortage,severeStreak,crises:model.crises+(shortage>0?1:0),ledger:{...next.ledger,expanded,expansionCost,fertilityBefore:model.fertility,fertilityAfter:fertility,...(marketActive?{fairOpened:h.fairOpened?1:0,fairCost:h.fairCost}: {})}};
  if(politicalActive){n.politics=Q.update(n,policy.governance);n.ledger={...n.ledger,politicalCost:h.charterCost,authority:n.politics.authority,autonomy:n.politics.autonomy,tributePolicy:policy.governance};}
  if(eventActive){const d=D.mature(n);Object.assign(n,d.model);if(d.deaths||d.arrivals){const w=P.allocation(n,policy.labor);Object.assign(n,{farmers:w.farmers,artisans:w.artisans,merchants:w.merchants});}n.settlement=U.classify(n);n.ledger={...n.ledger,matured:d.matured,population:{...n.ledger.population,arrivals:n.ledger.population.arrivals+d.arrivals,deaths:n.ledger.population.deaths+d.deaths,closing:n.people}};}
  if(paced){n.urbanWork=[...model.urbanWork,(n.artisans??0)+(n.merchants??0)].slice(-6);n.settlement=U.classifySustained(n,model.settlement);}
  const result={model:n,ledger:n.ledger};
  if(n.people<=Math.ceil((start.people??40)/2)||severeStreak>=3)result.outcome='collapse';
  else if(shortage>0&&ctx.season.data?.pauseOnShortage&&(!paced||n.lastFoodTurn!==ctx.turn||severe&&!n.lastFoodSevere)){if(paced){n.lastFoodTurn=ctx.turn;n.lastFoodSevere=severe;}result.interrupt={id:'food-shortage',choices:crisisChoices(n),data:{shortage,peopleLost:model.people-n.people}};}
  else if(politicalActive&&(!paced||n.lastDilemmaTurn!==ctx.turn)){const dispute=Q.conflict(n);if(dispute)result.interrupt=dispute;else if(eventActive){const offer=D.offer(n,key=>G.draw(ctx.seed,'dilemma-'+key,ctx.cycle));if(offer)result.interrupt=offer;}if(paced&&result.interrupt)n.lastDilemmaTurn=ctx.turn;}
  return result;
 },
 resolve(model,policy,choice,ctx){
  if(eventActive&&D.ids.includes(ctx.interruption.id))return D.resolve(model,policy,ctx.interruption.id,choice);
  if(politicalActive&&ctx.interruption.id==='social-conflict')return Q.respond(model,policy,choice,ctx.interruption.data.group);
  if(!crisisChoices(model).includes(choice))throw Error('Unavailable crisis response');
  // The past shortage and mortality remain in the ledger. Relief is for the next harvest.
  const purchased=choice==='relief'?8:0,buyCost=choice==='relief'?reliefCost(model):0,toolRevenue=choice==='sell-tools'?4:0;
  const n={...model,stock:model.stock+purchased,coins:model.coins-buyCost+toolRevenue,rate:model.rate-(choice==='sell-tools'?1:0)};
  return {model:n,policy:{...policy,trade:'hold'},ledger:{purchased,buyCost,toolRevenue}};
 }
 };
}
const create=(override=config(),start)=>{if(![2,3,4,5,6,7,8].includes(override.version))throw Error('Unsupported survival version');return Core.createCampaign(override,domain(start,override.version));};
// Information available before committing: normal harvest and pessimistic scenario, not the seed.
function forecast(model,selected,trade,laborPlan,marketPolicy,version=7){
 if((model.politics&&!Q.valid(marketPolicy?.governance))||!canOrder(model,selected)||!validTrade(trade)||(typeof model.fairUnlocked==='boolean'&&(!marketPolicy||!T.validPolicy(marketPolicy)||!P.validPlan(laborPlan)||(marketPolicy.route==='fair'&&!model.fairUnlocked&&!selected.includes('fair')))))throw Error('Invalid plan');
 const results=['drought','normal'].map(event=>harvest(model,selected,trade,event,laborPlan,marketPolicy,false,version>=8));const rows=results.map(r=>r.next);
 return {harvest:rows.map(r=>r.ledger.harvest),shortage:rows.map(r=>r.ledger.shortage),stock:rows.map(r=>r.stock),coins:rows.map(r=>r.coins),goods:rows.map(r=>r.ledger.goods),netCraft:rows.map(r=>r.ledger.goodsRevenue-r.ledger.materialCost),workers:results[0].workers??null,politics:model.politics?rows.map(r=>({tribute:r.ledger.tribute,unpaid:r.ledger.unpaidTribute})):null,construction:model.infrastructure?rows.map(r=>({labor:r.ledger.constructionLabor,maintenance:r.ledger.maintenanceCost,completed:r.ledger.completedProject,spoilage:r.ledger.spoilage})):null,market:marketPolicy?results.map(r=>({...r.quote,purchased:r.next.ledger.marketPurchased,buyCost:r.next.ledger.marketBuyCost,sold:r.next.ledger.sold,grainRevenue:r.next.ledger.grainRevenue})):null};
}
function summarizeTurn(turn){
 const base=F.summarizeTurn(turn);if(!base)return null;
 const sum=(rows,key)=>rows.reduce((n,r)=>n+(r[key]??0),0);
 const cycles=turn.cycles.map(r=>r.ledger),resolutions=turn.resolutions.map(r=>r.ledger);
 const expanded=sum(cycles,'expanded'),expansionCost=sum(cycles,'expansionCost'),relief=sum(resolutions,'purchased'),reliefCost=sum(resolutions,'buyCost'),toolRevenue=sum(resolutions,'toolRevenue');
 const fairCost=sum(cycles,'fairCost'),fairOpened=sum(cycles,'fairOpened'),marketPurchased=sum(cycles,'marketPurchased'),marketBuyCost=sum(cycles,'marketBuyCost'),goods=sum(cycles,'goods');
 const eventCost=sum(resolutions,'eventCost'),eventGrain=sum(resolutions,'eventGrain');
 const politicalCost=sum(cycles,'politicalCost')+sum(resolutions,'politicalCost');
 const constructionCost=sum(cycles,'constructionCost'),maintenanceCost=sum(cycles,'maintenanceCost'),spoilage=sum(cycles,'spoilage'),theft=sum(cycles,'theft'),constructionLabor=sum(cycles,'constructionLabor'),completedProjects=cycles.map(r=>r.completedProject).filter(Boolean);
 const pop=cycles.filter(r=>r.population).map(r=>r.population);const population=pop.length?{opening:pop[0].opening,closing:pop.at(-1).closing,...Object.fromEntries(['births','deaths','arrivals','departures'].map(k=>[k,sum(pop,k)]))}:null;
 return {...base,population,closing:base.closing+relief-spoilage-theft-eventGrain,moneyChange:base.moneyChange-expansionCost-reliefCost+toolRevenue-fairCost-constructionCost-maintenanceCost-politicalCost-eventCost,completedProjects,flows:{...base.flows,expanded,expansionCost,relief,reliefCost,toolRevenue,fairCost,fairOpened,marketPurchased,marketBuyCost,goods,constructionCost,maintenanceCost,spoilage,theft,constructionLabor,politicalCost,eventCost,eventGrain}};
}
return {create,config,orders,ordersFor,costs,canOrder,forecast,summarizeTurn,reliefCost};
});
