/* A projection uses exactly the same economy rules as the committed decision. */
(function(root,factory){const api=factory(typeof module==='object'?require('./economia.js'):root.FeudoEconomy);if(typeof module==='object')module.exports=api;else root.FeudoPlanning=api;})(globalThis,function(E){
'use strict';
const stations={
 riserve:{title:'Il granaio',instruction:'Organizza il raccolto. Scegli un piano di distribuzione e verifica dove finiscono i sacchi.',ar:'نظّم المحصول واختر خطة لتوزيع الأكياس ثم راجع النتيجة.'},
 mercato:{title:'Il carico dei mercanti',instruction:'Decidi dove destinare il grano: osserva il carico, il ricavo e il costo del viaggio.',ar:'اختر وجهة الحبوب وقارن الكمية المباعة والإيرادات وتكلفة السفر.'},
 borgo:{title:'Organizza il lavoro',instruction:'Decidi quante persone possono passare dai campi alla bottega.',ar:'حدّد عدد الأشخاص الذين يمكنهم الانتقال من الحقول إلى الورشة.'},
 comune:{title:'Il consiglio del borgo',instruction:'Scegli un accordo. Confronta cibo, entrate e diritti della comunità.',ar:'اختر اتفاقًا وقارن الغذاء والدخل وحقوق الجماعة.'}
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
 let forecast=null;
 if(sceneId==='borgo'){
 const future=E.assess(n,'comune','patto').next.ledger,baseline=E.assess(E.assess(state,'borgo','campagna').next,'comune','patto').next.ledger;
 forecast={harvest:future.harvest,fieldLoss:baseline.harvest-future.harvest,goods:future.goods,materialCost:future.materialCost,goodsRevenue:future.goodsRevenue,shortage:future.shortage};
 values=[metric('Prossimo raccolto (sacchi)','المحصول القادم',future.harvest),metric('Utensili vendibili','الأدوات القابلة للبيع',future.goods),metric('Costo ampliamento','تكلفة التوسعة',l.setup??0),metric('Monete finali','النقود النهائية',n.coins)];
 }
 if(sceneId==='comune')values=[metric('Tributo versato (sacchi)','الإتاوة المدفوعة',l.tribute),metric('Costo dell’accordo','تكلفة الاتفاق',l.settlement??0),metric('Scorte finali','المخزون النهائي',n.stock),metric('Monete finali','النقود النهائية',n.coins)];
 return {allowed:true,grain,values,forecast,government:sceneId==='comune'?n.government:null,staffing:sceneId==='borgo'&&choiceId==='borgo'?{workers:n.artisans-state.artisans,min:2,max:6}:null,shortage:l.shortage,allocation:E.allocatable(sceneId,choiceId)?{reserve:l.reserve,max:l.reserve+l.surplus}:null,workers:[metric('Campi¹','الحقول',n.people-n.artisans),metric('Bottega','الورشة',n.artisans)],next:n};
}
return {stations,plan};
});
