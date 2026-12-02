/* Campaign classroom transport and controller. Reuses legacy request/auth; no game-specific scoring. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.CampaignClassroom=api;})(globalThis,function(){
'use strict';
const normalize=v=>String(v??'').trim().replace(/[-\s]/g,'').toUpperCase();
const validCode=v=>/^[A-F0-9]{16}$/.test(v);
const validAlias=v=>typeof v==='string'&&v.trim().length>=1&&v.trim().length<=24&&!/[\x00-\x1f\x7f]/.test(v);
function transport(base,game,version){
 const invoke=(kind,op,payload,token)=>base.request('/rest/v1/rpc/campaign_'+kind,{method:'POST',token,body:{p_game:game,p_version:version,p_op:op,p_data:payload}});
 return {student:(op,payload)=>invoke('student',op,payload),teacher:(token,op,payload={})=>invoke('teacher',op,payload,token),
 login:base.login,teacherAuthorized:base.teacher,activate:base.activate,logout:base.logout};
}
function student({api,storage,key,uuid}){
 function read(){try{return JSON.parse(storage.getItem(key))||null;}catch(_){return null;}}
 function write(p){storage.setItem(key,JSON.stringify(p));return p;}
 async function join(code,alias){
  code=normalize(code);alias=String(alias??'').trim();
  if(!validCode(code)||!validAlias(alias))throw Error('invalid-identity');
  let p=read();
  if(p&&(p.code!==code||p.alias!==alias))throw Error('different-session');
  if(!p)p=write({code,alias,secret:uuid(),registered:false});
  const result=await api.student('join',{code,alias,secret:p.secret});
  if(!result?.ok)throw Error(result?.error||'join-refused');
  return write({...p,registered:true,player:result.player,session:result.session,seed:result.seed,revision:result.revision??0});
 }
 async function publish(progress){
  const p=read();if(!p?.registered)throw Error('not-joined');
  const r=await api.student('update',{code:p.code,secret:p.secret,...progress});
  if(!r?.ok)throw Error(r?.error||'sync-refused');
  return r;
 }
 async function board(){const p=read();if(!p?.registered)throw Error('not-joined');const r=await api.student('board',{code:p.code,secret:p.secret});if(!r?.ok)throw Error(r?.error||'board-refused');return r.rows;}
 function leave(){storage.removeItem(key);}
 return {read,join,publish,board,leave};
}
// Compare at the same simulated checkpoint, not by real-world speed.
function rankRows(rows){
 const counts=new Map();for(const r of rows){const key=r.alias.trim().toLocaleLowerCase();counts.set(key,(counts.get(key)||0)+1);}
 const sorted=rows.slice().sort((a,b)=>b.cycle-a.cycle||b.score-a.score||String(a.player).localeCompare(String(b.player)));
 let cycle=-1,score=-1,rank=0,count=0;
 return sorted.map(r=>{if(r.cycle!==cycle){cycle=r.cycle;score=-1;rank=0;count=0;}count++;if(r.score!==score){score=r.score;rank=count;}
 return {...r,rank:r.status==='joined'?null:rank,displayAlias:counts.get(r.alias.trim().toLocaleLowerCase())>1?r.alias+' · '+String(r.player).slice(0,8):r.alias};});
}
return {transport,student,normalize,validCode,validAlias,rankRows};
});
