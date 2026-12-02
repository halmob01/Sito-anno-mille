/* Agricultural survival pack; only the existing production kernel computes the harvest. */
(function(root,factory){const api=typeof module==='object'?factory(require('../../core/campaign.js'),require('../../economia.js'),require('./campaign.js')):factory(root.CampaignCore,root.FeudoEconomy,root.FeudoCampaign);if(typeof module==='object')module.exports=api;else root.FeudoSurvival=api;})(globalThis,function(Core,E,F){
'use strict';
const G=E.fieldCampaign;
const config=()=>{const c=F.config();c.version=2;return c;};
const orders=Object.freeze(['convert','tools','buy','expand']);
const costs=Object.freeze({...G.costs,expand:8});
const validTrade=v=>['hold','sell','safe'].includes(v);
const canOrder=(m,selected)=>Array.isArray(selected)&&selected.length<=2&&new Set(selected).size===selected.length&&selected.every(id=>orders.includes(id))&&selected.reduce((sum,id)=>sum+costs[id],0)<=m.coins&&(!selected.includes('expand')||m.hectares<24)&&G.validOrders(m,selected.filter(id=>id!=='expand'));
const crisisChoices=m=>['protect',...(m.coins>=6?['relief']:[]),...(m.rate>8?['sell-tools']:[])];
function domain(start={}){
 return {
 initial({seed}){const base=G.initial(seed).model;return {model:{...base,...start,fertility:100,foodLoss:0,severeStreak:0,crises:0},policy:{trade:'hold'}};},
 prepare(model,policy,command){
  if(Object.keys(command.policy).some(k=>k!=='trade')||!canOrder(model,command.orders))throw Error('Invalid order or budget');
  const next={...policy,...command.policy};if(!validTrade(next.trade))throw Error('Invalid trade policy');
  return {model,policy:next,public:{orderCost:command.orders.reduce((n,id)=>n+costs[id],0),trade:next.trade}};
 },
 cycle(model,policy,ctx){
  if(model.year!==ctx.cycle)throw Error('Clock mismatch');
  const expand=ctx.orders.includes('expand'),expanded=expand?3:0,expansionCost=expand?costs.expand:0;
  const before={...model,hectares:model.hectares+expanded,coins:model.coins-expansionCost};
  const next=G.resolveCycle(before,ctx.orders.filter(id=>id!=='expand'),G.eventAt(ctx.seed,ctx.cycle),policy.trade,model.fertility/100);
  // A simplified index, not an agronomic estimate. Legumes/fallow mitigate depletion;
  // expansion temporarily reduces soil quality until new land is established.
  const fertility=Math.max(65,Math.min(100,model.fertility+(next.fields===3?2:-2)-(expanded?5:0)));
  const shortage=next.ledger.shortage, severe=shortage>=Math.ceil(model.people/4);
  const severeStreak=severe?model.severeStreak+1:0;
  const n={...next,fertility,foodLoss:model.foodLoss+shortage,severeStreak,crises:model.crises+(shortage>0?1:0),ledger:{...next.ledger,expanded,expansionCost,fertilityBefore:model.fertility,fertilityAfter:fertility}};
  const result={model:n,ledger:n.ledger};
  if(n.people<=Math.ceil((start.people??40)/2)||severeStreak>=3)result.outcome='collapse';
  else if(shortage>0&&ctx.season.data?.pauseOnShortage)result.interrupt={id:'food-shortage',choices:crisisChoices(n),data:{shortage,peopleLost:model.people-n.people}};
  return result;
 },
 resolve(model,policy,choice){
  if(!crisisChoices(model).includes(choice))throw Error('Unavailable crisis response');
  // The past shortage and mortality remain in the ledger. Relief is for the next harvest.
  const purchased=choice==='relief'?8:0,buyCost=choice==='relief'?6:0,toolRevenue=choice==='sell-tools'?4:0;
  const n={...model,stock:model.stock+purchased,coins:model.coins-buyCost+toolRevenue,rate:model.rate-(choice==='sell-tools'?1:0)};
  return {model:n,policy:{...policy,trade:'hold'},ledger:{purchased,buyCost,toolRevenue}};
 }
 };
}
const create=(override=config(),start)=>Core.createCampaign(override,domain(start));
// Information available before committing: normal harvest and pessimistic scenario, not the seed.
function forecast(model,selected,trade){
 if(!canOrder(model,selected)||!validTrade(trade))throw Error('Invalid plan');
 const m={...model,hectares:model.hectares+(selected.includes('expand')?3:0),coins:model.coins-(selected.includes('expand')?8:0)};
 const chosen=selected.filter(id=>id!=='expand');
 const rows=['drought','normal'].map(event=>G.resolveCycle(m,chosen,event,trade,model.fertility/100));
 return {harvest:rows.map(r=>r.ledger.harvest),shortage:rows.map(r=>r.ledger.shortage),stock:rows.map(r=>r.stock)};
}
function summarizeTurn(turn){
 const base=F.summarizeTurn(turn);if(!base)return null;
 const sum=(rows,key)=>rows.reduce((n,r)=>n+(r[key]??0),0);
 const cycles=turn.cycles.map(r=>r.ledger),resolutions=turn.resolutions.map(r=>r.ledger);
 const expanded=sum(cycles,'expanded'),expansionCost=sum(cycles,'expansionCost'),relief=sum(resolutions,'purchased'),reliefCost=sum(resolutions,'buyCost'),toolRevenue=sum(resolutions,'toolRevenue');
 return {...base,closing:base.closing+relief,moneyChange:base.moneyChange-expansionCost-reliefCost+toolRevenue,flows:{...base.flows,expanded,expansionCost,relief,reliefCost,toolRevenue}};
}
return {create,config,orders,costs,canOrder,forecast,summarizeTurn};
});
