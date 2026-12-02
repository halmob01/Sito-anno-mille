/* Feudo construction pack. All costs and thresholds are hypothetical teaching parameters. */
(function(root,factory){const api=typeof module==='object'?factory(require('../../core/projects.js')):factory(root.CampaignProjects);if(typeof module==='object')module.exports=api;else root.FeudoUrban=api;})(globalThis,function(P){
'use strict';
const catalog=Object.freeze({mill:{cost:12,duration:2},granary:{cost:10,duration:2},workshop:{cost:16,duration:3},road:{cost:18,duration:3},walls:{cost:25,duration:4}});
const built=(m,id)=>P.built(m.projects,id);
function eligible(m,id){return Object.hasOwn(catalog,id)&&!m.projects[id]&&(id!=='workshop'||m.artisans>=2)&&(id!=='road'||m.fairUnlocked)&&(id!=='walls'||m.people>=70&&built(m,'workshop')&&built(m,'road'));}
function stage(m){if(m.people>=90&&m.artisans>=6&&m.merchants>=3&&built(m,'workshop')&&built(m,'road')&&m.fairUnlocked)return 'town';if(m.people>=55&&m.artisans>=2&&built(m,'workshop')&&m.fairUnlocked)return 'borough';if(m.people>=45&&m.stock>=10)return 'village';return 'manor';}
function begin(m,ids){let projects=m.projects,cost=0;for(const id of ids){if(!eligible({...m,projects},id))throw Error('Unavailable building');const p=P.start(projects,id,catalog,m.coins-cost);projects=p.projects;cost+=p.cost;}return {model:{...m,projects,coins:m.coins-cost},cost};}
function finish(m){const p=P.advance(m.projects,m.ledger.shortage===0?1:0);const n={...m,projects:p.projects};return {model:{...n,settlement:stage(n)},completed:p.completed};}
return {catalog,built,eligible,stage,begin,finish};
});
