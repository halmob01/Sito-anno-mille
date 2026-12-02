(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.CampaignScoring=api;})(globalThis,function(){
'use strict';
const ratio=(value,target)=>Math.max(0,Math.min(1,value/target));
function weighted(metrics){return Math.round(metrics.reduce((n,m)=>n+m.weight*ratio(m.value,m.target),0));}
return {ratio,weighted};
});
