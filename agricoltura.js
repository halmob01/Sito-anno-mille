(function(root,factory){const a=factory();if(typeof module==='object')module.exports=a;else root.Agricoltura=a})(globalThis,function(){
'use strict';
function rotation(fields,year){if(![2,3].includes(fields)||!Number.isInteger(year)||year<0)throw Error('Rotazione non valida');const crops=fields===2?['Frumento','Maggese']:['Frumento','Legumi','Maggese'];return crops.map((_,i)=>crops[(i+year)%fields]);}
function harvest(hectares,fields,yieldRate=10){if(!Number.isFinite(hectares)||hectares<=0||![2,3].includes(fields)||!Number.isFinite(yieldRate)||yieldRate<0)throw Error('Parametri non validi');return hectares*(fields-1)/fields*yieldRate;}
function balance(harvest,consumption,seed,tribute,reserve){const a=[harvest,consumption,seed,tribute,reserve];if(a.some(n=>!Number.isFinite(n)||n<0))throw Error('Bilancio non valido');const net=harvest-consumption-seed-tribute-reserve;return {surplus:Math.max(0,net),shortage:Math.max(0,-net)};}
return {rotation,harvest,balance};});