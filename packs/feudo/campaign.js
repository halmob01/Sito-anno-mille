/* Feudo content adapter: the generic campaign has no knowledge of the historical pack. */
(function(root,factory){const api=typeof module==='object'?factory(require('../../core/campaign.js'),require('../../economia.js')):factory(root.CampaignCore,root.FeudoEconomy);if(typeof module==='object')module.exports=api;else root.FeudoCampaign=api;})(globalThis,function(Core,E){
'use strict';
const G=E.fieldCampaign;
// Provisional calibration only: six yearly harvests, then strategic multi-year checkpoints.
// Epoch and settlement development remain independent. Later PRs calibrate the actual pack.
const config={
 id:'feudo-campaign',version:1,calendar:{start:1000,unit:'year',step:1},
 seasons:[
  {id:'land',until:6,span:1,maxOrders:2,data:{pauseOnShortage:true}},
  {id:'surplus',until:100,span:12,maxOrders:2,data:{pauseOnShortage:true}},
  {id:'borough',until:200,span:13,maxOrders:2,data:{pauseOnShortage:true}},
  {id:'town',until:300,span:13,maxOrders:2,data:{pauseOnShortage:true}}
 ]
};
const policyValid=p=>['hold','sell','safe'].includes(p.trade);
const domain={
 initial({seed}){return {model:G.initial(seed).model,policy:{trade:'hold'}};},
 prepare(model,policy,command){
  if(Object.keys(command.policy).some(k=>k!=='trade')||!G.validOrders(model,command.orders))throw Error('Invalid field orders or policy');
  const next={...policy,...command.policy};if(!policyValid(next))throw Error('Invalid trade policy');
  return {model,policy:next,public:{orderCost:command.orders.reduce((n,id)=>n+G.costs[id],0),trade:next.trade}};
 },
 cycle(model,policy,ctx){
  if(model.year!==ctx.cycle)throw Error('Production and campaign clock mismatch');
  const next=G.resolveCycle(model,ctx.orders,G.eventAt(ctx.seed,ctx.cycle),policy.trade);
  const result={model:next,ledger:next.ledger};
  // This is a technical checkpoint, not a fully implemented famine dilemma yet.
  if(ctx.season.data?.pauseOnShortage&&next.ledger.shortage>0)
   result.interrupt={id:'food-shortage',choices:['continue'],data:{shortage:next.ledger.shortage}};
  return result;
 },
 resolve(model,policy,choice){if(choice!=='continue')throw Error('Invalid choice');return {model,policy,ledger:{}};}
};
const create=(override=config)=>Core.createCampaign(override,domain);
// Aggregation is domain-specific: sum flows, never sum opening/closing stocks.
function summarizeTurn(turn){
 const rows=turn.cycles.map(r=>r.ledger);
 if(!rows.length)return null;
 const fields=['harvest','purchased','seed','tribute','food','shortage','sold','unpaidSeed','unpaidTribute','grainRevenue','goodsRevenue','materialCost','buyCost','conversionCost','investment','fee'];
 const flows=Object.fromEntries(fields.map(k=>[k,rows.reduce((n,r)=>n+(r[k]??0),0)]));
 const opening=rows[0].opening-(rows[0].purchased??0);
 const closing=opening+flows.harvest+flows.purchased-flows.seed-flows.tribute-flows.food-flows.sold;
 const moneyChange=flows.grainRevenue+flows.goodsRevenue-flows.materialCost-flows.buyCost-flows.conversionCost-flows.investment-flows.fee;
 return {cycles:rows.length,opening,closing,moneyChange,flows};
}
return {create,summarizeTurn,config:()=>JSON.parse(JSON.stringify(config))};
});
