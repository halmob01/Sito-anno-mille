/* Pure contextual event selection. Randomness is supplied by the caller. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.CampaignEventDeck=api;})(globalThis,function(){
'use strict';
function pick(entries,state,draw){if(!Number.isFinite(draw)||draw<0||draw>=1)throw Error('Invalid draw');const eligible=entries.filter(e=>e.when(state));return eligible[Math.floor(draw*eligible.length)]??null;}
return {pick};
});
