/* Generic persistent construction projects; payment at start, progress per production cycle. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.CampaignProjects=api;})(globalThis,function(){
'use strict';
function start(state,id,catalog,coins){const p=catalog[id];if(!Object.hasOwn(catalog,id)||state[id]||!Number.isSafeInteger(coins)||coins<p.cost||!Number.isSafeInteger(p.duration)||p.duration<1||!Number.isSafeInteger(p.cost)||p.cost<0)throw Error('Unavailable project');return {projects:{...state,[id]:{remaining:p.duration}},cost:p.cost};}
function advance(state,work=1){if(!Number.isSafeInteger(work)||work<0)throw Error('Invalid work');const completed=[],projects=Object.fromEntries(Object.entries(state).map(([id,p])=>{if(!Number.isSafeInteger(p.remaining)||p.remaining<0)throw Error('Invalid project');const remaining=Math.max(0,p.remaining-work);if(p.remaining&&remaining===0)completed.push(id);return [id,{remaining}];}));return {projects,completed};}
const built=(state,id)=>state[id]?.remaining===0;
return {start,advance,built};
});
