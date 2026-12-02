/* Contextual dilemmas; all costs and delayed consequences are explicit. */
(function(root,factory){const api=typeof module==='object'?factory(require('../../core/event-deck.js'),require('../../core/relations.js')):factory(root.CampaignEventDeck,root.CampaignRelations);if(typeof module==='object')module.exports=api;else root.FeudoEvents=api;})(globalThis,function(D,R){
'use strict';
const initial=()=>({last:-100,pending:[]});
const entries=[
{id:'refugees',when:m=>m.stock>=12&&m.people>=35&&m.people<=497,choices:m=>['welcome','refuse']},
{id:'merchant-pact',when:m=>m.fairUnlocked&&m.merchants>=2,choices:m=>['decline',...(m.coins>=8?['fund-pact']:[])]},
{id:'common-grain',when:m=>m.stock>=16,choices:m=>['keep-grain','share-grain']},
{id:'epidemic',when:m=>m.year>=100&&m.people>=60,choices:m=>['open-gates',...(m.stock>=10?['support-sick']:[])]},
{id:'trade-dispute',when:m=>m.fairUnlocked&&m.merchants>=2,choices:m=>['retaliate',...(m.coins>=6?['arbitrate']:[])]},
{id:'boundary',when:m=>m.hectares>=15,choices:m=>['assert-boundary',...(m.coins>=7?['settle-boundary']:[])]},
{id:'succession',when:m=>m.year>=25,choices:m=>['claim-authority','confirm-rights']},
{id:'guild',when:m=>m.year>=100&&m.artisans>=4,choices:m=>['deny-guild',...(m.coins>=5?['recognize-guild']:[])]},
{id:'skilled-migrant',when:m=>m.rate<12&&m.year>=20,choices:m=>['decline-master',...(m.coins>=9?['hire-master']:[])]}
];
function offer(m,draw){if(m.year<7||m.year-m.events.last<8||draw('chance')>=.18)return null;const e=D.pick(entries,m,draw('choice'));return e?{id:e.id,choices:e.choices(m),data:{}}:null;}
function resolve(m,policy,id,choice){const e=entries.find(x=>x.id===id);if(!e||!e.when(m)||!e.choices(m).includes(choice))throw Error('Invalid dilemma');let n={...m,events:{...m.events,last:m.year,pending:[...m.events.pending]}},cost=0,grain=0;
if(choice==='welcome'){grain=12;n.events.pending.push({id:'arrival',due:m.year+2});}
if(choice==='fund-pact'){cost=8;n.events.pending.push({id:'pact',due:m.year+2});}
if(choice==='share-grain'){grain=8;n.politics={...m.politics,support:R.shift(m.politics.support,{peasants:15})};}
const support=d=>{n.politics={...n.politics,support:R.shift(n.politics.support,d)};};
const authority=d=>{n.politics={...n.politics,authority:Math.max(0,Math.min(n.politics.charter?65:100,n.politics.authority+d))};};
const defer=id=>n.events.pending.push({id,due:m.year+2});
if(choice==='open-gates')defer('epidemic-loss');
if(choice==='support-sick'){grain=10;defer('epidemic-mitigated');}
if(choice==='retaliate'){support({merchants:-20});authority(5);}
if(choice==='arbitrate'){cost=6;support({merchants:15});}
if(choice==='assert-boundary'){authority(5);support({peasants:-15});}
if(choice==='settle-boundary'){cost=7;support({peasants:15});}
if(choice==='claim-authority'){authority(10);support({peasants:-10,artisans:-10,merchants:-10});}
if(choice==='confirm-rights'){authority(-10);support({peasants:10,artisans:10,merchants:10});}
if(choice==='deny-guild')support({artisans:-20});
if(choice==='recognize-guild'){cost=5;support({artisans:20});}
if(choice==='hire-master'){cost=9;defer('master');}
n.coins-=cost;n.stock-=grain;return {model:n,policy,ledger:{eventCost:cost,eventGrain:grain,eventChoice:choice}};
}
function mature(m){const due=m.events.pending.filter(x=>x.due<=m.year),pending=m.events.pending.filter(x=>x.due>m.year);let n={...m,events:{...m.events,pending}},arrivals=0,deaths=0;
for(const e of due){if(e.id==='arrival'){const count=Math.min(3,Math.max(0,500-n.people));arrivals+=count;n.people+=count;n.farmers+=count;}if(e.id==='epidemic-loss'||e.id==='epidemic-mitigated'){const count=Math.min(n.people-1,Math.ceil(n.people*(e.id==='epidemic-loss'?.15:.10)));deaths+=count;n.people-=count;}if(e.id==='master')n.rate=Math.min(12,n.rate+1);if(e.id==='pact')n.politics={...n.politics,support:R.shift(n.politics.support,{merchants:20})};}
return {model:n,arrivals,deaths,matured:due.map(x=>x.id)};
}
return {initial,offer,resolve,mature,ids:entries.map(x=>x.id)};
});
