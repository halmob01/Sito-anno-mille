/* Pack-specific quick plans. A plan is an ordinary, validated campaign command,
 * not a new mechanic or a second model. No hidden event or seed is read. */
(function(root,factory){const api=typeof module==='object'?factory(require('./survival.js')):factory(root.FeudoSurvival);if(typeof module==='object')module.exports=api;else root.FeudoQuickPlans=api;})(globalThis,function(S){
'use strict';
const phaseOrders={
 land:['convert','tools','expand','build-granary','build-mill'],
 surplus:['build-granary','build-mill','expand','tools','build-housing','fair'],
 borough:['build-workshops','build-bridge','fair','build-market','build-housing','tools'],
 town:['build-market','build-housing','build-walls','charter','build-workshops','build-bridge']
};
function first(m,ids){return ids.find(id=>S.canOrder(m,[id]));}
function choices(s,game){
 if(s.phase!=='ready'||s.version<8)return [];
 const m=s.model,season=game.view(s).season,base={...s.policy},late=season==='borough'||season==='town';
 const urban=urbanStatus(m),consolidate=late&&urban.foundation;
 const protect=first(m,['build-granary']);
 const invest=consolidate?undefined:first(m,phaseOrders[season]??phaseOrders.land);
 const commerce=first(m,late?['fair','build-market','build-bridge','build-workshops']:['fair','tools','expand']);
 const candidates=[
  {id:'protect',orders:protect&&protect!==invest?[protect]:[],policy:{...base,trade:'hold',labor:'land',imports:'need'}},
  {id:'invest',intent:consolidate?'sustain':'invest',orders:invest?[invest]:[],policy:{...base,trade:'safe',labor:late?'craft':'land',...(consolidate?{imports:'none',governance:'concession',route:'fair'}:{})}},
  {id:'trade',orders:commerce&&commerce!==invest?[commerce]:[],policy:{...base,trade:'sell',labor:late?'trade':'land',route:m.fairUnlocked||commerce==='fair'&&commerce!==invest?'fair':'local'}}
 ];
 return candidates.map(({id,intent,orders,policy})=>{
  const command={orders,policy},preview=game.preview(s,command),forecast=S.forecast(m,orders,policy.trade,policy.labor,policy,s.version);
  return {id,intent:intent??id,command,cost:preview.public.orderCost,shortage:forecast.shortage,stock:forecast.stock,coins:forecast.coins,span:preview.cycles};
 });
}
// A factual view of the existing urban rules, not another settlement classifier.
function urbanStatus(m){
 const b=m.infrastructure?.built??{},missing=['market','housing','workshops','bridge'].filter(id=>!(b[id]>0));
 const work=m.urbanWork??[],average=work.length?work.reduce((a,b)=>a+b,0)/work.length:0;
 return {foundation:m.people>=85&&!!m.fairUnlocked&&!missing.length,missing,average,specialists:(m.artisans??0)+(m.merchants??0)};
}
function objective(s,game){
 const m=s.model,season=game.view(s).season,b=m.infrastructure?.built??{},active=id=>(b[id]??0)>0;
 switch(season){
 case 'land':return {id:'rotation',done:m.fields===3?1:0,total:1};
 case 'surplus':return {id:'infrastructure',done:Number(active('granary'))+Number(active('mill'))+Number(m.fairUnlocked),total:3};
 case 'borough':return {id:'borough',done:Number(active('bridge'))+Number(active('workshops'))+Number(m.fairUnlocked),total:3};
 case 'town':return {id:'town',done:Number(active('market'))+Number(active('housing'))+Number(m.settlement==='town'),total:3};
 default:return null;
 }
}
function matches(command,draft,policy){
 if(command.orders.length!==draft.orders.length||command.orders.some((id,i)=>id!==draft.orders[i]))return false;
 const effective={...policy,...draft.policy};
 return Object.keys(command.policy).every(k=>command.policy[k]===effective[k]);
}
return {choices,objective,matches,urbanStatus};
});
