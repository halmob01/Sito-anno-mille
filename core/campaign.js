/* Reusable campaign clock and decision orchestrator. No domain, DOM or network dependencies. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.CampaignCore=api;})(globalThis,function(){
'use strict';
const fail=(ok,message)=>{if(!ok)throw Error(message);};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&(Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null);
const ident=v=>typeof v==='string'&&/^[a-z][a-z0-9_-]{0,63}$/.test(v)&&!['constructor','prototype','__proto__'].includes(v);
const int=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const MAX_CYCLES=10000, MAX_ACTIONS=30000;
function json(value,depth=0){
 fail(depth<=40,'Data too deep');
 if(value===null||typeof value==='boolean'||typeof value==='string')return value;
 if(typeof value==='number'){fail(Number.isFinite(value),'Non-finite number');return value;}
 if(Array.isArray(value))return value.map(v=>json(v,depth+1));
 fail(record(value),'Expected JSON data');
 const out={};for(const [k,v] of Object.entries(value)){fail(!['__proto__','constructor','prototype'].includes(k),'Unsafe key');out[k]=json(v,depth+1);}return out;
}
function exact(v,keys){return record(v)&&Object.keys(v).every(k=>keys.includes(k));}
function validateConfig(raw){
 fail(exact(raw,['id','version','calendar','seasons']),'Invalid config');
 const c=json(raw);
 fail(ident(c.id)&&int(c.version,1,1e9),'Invalid identity/version');
 fail(exact(c.calendar,['start','unit','step'])&&int(c.calendar.start,-1e9,1e9)&&ident(c.calendar.unit)&&int(c.calendar.step,1,1000),'Invalid calendar');
 fail(Array.isArray(c.seasons)&&c.seasons.length>0&&c.seasons.length<=100,'Invalid seasons');
 let end=0;const ids=new Set();
 for(const s of c.seasons){
  fail(exact(s,['id','until','span','maxOrders','data'])&&ident(s.id)&&!ids.has(s.id)&&int(s.until,end+1,MAX_CYCLES)&&int(s.span,1,MAX_CYCLES)&&int(s.maxOrders,0,20),'Invalid season');
  ids.add(s.id);end=s.until;
 }
 return c;
}
function createCampaign(raw,domain){
 const c=validateConfig(raw);
 fail(domain&&['initial','prepare','cycle','resolve'].every(k=>typeof domain[k]==='function'),'Missing domain hooks');
 const end=c.seasons.at(-1).until;
 const seasonAt=cycle=>c.seasons.find(s=>cycle<s.until)||null;
 const date=cycle=>c.calendar.start+cycle*c.calendar.step;
 const ctx=(s,extra={})=>({seed:s.seed,cycle:s.cycle,date:date(s.cycle),unit:c.calendar.unit,season:json(seasonAt(s.cycle)||c.seasons.at(-1)),turn:s.turn,...json(extra)});
 function identity(s){fail(record(s)&&s.campaign===c.id&&s.version===c.version&&int(s.seed,0,0xffffffff)&&int(s.cycle,0,end)&&Array.isArray(s.actions)&&s.actions.length<=MAX_ACTIONS,'Wrong campaign state');}
 function initial(seed){
  fail(int(seed,0,0xffffffff),'Invalid seed');
  const p=json(domain.initial({seed,config:json(c)}));
  fail(exact(p,['model','policy'])&&own(p,'model')&&record(p.policy),'Invalid initial domain state');
  return {campaign:c.id,version:c.version,seed,cycle:0,turn:0,phase:'ready',model:p.model,policy:p.policy,active:null,history:[],actions:[],outcome:null};
 }
 function command(raw){
  fail(exact(raw,['orders','policy'])&&Array.isArray(raw.orders)&&raw.orders.every(ident)&&new Set(raw.orders).size===raw.orders.length,'Invalid orders');
  fail(!own(raw,'policy')||record(raw.policy),'Invalid policy');
  return {orders:[...raw.orders],policy:json(raw.policy||{})};
 }
 function finish(s){
  const t=s.active;
  s.history.push({id:t.id,season:t.season,start:t.start,end:s.cycle,planned:t.planned,orders:t.orders,policy:t.policy,preparedLedger:t.preparedLedger,cycles:t.cycles,resolutions:t.resolutions,outcome:s.outcome});
  s.active=null;s.phase=s.outcome||s.cycle===end?'ended':'ready';return s;
 }
 function interruption(v){
  fail(exact(v,['id','choices','data'])&&ident(v.id)&&Array.isArray(v.choices)&&v.choices.length>0&&v.choices.every(ident)&&new Set(v.choices).size===v.choices.length,'Invalid interruption');
  return json(v);
 }
 function run(s){
  const t=s.active;
  while(s.cycle<t.start+t.planned){
   const context=ctx(s,{first:s.cycle===t.start,orders:s.cycle===t.start?t.orders:[]});
   const r=json(domain.cycle(json(s.model),json(s.policy),context));
   fail(exact(r,['model','ledger','interrupt','outcome'])&&own(r,'model')&&record(r.ledger),'Invalid cycle result');
   const start=s.cycle;s.model=r.model;s.cycle++;
   t.cycles.push({cycle:start,startDate:date(start),endDate:date(s.cycle),ledger:r.ledger});
   if(r.outcome!==undefined&&r.outcome!==null){fail(ident(r.outcome),'Invalid outcome');s.outcome=r.outcome;return finish(s);}
   if(r.interrupt!==undefined&&r.interrupt!==null){t.interrupt=interruption(r.interrupt);s.phase='interrupted';return s;}
  }
  return finish(s);
 }
 function plan(state,raw){
  identity(state);fail(state.phase==='ready'&&state.cycle<end,'Turn not ready');
  const a=command(raw),season=seasonAt(state.cycle);
  fail(a.orders.length<=season.maxOrders,'Order budget exceeded');
  // Pure domain validation. No hidden event resolution during preview.
  const p=json(domain.prepare(json(state.model),json(state.policy),json(a),ctx(state)));
  fail(exact(p,['model','policy','public','ledger'])&&own(p,'model')&&record(p.policy)&&(!own(p,'ledger')||record(p.ledger)),'Invalid prepared domain state');
  return {a,season,p,span:Math.min(season.span,season.until-state.cycle,end-state.cycle)};
 }
 function preview(state,raw){
  const {season,p,span}=plan(state,raw);
  return {season:season.id,start:state.cycle,end:state.cycle+span,startDate:date(state.cycle),endDate:date(state.cycle+span),cycles:span,public:p.public??null};
 }
 function commit(state,raw){
  const {a,season,p,span}=plan(state,raw),s=json(state);
  fail(s.actions.length<MAX_ACTIONS,'Action limit');
  s.turn++;s.model=p.model;s.policy=p.policy;
  s.actions.push({type:'turn',command:a});
  s.active={id:s.turn,season:season.id,start:s.cycle,planned:span,orders:a.orders,policy:json(s.policy),preparedLedger:p.ledger??{},cycles:[],resolutions:[],interrupt:null};
  s.phase='running';return run(s);
 }
 function resume(state,choice){
  identity(state);fail(state.phase==='interrupted'&&state.active?.interrupt?.choices.includes(choice),'Invalid interruption choice');
  const s=json(state),t=s.active,i=t.interrupt;
  fail(s.actions.length<MAX_ACTIONS,'Action limit');
  // At a season boundary, resolve the event in the season where it occurred.
  const context={...ctx(s),season:json(c.seasons.find(x=>x.id===t.season)),interruption:json(i),eventCycle:s.cycle-1};
  const r=json(domain.resolve(json(s.model),json(s.policy),choice,context));
  fail(exact(r,['model','policy','ledger','outcome'])&&own(r,'model')&&record(r.policy)&&record(r.ledger),'Invalid resolution');
  s.model=r.model;s.policy=r.policy;t.resolutions.push({cycle:s.cycle,interrupt:i.id,choice,ledger:r.ledger});t.interrupt=null;
  s.actions.push({type:'resume',choice});
  if(r.outcome!==undefined&&r.outcome!==null){fail(ident(r.outcome),'Invalid outcome');s.outcome=r.outcome;return finish(s);}
  s.phase='running';return run(s);
 }
 function replay(seed,actions){
  fail(Array.isArray(actions)&&actions.length<=MAX_ACTIONS,'Invalid action log');
  let s=initial(seed);
  for(const a of actions){
   if(exact(a,['type','command'])&&a.type==='turn')s=commit(s,a.command);
   else if(exact(a,['type','choice'])&&a.type==='resume')s=resume(s,a.choice);
   else throw Error('Invalid action');
  }
  return s;
 }
 function serialize(state){identity(state);return {campaign:c.id,version:c.version,seed:state.seed,actions:json(state.actions)};}
 function restore(raw){
  fail(exact(raw,['campaign','version','seed','actions'])&&raw.campaign===c.id&&raw.version===c.version,'Incompatible save');
  return replay(raw.seed,raw.actions);
 }
 function view(state){
  identity(state);const s=seasonAt(state.cycle);
  return {date:date(state.cycle),unit:c.calendar.unit,cycle:state.cycle,season:state.active?.season||s?.id||null,turn:state.turn,phase:state.phase,nextCycles:state.phase==='ready'&&s?Math.min(s.span,s.until-state.cycle):0,interruption:state.active?.interrupt?json(state.active.interrupt):null};
 }
 return {initial,preview,commit,resume,replay,serialize,restore,view,config:()=>json(c)};
}
return {createCampaign,validateConfig};
});
