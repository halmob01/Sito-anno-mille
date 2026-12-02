/* Political institutions are distinct from economic settlement stages. */
(function(root,factory){const api=typeof module==='object'?factory(require('../../core/interests.js')):factory(root.CampaignInterests);if(typeof module==='object')module.exports=api;else root.FeudoPolitics=api;})(globalThis,function(I){
'use strict';
const rates=Object.freeze({low:10,normal:20,high:35});
const initial=()=>({authority:80,peasants:70,artisans:65,merchants:65,tension:0,autonomy:0,treasury:0,cooldown:0,institution:'lordship'});
function valid(m,levy){return Object.hasOwn(rates,levy)&&!(m.politics.institution==='charter'&&levy==='high');}
function cycle(model,policy){
 const p=model.politics,l=model.ledger,r=rates[policy.levy],net=Math.max(0,l.grainRevenue+l.goodsRevenue-l.materialCost-l.fee-l.buyCost);
 const tax=Math.min(model.coins,Math.floor(net*r/100)),money=I.transfer(model.coins,p.treasury,tax);
 const organized=model.artisans+model.merchants>=5&&model.fairUnlocked;
 const peasants=I.shift(p.peasants,l.shortage>0?-8:policy.levy==='high'?-2:1);
 const artisans=I.shift(p.artisans,policy.levy==='high'?-4:policy.levy==='low'?2:0);
 const merchants=I.shift(p.merchants,policy.levy==='high'?-5:policy.levy==='low'?2:0);
 const tension=I.shift(p.tension,(organized&&p.institution!=='charter'?(policy.levy==='high'?7:policy.levy==='normal'?3:1):-3)+(l.shortage>0?5:0));
 const authority=I.shift(p.authority,l.shortage>0?-2:policy.levy==='high'&&tension<50?1:tension>=75?-2:0);
 const next={...p,treasury:money.target,peasants,artisans,merchants,tension,authority,cooldown:Math.max(0,p.cooldown-1)};
 const n={...model,coins:money.source,politics:next,government:next.institution,ledger:{...l,politicalLevy:tax,authority,tension}};
 const choices=['negotiate','enforce'];if(organized&&p.institution!=='charter')choices.push('charter');
 const interrupt=organized&&tension>=50&&next.cooldown===0?{id:'political-demand',choices,data:{tension,authority,peasants,artisans,merchants}}:null;
 return {model:n,interrupt};
}
function resolve(model,policy,choice){
 const p=model.politics,organized=model.artisans+model.merchants>=5&&model.fairUnlocked;
 if(!['negotiate','enforce','charter'].includes(choice)||choice==='charter'&&(!organized||p.institution==='charter'))throw Error('Invalid political choice');
 let n={...p,cooldown:5},levy=policy.levy,coins=model.coins,support=0;
 if(choice==='negotiate'){support=Math.min(8,p.treasury);const funds=I.transfer(p.treasury,model.coins,support);n.treasury=funds.source;coins=funds.target;n.tension=I.shift(p.tension,-30);n.authority=I.shift(p.authority,-5);n.merchants=I.shift(p.merchants,12);n.artisans=I.shift(p.artisans,12);levy='low';if(p.institution==='lordship')n.institution='agreement';}
 if(choice==='enforce'){n.tension=I.shift(p.tension,-10);n.authority=I.shift(p.authority,5);n.merchants=I.shift(p.merchants,-18);n.artisans=I.shift(p.artisans,-15);n.peasants=I.shift(p.peasants,-8);if(p.institution!=='charter')levy='high';}
 if(choice==='charter'){n.tension=I.shift(p.tension,-45);n.authority=I.shift(p.authority,-25);n.autonomy=I.shift(p.autonomy,60);n.merchants=I.shift(p.merchants,20);n.artisans=I.shift(p.artisans,20);n.institution='charter';levy='low';}
 return {model:{...model,coins,politics:n,government:n.institution},policy:{...policy,levy},ledger:{politicalChoice:choice,politicalSupport:support,authorityDelta:n.authority-p.authority,autonomyDelta:n.autonomy-p.autonomy}};
}
return {rates,initial,valid,cycle,resolve};
});
