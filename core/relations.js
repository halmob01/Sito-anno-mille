/* Generic bounded stakeholder relations; independent of campaign and domain. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.CampaignRelations=api;})(globalThis,function(){
'use strict';
function shift(values,deltas){const result={...values};for(const [id,n] of Object.entries(deltas)){if(!Object.hasOwn(values,id)||!Number.isSafeInteger(n)||!Number.isSafeInteger(values[id])||values[id]<0||values[id]>100)throw Error('Invalid relation');result[id]=Math.max(0,Math.min(100,values[id]+n));}return result;}
function lowest(values,ids){if(!ids.length||ids.some(id=>!Object.hasOwn(values,id)))throw Error('Invalid stakeholders');return ids.reduce((a,b)=>values[a]<=values[b]?a:b);}
return {shift,lowest};
});
