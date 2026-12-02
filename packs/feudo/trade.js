/* Feudo trade pack: local exchanges and a persistent fair connection. */
(function(root,factory){const api=typeof module==='object'?factory(require('../../core/market.js')):factory(root.CampaignMarket);if(typeof module==='object')module.exports=api;else root.FeudoTrade=api;})(globalThis,function(M){
'use strict';
const fairCost=12,importModes=['none','need','reserve'];
const validPolicy=p=>['local','fair'].includes(p.route)&&importModes.includes(p.imports);
const supply=Object.freeze({normal:70,drought:25,rain:45,fair:100,tribute:55});
function quote(model,event,route,workers,investmentReserve=0){
 if(!Object.hasOwn(supply,event)||!['local','fair'].includes(route)||!Number.isSafeInteger(workers.merchants)||workers.merchants<0)throw Error('Invalid trade scenario');
 const fair=route==='fair'&&model.fairUnlocked&&model.coins>=(model.projects?.road?.remaining===0?1:3)+investmentReserve;
 const access=fair?'fair':'local',merchants=workers.merchants;
 const cooperation=model.politics?model.politics.merchants<30?.5:model.politics.institution==='charter'?1.25:1:1;
 const q=M.quote({supply:supply[event]+(fair?25:0),demand:60+Math.min(80,Math.floor(model.people/4))+(fair?45:0),minPrice:1,maxPrice:3,spread:3,importFloor:4,exportCapacity:Math.floor(((fair?24:8)+merchants*(fair?3:2))*cooperation),importCapacity:Math.floor(((fair?30:10)+merchants*(fair?3:2))*cooperation),fee:fair?(model.projects?.road?.remaining===0?1:3):0});
 return {...q,route:access,requestedRoute:route,materialPrice:event==='rain'?3:2,goodsPrice:(fair?5:3)+(model.projects?.workshop?.remaining===0?1:0),goodsLimit:Math.floor(model.people/8)+(fair?8:0)+merchants+(model.projects?.workshop?.remaining===0?8:0)};
}
function options(model,event,policy,workers,investmentReserve=0){
 if(!validPolicy(policy))throw Error('Invalid trade policy');
 const q=quote(model,event,policy.route,workers,investmentReserve);
 return {quote:q,production:{marketBonus:0,goodsPrice:q.goodsPrice,materialPrice:q.materialPrice,goodsLimit:q.goodsLimit,exchange:input=>({...M.settle(q,{...input,importTarget:policy.imports==='none'?null:policy.imports==='reserve'?20:0}),quote:q})}};
}
function reliefCost(model){return 8*(model.ledger?.market?.importPrice??4);}
return {fairCost,validPolicy,quote,options,reliefCost};
});
