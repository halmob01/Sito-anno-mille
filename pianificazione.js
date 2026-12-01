/* A projection uses exactly the same economy rules as the committed decision. */
(function(root,factory){const api=factory(typeof module==='object'?require('./economia.js'):root.FeudoEconomy);if(typeof module==='object')module.exports=api;else root.FeudoPlanning=api;})(globalThis,function(E){
'use strict';
const stations={
 riserve:{title:'Il granaio',instruction:'Organizza il raccolto. Scegli un piano di distribuzione e verifica dove finiscono i sacchi.',ar:'نظّم المحصول واختر خطة لتوزيع الأكياس ثم راجع النتيجة.'},
 mercato:{title:'Il carico dei mercanti',instruction:'Decidi dove destinare il grano: osserva il carico, il ricavo e il costo del viaggio.',ar:'اختر وجهة الحبوب وقارن الكمية المباعة والإيرادات وتكلفة السفر.'},
 borgo:{title:'Organizza il lavoro',instruction:'Decidi quante persone possono passare dai campi alla bottega.',ar:'حدّد عدد الأشخاص الذين يمكنهم الانتقال من الحقول إلى الورشة.'}
};
const metric=(label,ar,value)=>({label,ar,value});
function plan(state,sceneId,choiceId,allocation){
 if(!stations[sceneId])return null;
 const a=E.assess(state,sceneId,choiceId,allocation);if(!a.allowed)return {allowed:false,reason:a.reason};
 const n=a.next,l=n.ledger;
 const grain=[
  metric('Semina','البذور',l.seed),metric('Tributi','الإتاوات',l.tribute),
  metric('Consumo','الاستهلاك',l.food),metric('Granaio','المخزون',n.stock),
  metric('Vendita','البيع',l.sold)
 ];
 let values;
 if(sceneId==='riserve')values=[metric('Sacchi disponibili','الأكياس المتاحة',l.harvest+l.opening),metric('Scorte finali','المخزون النهائي',n.stock),metric('Attrezzi: costo','تكلفة الأدوات',l.investment),metric('Monete finali','النقود النهائية',n.coins)];
 if(sceneId==='mercato')values=[metric('Sacchi venduti','الأكياس المباعة',l.sold),metric('Ricavi','الإيرادات',l.grainRevenue),metric('Viaggio','السفر',l.fee),metric('Ricavo meno viaggio','الإيرادات بعد السفر',l.grainRevenue-l.fee)];
 if(sceneId==='borgo')values=[metric('Nuovi artigiani','الحرفيون الجدد',n.artisans-state.artisans),metric('Abitanti nei campi¹','السكان في الحقول',n.people-n.artisans),metric('Scorte finali','المخزون النهائي',n.stock),metric('Monete finali','النقود النهائية',n.coins)];
 return {allowed:true,grain,values,shortage:l.shortage,allocation:E.allocatable(sceneId,choiceId)?{reserve:l.reserve,max:l.reserve+l.surplus}:null,workers:[metric('Campi¹','الحقول',n.people-n.artisans),metric('Bottega','الورشة',n.artisans)],next:n};
}
return {stations,plan};
});
