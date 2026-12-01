/* Deterministic teaching model. All quantities and coefficients are hypothetical. */
(function(root,factory){const api=factory(typeof module==='object'?require('./agricoltura.js'):root.Agricoltura);if(typeof module==='object')module.exports=api;else root.FeudoEconomy=api;})(globalThis,function(A){
'use strict';
const initial=()=>({fields:2,hectares:12,rate:10,people:40,artisans:0,stock:5,coins:0,market:false,route:'none',year:0,ledger:null});
function season(s,{weather=1,transitionFactor=1,save=5,sell=false,invest=false,migrate=false,fee=0,price=1,workshop=false,goodsPrice=5,materialPrice=2}={}){
 if(!Number.isFinite(weather)||weather<0||weather>2||!Number.isInteger(save)||save<0||!Number.isInteger(fee)||fee<0)throw Error('Invalid season');
 // Specialization reduces agricultural labor in subsequent seasons.
 const labor=Math.max(.5,1-s.artisans/s.people);
 const potential=Math.floor(A.harvest(s.hectares,s.fields,s.rate*weather*labor));
 const harvest=Math.floor(A.harvest(s.hectares,s.fields,s.rate*weather*labor*transitionFactor));
 const seed=8,tribute=7,available=harvest+s.stock;
 const paidSeed=Math.min(seed,available),paidTribute=Math.min(tribute,available-paidSeed);
 const food=Math.min(s.people,available-paidSeed-paidTribute),shortage=s.people-food;
 const remaining=available-paidSeed-paidTribute-food;
 const stock=Math.min(save,remaining),surplus=remaining-stock;
 const sold=sell&&s.market?surplus:0;
 const goods=workshop&&s.market?Math.min(s.artisans,Math.floor(s.coins/materialPrice)):0,materialCost=goods*materialPrice,goodsRevenue=goods*goodsPrice,grainRevenue=sold*price;
 const grossCoins=s.coins+grainRevenue+goodsRevenue-materialCost,paidFee=Math.min(fee,grossCoins),coins=grossCoins-paidFee;
 const investment=invest&&coins>=5?5:0;
 const people=shortage?Math.max(1,s.people-Math.ceil(shortage/4)):s.people+(surplus+stock>=10?2:0);
 const recruits=migrate===true?2:migrate||0;
 const artisans=recruits&&s.market&&shortage===0&&surplus>=(recruits===1?3:5)?Math.min(people,s.artisans+recruits):Math.min(people,s.artisans);
 return {...s,year:s.year+1,rate:s.rate+(investment?1:0),people,artisans,stock:stock+surplus-sold,coins:coins-investment,ledger:{harvest,transitionLoss:potential-harvest,opening:s.stock,seed:paidSeed,tribute:paidTribute,unpaidSeed:seed-paidSeed,unpaidTribute:tribute-paidTribute,food,shortage,reserve:stock,surplus,sold,investment,fee:paidFee,weather,grainRevenue,goods,materialCost,goodsRevenue}};
}
const rules={
 rotazione:{biennale:s=>season({...s,fields:2}),triennale:(s,p)=>season({...s,fields:3},{transitionFactor:p?.transition===true?.7:1})},
 riserve:{riserva:s=>season(s,{save:10}),attrezzi:(s,p)=>season({...s,market:true},{sell:true,invest:true,save:p?.reserve??5}),scambio_misto:(s,p)=>season({...s,market:true},{sell:true,invest:true,save:p?.reserve??15})},
 mercato:{locale:(s,p)=>season({...s,market:true,route:'local'},{sell:true,weather:.8,save:p?.reserve??5}),fiera:(s,p)=>season({...s,market:true,route:'fair'},{sell:true,weather:.8,fee:3,price:2,save:p?.reserve??5}),conserva:s=>season({...s,market:true,route:'local'},{weather:.8,save:15})},
 borgo:{campagna:s=>season(s,{sell:true}),borgo:s=>season(s,{sell:true,migrate:true}),apprendista:s=>season(s,{sell:true,migrate:1})},
 comune:{patto:s=>season(s,{sell:true,save:8,workshop:true,goodsPrice:s.route==='fair'?7:5,fee:s.route==='fair'?2:0}),autonomia:s=>season(s,{sell:true,workshop:true,materialPrice:1,goodsPrice:s.route==='fair'?7:5,fee:s.route==='fair'?4:0}),riserva_comune:s=>season({...s,route:'local'},{sell:true,save:15,workshop:true})}
};
function allocatable(sceneId,choiceId){return (sceneId==='riserve'&&['attrezzi','scambio_misto'].includes(choiceId))||(sceneId==='mercato'&&['locale','fiera'].includes(choiceId));}
function assess(s,sceneId,choiceId,plan){
 const apply=rules[sceneId]?.[choiceId];if(!apply)throw Error('Scelta economica sconosciuta');
 const baseline=apply(s);let reason='';
 const limit=baseline.ledger.reserve+baseline.ledger.surplus;
 const transition=sceneId==='rotazione'&&choiceId==='triennale'&&plan?.transition===true&&Object.keys(plan).length===1;
 const allocation=allocatable(sceneId,choiceId)&&plan&&Number.isInteger(plan.reserve)&&plan.reserve>=0&&plan.reserve<=limit&&Object.keys(plan).every(k=>k==='reserve'||k==='convert')&&(plan.convert===undefined||typeof plan.convert==='boolean');
 if(plan!==undefined&&!transition&&!allocation)return {allowed:false,reason:'Piano non valido.',next:baseline};
 let next=plan===undefined?baseline:apply(s,plan);
 if(plan?.convert===true){if(s.fields!==2||sceneId!=='riserve'||!['attrezzi','scambio_misto'].includes(choiceId)||next.ledger.investment!==5||next.coins<5)return {allowed:false,reason:'Per passare alla triennale servono altre 5 monete dopo gli attrezzi.',next};next={...next,fields:3,coins:next.coins-5,ledger:{...next.ledger,conversion:5}};}
 if(sceneId==='riserve'&&['attrezzi','scambio_misto'].includes(choiceId)&&next.ledger.investment!==5)reason='Per acquistare gli attrezzi servono 5 monete, ottenibili anche vendendo le eccedenze di questo raccolto.';
 if(sceneId==='mercato'&&choiceId==='fiera'&&(next.ledger.fee!==3||next.ledger.sold===0))reason='Per partecipare alla fiera servono eccedenze da vendere e 3 monete per il viaggio.';
 if(sceneId==='borgo'&&choiceId==='borgo'&&next.artisans<=s.artisans)reason='La bottega a tempo pieno richiede un mercato attivo e almeno 5 sacchi eccedenti dopo aver coperto gli obblighi.';
 if(sceneId==='borgo'&&choiceId==='apprendista'&&next.artisans<=s.artisans)reason='Per un apprendista servono mercato attivo e almeno 3 sacchi eccedenti dopo gli obblighi.';
 if(sceneId==='comune'&&choiceId==='autonomia'&&s.artisans===0)reason='In questo scenario non si è ancora formato un gruppo di artigiani urbani che possa promuovere l’associazione.';
 return {allowed:!reason,reason,next};
}
function event(s,sceneId){if(sceneId==='riserve')return 'offer';if(sceneId==='mercato')return 'harvest';if(sceneId==='borgo')return s.route==='fair'?'order':'local_demand';if(sceneId==='comune')return s.route==='fair'?'toll':'winter';return null;}
function replay(decisions){let s=initial();for(const d of decisions){const a=assess(s,d.sceneId,d.choiceId,d.plan);if(!a.allowed)throw Error(a.reason);s=a.next;}return s;}
return {initial,season,assess,replay,event,allocatable};});