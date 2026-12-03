/* Feudo population and specialization policy; uses the generic integer workforce ledger.
 * Coefficients are teaching assumptions, not historical estimates. */
(function(root,factory){const api=typeof module==='object'?factory(require('../../core/workforce.js')):factory(root.CampaignWorkforce);if(typeof module==='object')module.exports=api;else root.FeudoPopulation=api;})(globalThis,function(W){
'use strict';
const plans=Object.freeze({
 land:Object.freeze({craft:0,trade:0}),
 balanced:Object.freeze({craft:.10,trade:.05}),
 craft:Object.freeze({craft:.25,trade:.05}),
 trade:Object.freeze({craft:.10,trade:.20})
});
const validPlan=id=>Object.hasOwn(plans,id);
function allocation(model,id){
 if(!validPlan(id)||!Number.isSafeInteger(model.people)||model.people<1)throw Error('Invalid labor policy');
 const p=plans[id],total=model.people;
 // A specialization can only be sustained by observed food surplus. The reserve
 // and the previous pre-sale surplus are alternative observations, not additive.
 const surplus=Math.max(model.stock, (model.ledger?.reserve??0)+(model.ledger?.surplus??0));
 const capacity=Math.min(Math.floor(total*.4),Math.floor(surplus/4));
 const workers=W.allocate(total,[
  {id:'artisans',request:Math.floor(total*p.craft),capacity},
  {id:'merchants',request:Math.floor(total*p.trade),capacity:Math.max(0,capacity-Math.min(Math.floor(total*p.craft),capacity))}
 ],'farmers');
 return {...workers,capacity};
}
function production(model,id){
 const workers=allocation(model,id);
 return {workers,options:{laborFactor:workers.farmers/model.people,workshop:workers.artisans>0,goodsLimit:Math.max(0,Math.floor(model.people/8)),goodsPrice:3,materialPrice:2,marketBonus:workers.merchants}};
}
function population(before,after,policy,urban={},paced=false){
 const l=after.ledger;
 // Reuse the pre-existing kernel's food-dependent natural population change.
 const births=paced&&after.stock<Math.ceil(before.people*.3)?0:Math.max(0,after.people-before.people),deaths=Math.max(0,before.people-after.people);
 const arrivals=l.shortage===0&&after.stock>=(paced?Math.max(20,Math.ceil(before.people*.5)):20)&&l.harvest+(l.marketPurchased??0)>=before.people+l.seed+l.tribute&&after.people<500?Math.min(2+(urban.extraHousing??0),Math.floor(after.stock/20),500-after.people):0;
 const departures=l.shortage>=Math.ceil(before.people/5)?Math.min(Math.max(0,after.people-1),Math.ceil(l.shortage/10)):0;
 const balance=W.reconcilePopulation(before.people,{births,deaths,arrivals,departures});
 const model={...after,people:balance.closing};
 const workers=allocation(model,policy);
 return {model:{...model,farmers:workers.farmers,artisans:workers.artisans,merchants:workers.merchants},balance};
}
return {plans,validPlan,allocation,production,population};
});
