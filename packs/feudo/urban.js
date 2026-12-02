/* Feudo construction catalogue and settlement state. All coefficients are game assumptions. */
(function(root,factory){const api=typeof module==='object'?factory(require('../../core/projects.js')):factory(root.CampaignProjects);if(typeof module==='object')module.exports=api;else root.FeudoUrban=api;})(globalThis,function(K){
'use strict';
const defs=Object.freeze({
 mill:{cost:12,work:6,crew:3,maintenance:1,requires:[]},
 granary:{cost:10,work:4,crew:2,maintenance:1,requires:[]},
 housing:{cost:14,work:8,crew:4,maintenance:1,requires:[]},
 bridge:{cost:16,work:8,crew:4,maintenance:1,requires:[]},
 workshops:{cost:18,work:8,crew:4,maintenance:1,requires:['mill']},
 market:{cost:22,work:10,crew:5,maintenance:2,requires:['bridge','workshops']},
 walls:{cost:30,work:15,crew:5,maintenance:2,requires:['market','housing']}
});
const ids=Object.keys(defs).map(id=>'build-'+id),costs=Object.fromEntries(Object.entries(defs).map(([id,d])=>['build-'+id,d.cost]));
const projectId=orders=>orders.find(id=>id.startsWith('build-'))?.slice(6);
const available=(m,orders)=>{const projects=orders.filter(id=>id.startsWith('build-'));return projects.length<=1&&(!projects.length||K.canStart(defs,m.infrastructure,projectId(orders)));};
const has=(m,id)=>m.infrastructure?.built[id]>0;
function classify(m){
 const infra=m.infrastructure?.built||{},active=id=>infra[id]>0,nonfarm=(m.artisans??0)+(m.merchants??0);
 if(m.people>=85&&nonfarm>=14&&m.fairUnlocked&&active('market')&&active('housing')&&active('workshops')&&active('bridge'))return 'town';
 if(m.people>=55&&nonfarm>=6&&m.fairUnlocked&&active('workshops')&&active('bridge'))return 'borough';
 if(m.people>=45&&m.fields===3&&(active('mill')||active('granary')||active('housing')))return 'village';
 return 'manor';
}
// Entry conditions remain strict. A built settlement does not disappear after
// one bad harvest; long-term loss of workers or infrastructure still regresses it.
function classifySustained(m,previous){
 const current=classify(m),work=m.urbanWork??[],avg=work.length?work.reduce((a,b)=>a+b,0)/work.length:0;
 const a=id=>has(m,id);
 if(previous==='town'&&m.people>=85&&m.fairUnlocked&&a('market')&&a('housing')&&a('workshops')&&a('bridge')&&avg>=8)return 'town';
 if(['borough','town'].includes(previous)&&m.people>=55&&m.fairUnlocked&&a('workshops')&&a('bridge')&&avg>=3&&current!=='town')return 'borough';
 return current;
}
function prepare(model,orders,reserved){
 let infrastructure=model.infrastructure,constructionCost=0;
 const id=projectId(orders);
 if(id){const r=K.start(defs,infrastructure,id,model.coins-reserved);infrastructure=r.state;constructionCost=r.cost;}
 const upkeep=K.maintain(defs,infrastructure,model.coins-reserved-constructionCost);
 return {model:{...model,infrastructure:upkeep.state,coins:model.coins-constructionCost-upkeep.cost},constructionCost,maintenanceCost:upkeep.cost,active:upkeep.active,deteriorated:upkeep.deteriorated,restored:upkeep.restored};
}
function work(prepared,workers){
 const a=K.advance(defs,prepared.model.infrastructure,Math.max(0,workers.farmers-1));
 return {...a,workers:{...workers,farmers:workers.farmers-a.used,builders:a.used}};
}
function benefits(active){const h=id=>active.includes(id);return {millingFactor:h('mill')?1.1:1,storageCapacity:h('granary')?180:60,extraHousing:h('housing')?1:0,bridge:h('bridge'),workshops:h('workshops'),market:h('market'),walls:h('walls')};}
function finish(model,prepared,work,raid){
 const b=benefits(prepared.active),spoilage=Math.max(0,model.stock-b.storageCapacity),theft=raid&&!b.walls?Math.min(8,model.stock-spoilage):0;
 const next={...model,stock:model.stock-spoilage-theft,infrastructure:work.state};
 return {model:{...next,settlement:classify(next)},ledger:{constructionCost:prepared.constructionCost,maintenanceCost:prepared.maintenanceCost,constructionLabor:work.used,completedProject:work.completed,activeBuildings:prepared.active,deteriorated:prepared.deteriorated,restored:prepared.restored,spoilage,theft,raid:!!raid,storageCapacity:b.storageCapacity}};
}
return {defs,ids,costs,available,has,classify,classifySustained,prepare,work,benefits,finish,initial:K.initial};
});
