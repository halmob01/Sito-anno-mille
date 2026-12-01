/* Fictional voices and model-derived consequences. Independent from DOM and game engine. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.FeudoChronicle=api;})(globalThis,function(){
'use strict';
// Families recur across generations, not the same people living for centuries.
const families={
 field:['Casa di Alda · famiglie contadine','بيت ألدا · الأسر الفلاحية','A','field'],
 trade:['Casa di Martino · mercanti','بيت مارتينو · التجار','M','trade'],
 craft:['Casa di Pietro · artigiani','بيت بيترو · الحرفيون','P','craft'],
 lord:['La corte · amministratori del signore','الضيعة · وكلاء السيد','C','lord']
};
const voice=(id,it,ar)=>[families[id][0],it,families[id][1],ar];
function situation(sceneId,s){
 const hungry=s.ledger?.shortage>0,tools=s.rate>10;
 const rows={
 rotazione:[voice('field','Prima di tutto dobbiamo nutrire le famiglie.','علينا إطعام الأسر أولًا.'),voice('lord','Il signore attende il tributo. Riuscirete a coltivare più terra?','ينتظر السيد الإتاوة. هل تستطيعون زراعة مساحة أكبر؟')],
 riserve:[hungry?voice('field','Il raccolto scorso non è bastato. Non possiamo permetterci un altro inverno così.','لم يكفِ المحصول السابق. لا نتحمل شتاءً آخر كهذا.'):voice('field','Abbiamo '+s.stock+' sacchi. Quanto ne resterà per il prossimo raccolto?','لدينا '+s.stock+' كيسًا. كم سيبقى للمحصول القادم؟'),voice('trade','Posso procurare attrezzi: costano cinque monete, ma aumentano la resa.','يمكنني توفير أدوات بخمس عملات، وهي تزيد الإنتاجية.')],
 mercato:[tools?voice('trade','Avete investito negli attrezzi. Ora troviamo compratori per il grano.','استثمرتم في الأدوات. لنبحث الآن عن مشترين للحبوب.'):voice('trade','Avete mantenuto gli attrezzi di prima. Considerate bene il costo del viaggio.','احتفظتم بالأدوات القديمة. احسبوا تكلفة السفر جيدًا.'),voice('field','Restano '+s.stock+' sacchi. Prima di vendere, pensate alle famiglie.','تبقى '+s.stock+' كيسًا. فكّروا في الأسر قبل البيع.')],
 borgo:[s.route==='fair'?voice('craft','I mercanti della fiera cercano utensili. Potremmo aprire una bottega.','يطلب تجار المعرض أدوات. يمكننا فتح ورشة.'):voice('craft','Il mercato vicino cerca utensili. Una piccola bottega potrebbe bastare.','يحتاج السوق القريب إلى أدوات. قد تكفي ورشة صغيرة.'),voice('field',hungry?'Il raccolto non è bastato. Chi lavorerà nei campi se allarghiamo la bottega?':'Se qualcuno lascia i campi, il prossimo raccolto diminuirà.',hungry?'لم يكفِ المحصول. من سيعمل في الحقول إذا وسّعنا الورشة؟':'إذا ترك بعض السكان الحقول سينخفض المحصول القادم.')],
 comune:[voice('lord','Posso discutere il grano dovuto, ma il signore vuole entrate e accordi rispettati.','يمكنني مناقشة الإتاوة بالحبوب، لكن السيد يريد إيرادات واحترام الاتفاقات.'),s.artisans?voice('craft','Ora siamo '+s.artisans+' artigiani. Possiamo organizzarci e chiedere diritti.','نحن الآن '+s.artisans+' حرفيين. يمكننا التنظيم وطلب الحقوق.'):voice('field','Non abbiamo una bottega a tempo pieno. Proteggiamo il cibo delle famiglie.','ليست لدينا ورشة بدوام كامل. لنحمِ غذاء الأسر.')]
 }[sceneId];
 if(!rows)return null;
 return {people:s.people,stock:s.stock,coins:s.coins,voices:rows};
}
function character(role){const key=Object.keys(families).find(k=>families[k][0]===role);const f=families[key];return f?{id:key,initial:f[2],kind:f[3]}:null;}
function reaction(before,after,sceneId){
 const l=after.ledger;if(!l)return null;
 if(l.shortage)return voice('field','Mancano '+l.shortage+' sacchi. '+(sceneId==='comune'?'Chi verrà dopo di noi dovrà proteggere il raccolto.':'Al prossimo turno dovremo proteggere il raccolto.'),'ينقصنا '+l.shortage+' كيسًا. '+(sceneId==='comune'?'على الأجيال القادمة حماية المحصول.':'علينا حماية المحصول القادم.'));
 if(sceneId==='rotazione')return voice('field','Abbiamo coperto il fabbisogno. Nel granaio restano '+after.stock+' sacchi.','غطينا الحاجة الغذائية. بقي في المخزن '+after.stock+' كيسًا.');
 if(sceneId==='riserve')return after.rate>before.rate?voice('trade','Gli attrezzi sono arrivati. Vedremo il vantaggio al prossimo raccolto.','وصلت الأدوات. سنرى فائدتها في المحصول القادم.'):voice('field','Abbiamo scelto di conservare il grano: '+after.stock+' sacchi.','اخترنا تخزين الحبوب: '+after.stock+' كيسًا.');
 if(sceneId==='mercato')return voice('trade',l.sold?'Abbiamo venduto '+l.sold+' sacchi. Il viaggio ci è costato '+l.fee+' monete.':'Questa volta non abbiamo venduto. Il grano resta alla comunità.',l.sold?'بعنا '+l.sold+' كيسًا. كلفنا السفر '+l.fee+' عملة.':'لم نبع هذه المرة. تبقى الحبوب للجماعة.');
 if(sceneId==='borgo')return voice('craft',after.artisans?'Ora '+after.artisans+' abitanti lavorano a tempo pieno nella bottega.':'Continuiamo a produrre utensili senza lasciare del tutto i campi.',after.artisans?'الآن يعمل '+after.artisans+' من السكان بدوام كامل في الورشة.':'نواصل صنع الأدوات دون ترك الحقول كليًا.');
 if(sceneId==='comune')return after.government==='recognized'?voice('craft','Abbiamo ottenuto diritti riconosciuti. Il signore conserva la sua autorità.','حصلنا على حقوق معترف بها. يحتفظ السيد بسلطته.'):voice('lord','Il tributo versato è di '+l.tribute+' sacchi. La comunità conserva '+after.stock+' sacchi.','الإتاوة المدفوعة '+l.tribute+' أكياس. تحتفظ الجماعة بـ '+after.stock+' كيسًا.');
 return null;
}
function achievements(states){
 const last=states[states.length-1],turns=states.slice(1).filter(s=>s.ledger),bad=turns.filter(s=>s.ledger.shortage>0),crisis=turns.filter(s=>s.ledger.weather<1);
 return [
 {id:'food',title:'Famiglie protette',earned:turns.length===5&&bad.length===0,evidence:turns.length-bad.length+' raccolti su '+turns.length+' con cibo sufficiente',ar:'حماية الأسر'},
 {id:'reserve',title:'Granaio per il futuro',earned:last.stock>=15,evidence:last.stock+' sacchi conservati (obiettivo 15)',ar:'مخزون للمستقبل'},
 {id:'tools',title:'Campi rinnovati',earned:last.rate>states[0].rate,evidence:'Resa di base '+states[0].rate+' → '+last.rate+' sacchi/ha',ar:'تجديد الحقول'},
 {id:'trade',title:'Vie dei mercanti',earned:turns.some(s=>s.route==='fair'&&s.ledger.sold>0),evidence:turns.some(s=>s.route==='fair'&&s.ledger.sold>0)?'Una vendita alla fiera effettuata':'Nessuna vendita alla fiera',ar:'طرق التجار'},
 {id:'craft',title:'Bottega produttiva',earned:(last.ledger?.goods??0)>0,evidence:(last.ledger?.goods??0)+' utensili venduti nell’ultimo turno',ar:'ورشة منتجة'},
 {id:'rights',title:'Diritti negoziati',earned:last.government==='recognized',evidence:last.government==='recognized'?'Riconoscimento ottenuto':'Nessun riconoscimento negoziato',ar:'حقوق متفاوض عليها'},
 {id:'resilience',title:'Resistere al maltempo',earned:crisis.length>0&&crisis.every(s=>s.ledger.shortage===0),evidence:crisis.filter(s=>!s.ledger.shortage).length+' raccolti colpiti superati su '+crisis.length,ar:'مواجهة الطقس السيئ'}
 ];
}
function turn(before,after,sceneId){
 const l=after.ledger;if(!l)return null;
 const moments=[];
 if(after.government==='recognized')moments.push({kind:'positive',title:'Diritti riconosciuti',detail:'L’associazione ottiene diritti negoziati per '+l.settlement+' monete; l’autorità signorile non scompare.'});
 else if(after.government==='agreement'&&l.settlement)moments.push({kind:'neutral',title:'Il tributo cambia forma',detail:'L’accordo riduce il tributo in grano a '+l.tributeDue+' sacchi in cambio di '+l.settlement+' monete.'});
 else if(after.government==='common')moments.push({kind:'neutral',title:'Un patto per il granaio',detail:'Obiettivo: '+l.commonReserve+' sacchi; scorte effettive: '+after.stock+'.'});
 if(l.eventId==='bridge')moments.push({kind:'warning',title:'Un ponte da ricostruire',detail:'La deviazione resta: se mantieni la rotta lontana, il pedaggio finale aumenta di 2 monete.'});
 if(l.eventId==='drought')moments.push({kind:'warning',title:'La siccità non è finita',detail:'Il prossimo raccolto sarà ancora ridotto del 10% nel modello.'});
 if(l.carryDrought)moments.push({kind:'neutral',title:'Gli effetti del raccolto precedente',detail:'La siccità ha ridotto anche questo raccolto.'});
 if(l.eventId==='iron')moments.push({kind:'warning',title:'Materiali più cari',detail:'Nel prossimo turno ogni utensile costerà una moneta in più di materiali.'});
 if(l.extraMaterial&&l.goods)moments.push({kind:'neutral',title:'Il prezzo del ferro',detail:l.goods+' monete di costo aggiuntivo per i materiali.'});
 if(l.transitionLoss)moments.push({kind:'warning',title:'Riorganizzare i campi ha un costo',detail:'Nel modello il primo raccolto perde '+l.transitionLoss+' sacchi rispetto al potenziale; i turni successivi non hanno questa penalità.'});
 if(l.conversion)moments.push({kind:'positive',title:'La comunità cambia rotazione',detail:'Sono state spese '+l.conversion+' monete aggiuntive per preparare il nuovo sistema: dal prossimo raccolto si adotta la rotazione triennale.'});
 if(l.shortage)moments.push({kind:'warning',title:'Il granaio non basta',detail:'Mancano '+l.shortage+' sacchi per nutrire tutti gli abitanti.'});
 else if(before.stock&&l.weather<1)moments.push({kind:'positive',title:'La comunità supera il maltempo',detail:'Il raccolto è ridotto, ma raccolto e scorte coprono il consumo.'});
 if(after.rate>before.rate)moments.push({kind:'positive',title:'Nuovi attrezzi',detail:'Dal prossimo turno la resa ipotetica passa da '+before.rate+' a '+after.rate+' sacchi per ettaro coltivato.'});
 if(after.route==='fair'&&before.route!=='fair')moments.push({kind:'positive',title:'Una rete oltre il villaggio',detail:'I contatti della fiera possono aprire nuove opportunità per la bottega.'});
 if(l.setup)moments.push({kind:'neutral',title:'La bottega si amplia',detail:l.setup+' monete spese per preparare i nuovi posti di lavoro.'});
 if(after.artisans>before.artisans)moments.push({kind:'positive',title:'Nasce un nuovo mestiere',detail:(after.artisans-before.artisans)+' abitanti lasciano il lavoro agricolo a tempo pieno.'});
 if(l.goods)moments.push({kind:'positive',title:'La bottega lavora',detail:l.goods+' utensili venduti; ricavo netto dopo i materiali: '+(l.goodsRevenue-l.materialCost)+' monete, prima di eventuali pedaggi.'});
 if(l.fee)moments.push({kind:'neutral',title:'Un costo da sostenere',detail:l.fee+' monete pagate per viaggio o pedaggio.'});
 if(!moments.length)moments.push({kind:'neutral',title:'Un raccolto alle spalle',detail:'Restano '+after.stock+' sacchi nelle scorte e '+after.coins+' monete.'});
 return moments;
}
function ending(states,decisions){const last=states[states.length-1],initial=states[0];const losses=states.slice(1).filter(s=>s.ledger.shortage>0).length;const title=last.artisans?'Un borgo di mestieri':last.route==='fair'?'Un villaggio sulla via dei mercanti':last.stock>=10?'Una comunità con un granaio solido':'Un villaggio ancora agricolo';const lines=[last.people+' abitanti, rispetto ai '+initial.people+' iniziali.',losses?losses===1?'In un raccolto il cibo non è bastato per tutti.':'In '+losses+' raccolti il cibo non è bastato per tutti.':'In tutti i raccolti il consumo alimentare è stato coperto.',last.artisans?'Il lavoro si è differenziato: '+last.artisans+' abitanti sono artigiani.':'La maggior parte del lavoro resta legata alla terra.',last.route==='fair'?'Il villaggio mantiene contatti con la fiera.':'Gli scambi si concentrano sul territorio vicino.'];if(last.government)lines.push(({recognized:'L’associazione artigiana ha ottenuto diritti riconosciuti tramite un accordo.',association:'Gli artigiani si sono associati, senza nuovi diritti riconosciuti dal signore.',agreement:'Il villaggio mantiene un accordo con il signore e la sua autorità.',common:'Le famiglie hanno privilegiato il granaio comune e gli scambi locali.'})[last.government]);const events=states.slice(1).map(s=>s.ledger.eventId).filter(id=>['bridge','drought','iron'].includes(id));if(events.length)lines.push('Imprevisti affrontati: '+events.map(id=>({bridge:'crollo del ponte',drought:'siccità',iron:'scarsità di ferro'}[id])).join(', ')+'.');return {title,lines,losses,achievements:achievements(states)};}
return {situation,turn,ending,character,reaction,achievements};
});
