/* Deterministic teaching model. All quantities and coefficients are hypothetical. */
(function(root,factory){const api=factory(typeof module==='object'?require('./agricoltura.js'):root.Agricoltura);if(typeof module==='object')module.exports=api;else root.FeudoEconomy=api;})(globalThis,function(A){
'use strict';
const initial=()=>({fields:2,hectares:12,rate:10,people:40,artisans:0,stock:5,coins:0,market:false,year:0,ledger:null});
function season(s,{weather=1,save=5,sell=false,invest=false,migrate=false,fee=0,price=1,workshop=false}={}){
 if(!Number.isFinite(weather)||weather<0||weather>2||!Number.isInteger(save)||save<0||!Number.isInteger(fee)||fee<0)throw Error('Invalid season');
 // Specialization reduces agricultural labor in subsequent seasons.
 const labor=Math.max(.5,1-s.artisans/s.people);
 const harvest=Math.floor(A.harvest(s.hectares,s.fields,s.rate*weather*labor));
 const seed=8,tribute=7,available=harvest+s.stock;
 const paidSeed=Math.min(seed,available),paidTribute=Math.min(tribute,available-paidSeed);
 const food=Math.min(s.people,available-paidSeed-paidTribute),shortage=s.people-food;
 const remaining=available-paidSeed-paidTribute-food;
 const stock=Math.min(save,remaining),surplus=remaining-stock;
 const sold=sell&&s.market?surplus:0;
 const goods=workshop&&s.market?Math.min(s.artisans,Math.floor(s.coins/2)):0,materialCost=goods*2,goodsRevenue=goods*5,grainRevenue=sold*price;
 const grossCoins=s.coins+grainRevenue+goodsRevenue-materialCost,paidFee=Math.min(fee,grossCoins),coins=grossCoins-paidFee;
 const investment=invest&&coins>=5?5:0;
 const people=shortage?Math.max(1,s.people-Math.ceil(shortage/4)):s.people+(surplus+stock>=10?2:0);
 const artisans=migrate&&s.market&&shortage===0&&surplus>=5?Math.min(people,s.artisans+2):Math.min(people,s.artisans);
 return {...s,year:s.year+1,rate:s.rate+(investment?1:0),people,artisans,stock:stock+surplus-sold,coins:coins-investment,ledger:{harvest,opening:s.stock,seed:paidSeed,tribute:paidTribute,unpaidSeed:seed-paidSeed,unpaidTribute:tribute-paidTribute,food,shortage,reserve:stock,surplus,sold,investment,fee:paidFee,weather,grainRevenue,goods,materialCost,goodsRevenue}};
}
const rules={
 rotazione:{biennale:s=>season({...s,fields:2}),triennale:s=>season({...s,fields:3})},
 riserve:{riserva:s=>season(s,{save:10}),attrezzi:s=>season({...s,market:true},{sell:true,invest:true})},
 mercato:{locale:s=>season({...s,market:true},{sell:true,weather:.8}),fiera:s=>season({...s,market:true},{sell:true,weather:.8,fee:3,price:2})},
 borgo:{campagna:s=>season(s,{sell:true}),borgo:s=>season(s,{sell:true,migrate:true})},
 comune:{patto:s=>season(s,{sell:true,save:8,workshop:true}),autonomia:s=>season(s,{sell:true,workshop:true})}
};
function assess(s,sceneId,choiceId){
 const apply=rules[sceneId]?.[choiceId];if(!apply)throw Error('Scelta economica sconosciuta');
 const next=apply(s);let reason='';
 if(sceneId==='riserve'&&choiceId==='attrezzi'&&next.ledger.investment!==5)reason='Per acquistare gli attrezzi servono 5 monete, ottenibili anche vendendo le eccedenze di questo raccolto.';
 if(sceneId==='mercato'&&choiceId==='fiera'&&(next.ledger.fee!==3||next.ledger.sold===0))reason='Per partecipare alla fiera servono eccedenze da vendere e 3 monete per il viaggio.';
 if(sceneId==='borgo'&&choiceId==='borgo'&&next.artisans<=s.artisans)reason='La bottega a tempo pieno richiede un mercato attivo e almeno 5 sacchi eccedenti dopo aver coperto gli obblighi.';
 if(sceneId==='comune'&&choiceId==='autonomia'&&s.artisans===0)reason='In questo scenario non si è ancora formato un gruppo di artigiani urbani che possa promuovere l’associazione.';
 return {allowed:!reason,reason,next};
}
function replay(decisions){let s=initial();for(const d of decisions){const a=assess(s,d.sceneId,d.choiceId);if(!a.allowed)throw Error(a.reason);s=a.next;}return s;}
return {initial,season,assess,replay};});