/* Feudo strategy audit: uses the same engine and existing simulation runner; no alternate economy. */
const {run,command}=require('./simulate-campaign.cjs');
const S=require('../packs/feudo/survival.js');
const scenarios=['prudent','one-order','early-error','no-imports','heavy-tribute','concession','charter'];
function plan(s,scenario){
 const p=command(s,'prudent');
 if(scenario==='one-order')p.orders=p.orders.slice(0,1);
 if(scenario==='early-error'&&s.turn===0)return {orders:[],policy:{...p.policy,trade:'hold',imports:'none',labor:'land'}};
 if(scenario==='no-imports')p.policy.imports='none';
 if(scenario==='heavy-tribute')p.policy.governance='heavy';
 if(scenario==='concession')p.policy.governance='concession';
 if(scenario==='charter'){
  p.policy.governance='concession';
  if(S.canOrder(s.model,['charter']))p.orders=['charter',...p.orders.filter(id=>id!=='charter'&&S.canOrder(s.model,['charter',id])).slice(0,1)];
 }
 return p;
}
function audit(seed,scenario){
 const milestones={},warnings={plans:0,normalShortage:0,droughtShortage:0,multiYearPlans:0},firstShortage={cycle:null,recoveredAt:null};
 const result=run(seed,'prudent',{details:true,plan(s){
  const p=plan(s,scenario),f=S.forecast(s.model,p.orders,p.policy.trade,p.policy.labor,p.policy);
  warnings.plans++;if(f.shortage[0]>0)warnings.droughtShortage++;if(f.shortage[1]>0)warnings.normalShortage++;
  const span=S.config().seasons.find(x=>s.cycle<x.until);if(Math.min(span.span,span.until-s.cycle)>1)warnings.multiYearPlans++;
  return p;
 },observe(s,before){
  const stage=s.model.settlement;if(stage&&!Object.hasOwn(milestones,stage))milestones[stage]=s.cycle;
  if(before&&s.model.foodLoss>before.model.foodLoss&&firstShortage.cycle===null)firstShortage.cycle=s.cycle;
  if(before&&firstShortage.cycle!==null&&firstShortage.recoveredAt===null&&s.cycle>firstShortage.cycle&&s.model.foodLoss===before.model.foodLoss&&s.model.stock>0)firstShortage.recoveredAt=s.cycle;
 }});
 return {...result,scenario,milestones,warnings,firstShortage};
}
function summarize(rows){
 const mean=(r,k)=>r.reduce((n,x)=>n+x[k],0)/r.length;
 return Object.fromEntries([...new Set(rows.map(r=>r.scenario))].map(scenario=>{
  const r=rows.filter(x=>x.scenario===scenario),base=rows.filter(x=>x.scenario==='prudent');
  const matched=r.map(x=>[x,base.find(b=>b.seed===x.seed)]).filter(x=>x[1]);
  return [scenario,{runs:r.length,collapse:r.filter(x=>x.outcome==='collapse').length,peakTown:r.filter(x=>x.peak==='town').length,finalTown:r.filter(x=>x.finalSettlement==='town').length,meanTurns:mean(r,'turns'),meanResumes:mean(r,'resumes'),meanShortageCycles:mean(r,'shortageCycles'),meanScore:mean(r,'score'),meanPeasantSupport:r.reduce((n,x)=>n+x.politics.support.peasants,0)/r.length,meanAutonomy:r.reduce((n,x)=>n+x.politics.autonomy,0)/r.length,charters:r.filter(x=>x.politics.charter).length,shortageRecovered:r.filter(x=>x.firstShortage.recoveredAt!==null).length,matchedScoreDelta:matched.length?matched.reduce((n,[x,b])=>n+x.score-b.score,0)/matched.length:null}];
 }));
}
function report(seeds=Array.from({length:8},(_,i)=>i)){const rows=scenarios.flatMap(s=>seeds.map(seed=>audit(seed,s)));return {seeds,summary:summarize(rows),rows};}
if(require.main===module)console.log(JSON.stringify(report(),null,2));
module.exports={scenarios,plan,audit,summarize,report};
