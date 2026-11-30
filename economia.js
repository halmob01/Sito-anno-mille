/* Deterministic teaching model; units and coefficients are hypothetical. */
(function(root,factory){const api=factory(typeof module==='object'?require('./agricoltura.js'):root.Agricoltura);if(typeof module==='object')module.exports=api;else root.FeudoEconomy=api;})(globalThis,function(A){
'use strict';
const initial=()=>({fields:2,hectares:12,rate:10,people:40,artisans:0,stock:5,coins:0,market:false,year:0,ledger:null});
function season(s,{weather=1,save=5,sell=false,invest=false,migrate=false}={}){
 if(!Number.isFinite(weather)||weather<0||weather>2||!Number.isInteger(save)||save<0)throw Error('Invalid season');
 const harvest=Math.floor(A.harvest(s.hectares,s.fields,s.rate*weather));
 const seed=8,tribute=7,available=harvest+s.stock;
 const paidSeed=Math.min(seed,available),paidTribute=Math.min(tribute,available-paidSeed);
 const food=Math.min(s.people,available-paidSeed-paidTribute),shortage=s.people-food;
 const remaining=available-paidSeed-paidTribute-food;
 const stock=Math.min(save,remaining),surplus=remaining-stock;
 const sold=sell&&s.market?surplus:0;
 const coins=s.coins+sold,investment=invest&&coins>=5?5:0;
 const people=shortage?Math.max(1,s.people-Math.ceil(shortage/4)):s.people+(surplus+stock>=10?2:0);
 const artisans=migrate&&s.market&&shortage===0&&surplus>=5?Math.min(people,s.artisans+2):Math.min(people,s.artisans);
 return {...s,year:s.year+1,rate:s.rate+(investment?1:0),people,artisans,stock:stock+surplus-sold,coins:coins-investment,ledger:{harvest,opening:s.stock,seed:paidSeed,tribute:paidTribute,unpaidSeed:seed-paidSeed,unpaidTribute:tribute-paidTribute,food,shortage,reserve:stock,surplus,sold,investment}};
}
function replay(decisions){let s=initial();for(const d of decisions){switch(d.sceneId){case 'rotazione':s=season({...s,fields:d.choiceId==='triennale'?3:2});break;case 'riserve':s=season({...s,market:d.choiceId==='attrezzi'},{save:d.choiceId==='riserva'?10:5,sell:d.choiceId==='attrezzi',invest:d.choiceId==='attrezzi'});break;case 'mercato':s=season({...s,market:true},{sell:true,weather:d.choiceId==='fiera'?.9:1});break;case 'borgo':s=season(s,{sell:true,migrate:d.choiceId==='borgo'});break;case 'comune':s=season(s,{sell:true,save:d.choiceId==='patto'?8:5});break;}}return s;}
return {initial,season,replay};});