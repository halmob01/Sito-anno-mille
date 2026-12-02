/* Generic bounded stakeholder metrics and funded transfers. No domain dependencies. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.CampaignInterests=api;})(globalThis,function(){
'use strict';
function shift(value,delta){if(!Number.isSafeInteger(value)||value<0||value>100||!Number.isSafeInteger(delta))throw Error('Invalid metric');return Math.max(0,Math.min(100,value+delta));}
function transfer(source,target,amount){if(![source,target,amount].every(x=>Number.isSafeInteger(x)&&x>=0)||amount>source||!Number.isSafeInteger(target+amount))throw Error('Invalid transfer');return {source:source-amount,target:target+amount};}
return {shift,transfer};
});
