/* Anno Mille — economia del villaggio. Un turno = un ciclo: lavori -> raccolto -> tributo -> scambi -> cibo -> popolazione -> fiducia.
 * Coefficienti ipotetici di gioco, non dati storici. Funzioni pure: nessun DOM, nessun caso (il clima arriva dal contesto).
 * Regole riprese da Feudo II (economia.js, agricoltura.js): rotazione triennale con primo raccolto più scarso,
 * attrezzi che alzano la resa, granaio che limita le perdite, collegamento alla fiera che fa rendere il commercio. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AnnoMilleEconomia=api;})(globalThis,function(){
'use strict';

const params={
 yieldTwoFields:1.45,yieldThreeFields:1.75,yieldFirstRotation:1.2,toolsBonus:.15,extraFarmer:.3,millBonus:1.06,
 weather:{good:1.2,fair:1,poor:.7},
 tribute:[.2,.2,.25,.25,.3],tributeGift:.1,tributeCharter:.1,
 storage:50,granaryStorage:150,
 artisanIncome:2,merchantIncomeRoad:4,merchantIncome:1,marketBonus:1,roadBonus:1,millIncome:2,
 lordCoinShare:.25,charterRent:3,
 sellPrice:1,sellPriceFair:1.5,buyPrice:3,buyPricePoor:4,
 growth:.05,famineLoss:.5,
 baseHousing:55,
 guardCrew:3,feast:{coins:4,trust:6},share:{trust:6},corvee:{trust:8},tax:{trust:5},gift:{coins:6}
};

// Cantieri. min = primo capitolo in cui compaiono. crew = lavoratori tolti ai campi nel turno del cantiere.
const catalogue={
 rotation:{cost:5,crew:0,min:0,points:0},
 tools:{cost:6,crew:0,min:0,points:0,repeat:2},
 clear:{cost:4,crew:6,min:0,points:0,repeat:2},
 mill:{cost:12,crew:6,min:1,points:5},
 granary:{cost:8,crew:4,min:1,points:5},
 bridge:{cost:14,crew:8,min:2,points:5},
 road:{cost:10,crew:6,min:2,points:5,requires:['bridge']},
 workshops:{cost:12,crew:6,min:2,points:5},
 housing:{cost:10,crew:6,min:3,points:5,housing:30},
 market:{cost:16,crew:6,min:3,points:8,requires:['road']},
 housing2:{cost:14,crew:6,min:4,points:5,housing:30,requires:['housing']},
 walls:{cost:24,crew:10,min:4,points:10,housing:20},
 cathedral:{cost:18,crew:8,min:4,points:8},
 townhall:{cost:20,crew:8,min:4,points:12,requires:['charter']}
};
const ranks=[['manor',0],['village',60],['borough',95],['town',135],['city',175]];

function initial(){
 return {grain:30,coins:8,people:40,trust:60,artisans:0,merchants:0,land:32,fields:2,tools:0,cleared:0,built:{},charter:false};
}

const has=(s,id)=>id==='charter'?s.charter:Boolean(s.built[id]);
function count(s,id){if(id==='tools')return s.tools;if(id==='clear')return s.cleared;if(id==='rotation')return s.fields===3?1:0;return s.built[id]?1:0;}
function canBuild(s,id,level=4){
 const p=catalogue[id];if(!p)return {ok:false,why:'unknown'};
 if(level<p.min)return {ok:false,why:'later'};
 if(count(s,id)>=(p.repeat??1))return {ok:false,why:'done'};
 const missing=(p.requires??[]).find(r=>!has(s,r));
 if(missing)return {ok:false,why:'requires',missing};
 if(s.coins<p.cost)return {ok:false,why:'cost',cost:p.cost};
 return {ok:true};
}
function housing(s){return params.baseHousing+Object.keys(s.built).reduce((n,id)=>n+(catalogue[id]?.housing??0),0);}
function artisanCap(s){return s.built.workshops?Math.floor(s.people/3):3;}
function merchantCap(s){return s.built.road?Math.max(2,Math.floor(s.people/10)):0;}
function points(s){
 return s.people+2*(s.artisans+s.merchants)+Object.keys(s.built).reduce((n,id)=>n+(catalogue[id]?.points??0),0)+(s.charter?10:0);
}
function rank(s){const p=points(s);let r=ranks[0];for(const x of ranks)if(p>=x[1])r=x;const i=ranks.indexOf(r);return {id:r[0],index:i,points:p,next:ranks[i+1]?.[1]??null,nextId:ranks[i+1]?.[0]??null};}
const clamp=n=>Math.max(0,Math.min(100,Math.round(n)));
const nn=n=>Number.isFinite(n)&&n>=0;

// policy: {project, work:'artisans'|'merchants'|'fields', grain:'sell'|'buy'|'share', community:'feast'|'corvee'|'tax'|'guard', lord:'gift'|'plead'}
// context: {weather:'good'|'fair'|'poor', raid:boolean, level, effects:{grain,coins,trust,people,artisans,merchants,yieldMult,tradeMult,build,charter,tools}}
function cycle(state,policy={},context={}){
 const s=structuredClone(state),notes=[],level=context.level??0,fx=context.effects??{};
 const weather=params.weather[context.weather??'fair'];if(!weather)throw Error('invalid weather');
 const opening={grain:s.grain,coins:s.coins,people:s.people,trust:s.trust};
 const flow={harvest:0,tribute:0,bought:0,sold:0,eaten:0,shared:0,spoiled:0,raided:0,income:0,lordCoins:0,spent:0,upkeep:0,grown:0,lost:0};
 let trust=0;

 // 1. Effetti della decisione del turno (dilemma)
 s.grain=Math.max(0,s.grain+(fx.grain??0));s.coins=Math.max(0,s.coins+(fx.coins??0));
 s.people=Math.max(10,s.people+(fx.people??0));trust+=fx.trust??0;
 s.artisans=Math.max(0,s.artisans+(fx.artisans??0));s.merchants=Math.max(0,s.merchants+(fx.merchants??0));
 if(fx.tools)s.tools=Math.min(2,s.tools+fx.tools);
 if(fx.build&&!s.built[fx.build]){s.built[fx.build]=true;notes.push('built:'+fx.build);}
 if(fx.charter){s.charter=true;notes.push('charter');}
 if(fx.merchants&&!s.built.road)s.merchants=Math.min(s.merchants,2);

 // 2. Cantiere: si paga subito, toglie braccia ai campi per questo turno, l'effetto vale da subito sulla mappa e dal turno dopo sulla produzione
 let crew=0,fresh=false,built=null;
 if(policy.project){
  const c=canBuild(s,policy.project,level);if(!c.ok)throw Error('cannot build '+policy.project+': '+c.why);
  const p=catalogue[policy.project];s.coins-=p.cost;flow.spent+=p.cost;
  crew=policy.community==='corvee'?0:p.crew;built=policy.project;
 }
 if(policy.community==='guard')crew+=params.guardCrew;
 if(policy.community==='corvee'){if(!policy.project)throw Error('corvee needs a project');trust-=params.corvee.trust;}

 // 3. Lavoro: artigiani e mercanti
 if(policy.work==='artisans'){const before=s.artisans;s.artisans=Math.min(artisanCap(s),s.artisans+3);if(s.artisans===before)throw Error('no room for artisans');}
 if(policy.work==='merchants'){if(!s.built.road)throw Error('merchants need the road');const before=s.merchants;s.merchants=Math.min(merchantCap(s),s.merchants+2);if(s.merchants===before)throw Error('no room for merchants');}
 if(policy.work==='fields'){if(!s.artisans&&!s.merchants)throw Error('nobody to send back');s.artisans=Math.floor(s.artisans/2);s.merchants=Math.floor(s.merchants/2);}
 const farmers=Math.max(0,s.people-s.artisans-s.merchants-crew);

 // 4. Raccolto
 if(built==='rotation'){s.fields=3;fresh=true;}
 const base=s.fields===3?(fresh?params.yieldFirstRotation:params.yieldThreeFields):params.yieldTwoFields;
 const perFarmer=(base+params.toolsBonus*s.tools)*weather*(s.built.mill?params.millBonus:1)*(fx.yieldMult??1);
 flow.harvest=Math.floor(Math.min(farmers,s.land)*perFarmer+Math.max(0,farmers-s.land)*params.extraFarmer*weather);
 if(policy.lord==='plead'&&context.weather!=='poor')throw Error('plead only in poor years');
 const lordShare=params.tribute[Math.min(level,params.tribute.length-1)];
 const share=s.charter?params.tributeCharter:policy.lord==='gift'||policy.lord==='plead'?params.tributeGift:lordShare;
 if(policy.lord==='plead')trust-=2;
 flow.tribute=Math.round(flow.harvest*share);
 s.grain+=flow.harvest-flow.tribute;
 if(policy.lord==='gift'){if(s.coins<params.gift.coins)throw Error('gift unaffordable');s.coins-=params.gift.coins;flow.spent+=params.gift.coins;}

 // 5. Razzia: le mura proteggono
 if(context.raid&&!s.built.walls){const g=policy.community==='guard'?.1:.3;flow.raided=Math.floor(s.grain*g);s.grain-=flow.raided;const c=Math.floor(s.coins*g*.66);s.coins-=c;flow.raidedCoins=c;}

 // 6. Botteghe, commercio, mulino; il signore prende la sua parte in monete
 const tradeMult=fx.tradeMult??1;
 const artisanEach=params.artisanIncome+(s.built.market?params.marketBonus:0)+(s.built.road?params.roadBonus:0);
 const merchantEach=(s.built.road?params.merchantIncomeRoad:params.merchantIncome)+(s.built.market?params.marketBonus:0);
 flow.income=Math.floor((s.artisans*artisanEach+s.merchants*merchantEach)*tradeMult)+(s.built.mill?params.millIncome:0);
 flow.lordCoins=s.charter?Math.min(params.charterRent,flow.income):Math.floor(flow.income*params.lordCoinShare);
 s.coins+=flow.income-flow.lordCoins;
 if(policy.community==='tax'){const t=Math.floor(s.people/5);s.coins+=t;flow.tax=t;trust-=params.tax.trust;}
 if(policy.community==='feast'){if(s.coins<params.feast.coins)throw Error('feast unaffordable');s.coins-=params.feast.coins;flow.spent+=params.feast.coins;trust+=params.feast.trust;}

 // 7. Comprare grano prima di mangiare
 const need=s.people;
 const buyPrice=context.weather==='poor'?params.buyPricePoor:params.buyPrice;
 if(policy.grain==='buy'){const want=Math.max(0,need+Math.ceil(need/4)-s.grain);flow.bought=Math.min(want,Math.floor(s.coins/buyPrice));s.coins-=flow.bought*buyPrice;s.grain+=flow.bought;flow.boughtCost=flow.bought*buyPrice;}

 // 8. Cibo
 flow.eaten=Math.min(s.grain,need);s.grain-=flow.eaten;
 const gap=need-flow.eaten;
 if(policy.grain==='share'){flow.shared=Math.min(s.grain,Math.ceil(s.people/5));s.grain-=flow.shared;trust+=flow.shared?params.share.trust:0;}

 // 9. Vendere ciò che supera la riserva (mezzo anno di cibo)
 const sellPrice=s.built.road?params.sellPriceFair:params.sellPrice;
 if(policy.grain==='sell'){flow.sold=Math.max(0,s.grain-Math.ceil(s.people/2));s.grain-=flow.sold;s.coins+=Math.floor(flow.sold*sellPrice*tradeMult);flow.soldFor=Math.floor(flow.sold*sellPrice*tradeMult);}

 // 10. Manutenzione degli edifici dal terzo capitolo; scorte oltre la capacità vanno perse
 if(level>=2){flow.upkeep=Math.min(s.coins,Object.keys(s.built).filter(id=>catalogue[id]?.points).length*(level>=3?2:1));s.coins-=flow.upkeep;}
 const cap=s.built.granary?params.granaryStorage:params.storage;
 if(s.grain>cap){flow.spoiled=s.grain-cap;s.grain=cap;}

 // 11. Il cantiere è finito
 if(built&&built!=='rotation'){
  if(built==='tools')s.tools+=1;else if(built==='clear'){s.cleared+=1;s.land+=8;}else s.built[built]=true;
 }
 if(built)notes.push('built:'+built);

 // 12. Popolazione
 if(gap>0){flow.lost=Math.ceil(gap*params.famineLoss);s.people=Math.max(10,s.people-flow.lost);}
 else{
  const immigration=(s.built.market?3:0)+(s.built.road?2:0)+(s.charter?3:0)+(s.trust>=65?1:0);
  const room=Math.max(0,housing(s)-s.people);
  // Senza scorte la popolazione cresce poco: le famiglie aspettano anni migliori.
  const births=Math.round(s.people*params.growth*(s.grain>=s.people/4?1:.4));
  if(s.grain<s.people/4)notes.push('tight');
  flow.grown=Math.min(room,births+immigration);
  if(room<=births)notes.push('crowded');
  s.people+=flow.grown;
 }
 const maxSpecial=Math.floor(s.people*.6);
 if(s.artisans+s.merchants>maxSpecial){const k=maxSpecial/(s.artisans+s.merchants);s.artisans=Math.floor(s.artisans*k);s.merchants=Math.floor(s.merchants*k);}

 // 13. Fiducia: la fame pesa più di tutto; i guadagni rallentano quando la fiducia è già alta
 if(gap>0)trust-=Math.min(15,2+2*Math.ceil(gap/4));
 if(s.built.cathedral)trust+=1;
 if(context.weather==='poor'&&share>=lordShare)trust-=2;
 if(s.people>=housing(s))trust-=3;
 trust-=Math.round((s.trust-50)/10);
 if(flow.raided)trust-=3;
 const t0=s.trust;
 s.trust=clamp(trust>0?t0+trust*(100-t0)/50:t0+trust);
 if(fx.charter)s.trust=clamp(s.trust+0);

 if(![s.grain,s.coins,s.people].every(nn))throw Error('negative stock');
 return {state:s,flow,gap,need,farmers,crew,built,notes,opening,trustChange:s.trust-t0,storage:cap,weather:context.weather??'fair'};
}

return {params,catalogue,ranks,initial,cycle,canBuild,housing,artisanCap,merchantCap,points,rank,has};
});
