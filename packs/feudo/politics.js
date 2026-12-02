/* Political pack: tribute, social claims and negotiated autonomy; coefficients hypothetical. */
(function(root,factory){const api=typeof module==='object'?factory(require('../../core/relations.js')):factory(root.CampaignRelations);if(typeof module==='object')module.exports=api;else root.FeudoPolitics=api;})(globalThis,function(R){
'use strict';
const policies=Object.freeze({moderate:7,heavy:10,concession:4}),charterCost=12;
const initial=()=>({support:{peasants:65,artisans:60,merchants:60},authority:80,autonomy:0,rent:0,lastConflict:-100,charter:false});
const valid=id=>Object.hasOwn(policies,id);
const eligible=m=>!m.politics.charter&&['borough','town'].includes(m.settlement)&&m.artisans+m.merchants>=6;
const tribute=(p,id,event)=>Math.max(0,policies[id]-(p.charter?2:0)+(event==='tribute'?5:0));
function grant(p){if(p.charter)throw Error('Already chartered');return {...p,charter:true,autonomy:Math.max(p.autonomy,60),authority:Math.max(0,p.authority-20),support:R.shift(p.support,{artisans:12,merchants:15})};}
function update(m,id){
 const p=m.politics,l=m.ledger;
 const heavy=id==='heavy',light=id==='concession',scarcity=l.shortage>0,urban=(m.artisans+m.merchants)>=6;
 const support=R.shift(p.support,{peasants:(heavy?-5:light?3:1)-(scarcity?9:0),artisans:(heavy?-3:light?2:0)+(l.goodsRevenue>l.materialCost?2:0)-(scarcity?5:0),merchants:(heavy?-4:light?2:0)+(l.sold>0?1:0)-(scarcity?4:0)});
 const autonomy=Math.max(0,Math.min(100,p.autonomy+(urban&&p.charter?1:0)));
 const authority=Math.max(0,Math.min(p.charter?65:100,p.authority+(heavy?2:light?-1:0)-(scarcity?3:0)-(support.peasants<25?2:0)));
 return {...p,support,authority,autonomy,rent:p.rent+l.tribute};
}
function conflict(m){
 const p=m.politics;if(m.year-p.lastConflict<4)return null;
 const groups=['peasants',...(m.artisans>=2?['artisans']:[]),...(m.merchants>=2?['merchants']:[])];
 const group=R.lowest(p.support,groups);
 if(p.support[group]>30)return null;
 return {id:'social-conflict',choices:['negotiate','impose',...(m.coins>=8?['compensate']:[]),...(eligible(m)&&m.coins>=charterCost?['recognize']:[])],data:{group,support:p.support[group]}};
}
function respond(m,policy,choice,group){
 const c=conflict(m);if(!c||c.data.group!==group||!c.choices.includes(choice))throw Error('Invalid political response');
 let p={...m.politics,lastConflict:m.year},cost=0,next={...policy};
 if(choice==='negotiate'){next.governance='concession';p={...p,authority:Math.max(0,p.authority-5),support:R.shift(p.support,{[group]:18})};}
 if(choice==='impose'){next.governance='heavy';p={...p,authority:Math.min(p.charter?65:100,p.authority+8),support:R.shift(p.support,{[group]:-12})};}
 if(choice==='compensate'){cost=8;p={...p,support:R.shift(p.support,{[group]:25})};}
 if(choice==='recognize'){cost=charterCost;p=grant(p);p.support=R.shift(p.support,{[group]:10});}
 return {model:{...m,coins:m.coins-cost,politics:p},policy:next,ledger:{politicalCost:cost,response:choice,group}};
}
return {initial,valid,eligible,tribute,grant,update,conflict,respond,charterCost,policies};
});
