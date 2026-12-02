/* Contextual dilemmas; all costs and delayed consequences are explicit. */
(function(root,factory){const api=typeof module==='object'?factory(require('../../core/event-deck.js'),require('../../core/relations.js')):factory(root.CampaignEventDeck,root.CampaignRelations);if(typeof module==='object')module.exports=api;else root.FeudoEvents=api;})(globalThis,function(D,R){
'use strict';
const initial=()=>({last:-100,pending:[]});
const entries=[
{id:'refugees',when:m=>m.stock>=12&&m.people>=35,choices:m=>['welcome','refuse']},
{id:'merchant-pact',when:m=>m.fairUnlocked&&m.merchants>=2,choices:m=>['decline',...(m.coins>=8?['fund-pact']:[])]},
{id:'common-grain',when:m=>m.stock>=16,choices:m=>['keep-grain','share-grain']}
];
function offer(m,draw){if(m.year<7||m.year-m.events.last<8||draw('chance')>=.18)return null;const e=D.pick(entries,m,draw('choice'));return e?{id:e.id,choices:e.choices(m),data:{}}:null;}
function resolve(m,policy,id,choice){const e=entries.find(x=>x.id===id);if(!e||!e.when(m)||!e.choices(m).includes(choice))throw Error('Invalid dilemma');let n={...m,events:{...m.events,last:m.year,pending:[...m.events.pending]}},cost=0,grain=0;
if(choice==='welcome'){grain=12;n.events.pending.push({id:'arrival',due:m.year+2});}
if(choice==='fund-pact'){cost=8;n.events.pending.push({id:'pact',due:m.year+2});}
if(choice==='share-grain'){grain=8;n.politics={...m.politics,support:R.shift(m.politics.support,{peasants:15})};}
n.coins-=cost;n.stock-=grain;return {model:n,policy,ledger:{eventCost:cost,eventGrain:grain,eventChoice:choice}};
}
function mature(m){const due=m.events.pending.filter(x=>x.due<=m.year),pending=m.events.pending.filter(x=>x.due>m.year);let n={...m,events:{...m.events,pending}},arrivals=0;
for(const e of due){if(e.id==='arrival'){arrivals+=3;n.people+=3;n.farmers+=3;}if(e.id==='pact')n.politics={...n.politics,support:R.shift(n.politics.support,{merchants:20})};}
return {model:n,arrivals,matured:due.map(x=>x.id)};
}
return {initial,offer,resolve,mature,ids:entries.map(x=>x.id)};
});
