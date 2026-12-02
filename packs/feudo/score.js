(function(root,factory){const api=typeof module==='object'?factory(require('../../core/scoring.js')):factory(root.CampaignScoring);if(typeof module==='object')module.exports=api;else root.FeudoScore=api;})(globalThis,function(K){
'use strict';
function profile(s){const m=s.model,years=Math.max(1,s.cycle),built=Object.values(m.infrastructure?.built??{}).filter(x=>x>0).length;
const metrics=[{id:'population',value:m.people,target:100,weight:250},{id:'food',value:Math.max(0,1-m.foodLoss/(years*40)),target:1,weight:300},{id:'reserve',value:m.stock,target:Math.max(1,m.people),weight:150},{id:'urban',value:built,target:7,weight:200},{id:'diversification',value:(m.artisans??0)+(m.merchants??0),target:20,weight:100}];
return {score:s.outcome==='collapse'?0:K.weighted(metrics),metrics,politics:m.politics??null,settlement:m.settlement??'manor'};
}
return {profile};
});
