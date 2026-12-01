/* Fictional voices and model-derived consequences. Independent from DOM and game engine. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.FeudoChronicle=api;})(globalThis,function(){
'use strict';
const voices={
 rotazione:[['Contadina','Dobbiamo nutrire le famiglie prima di tutto.','فلاحة','علينا إطعام الأسر أولًا.'],['Coltivatore','Con una diversa rotazione possiamo coltivare più terra.','فلاح','بتغيير الدورة الزراعية يمكننا زراعة مساحة أكبر.']],
 riserve:[['Custode del granaio','Se vendiamo troppo, al prossimo cattivo raccolto che cosa mangeremo?','أمين المخزن','إذا بعنا كثيرًا، ماذا سنأكل عند ضعف المحصول القادم؟'],['Mercante','Gli attrezzi migliorano il lavoro dei prossimi raccolti.','تاجر','تحسّن الأدوات العمل في المواسم القادمة.']],
 mercato:[['Mercante','Alla fiera pagano di più, ma il viaggio costa.','تاجر','يدفعون أكثر في المعرض، لكن السفر له تكلفة.'],['Contadina','Non dimenticate il grano che servirà alle famiglie.','فلاحة','لا تنسوا الحبوب التي ستحتاج إليها الأسر.']],
 borgo:[['Artigiano','Vorrei dedicarmi alla bottega, ma devo vivere del mio lavoro.','حرفي','أريد التفرغ للورشة، لكن عليّ أن أعيش من عملي.'],['Coltivatrice','Se lasciate i campi, chi si occuperà del raccolto?','فلاحة','إذا تركتم الحقول، فمن سيعتني بالمحصول؟']],
 comune:[['Rappresentante del signore','Posso discutere il grano dovuto, ma il signore vuole entrate e accordi rispettati.','ممثل السيد','يمكنني مناقشة الإتاوة بالحبوب، لكن السيد يريد إيرادات واحترام الاتفاقات.'],['Artigiano del borgo','Insieme possiamo acquistare materiali e chiedere diritti. Ma il granaio delle famiglie non deve svuotarsi.','حرفي البلدة','يمكننا شراء المواد معًا وطلب الحقوق، لكن لا ينبغي أن يفرغ مخزن الأسر.']]
};
function situation(sceneId,s){const rows=voices[sceneId];if(!rows)return null;return {people:s.people,stock:s.stock,coins:s.coins,voices:rows};}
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
function ending(states,decisions){const last=states[states.length-1],initial=states[0];const losses=states.slice(1).filter(s=>s.ledger.shortage>0).length;const title=last.artisans?'Un borgo di mestieri':last.route==='fair'?'Un villaggio sulla via dei mercanti':last.stock>=10?'Una comunità con un granaio solido':'Un villaggio ancora agricolo';const lines=[last.people+' abitanti, rispetto ai '+initial.people+' iniziali.',losses?losses===1?'In un raccolto il cibo non è bastato per tutti.':'In '+losses+' raccolti il cibo non è bastato per tutti.':'In tutti i raccolti il consumo alimentare è stato coperto.',last.artisans?'Il lavoro si è differenziato: '+last.artisans+' abitanti sono artigiani.':'La maggior parte del lavoro resta legata alla terra.',last.route==='fair'?'Il villaggio mantiene contatti con la fiera.':'Gli scambi si concentrano sul territorio vicino.'];if(last.government)lines.push(({recognized:'L’associazione artigiana ha ottenuto diritti riconosciuti tramite un accordo.',association:'Gli artigiani si sono associati, senza nuovi diritti riconosciuti dal signore.',agreement:'Il villaggio mantiene un accordo con il signore e la sua autorità.',common:'Le famiglie hanno privilegiato il granaio comune e gli scambi locali.'})[last.government]);const events=states.slice(1).map(s=>s.ledger.eventId).filter(id=>['bridge','drought','iron'].includes(id));if(events.length)lines.push('Imprevisti affrontati: '+events.map(id=>({bridge:'crollo del ponte',drought:'siccità',iron:'scarsità di ferro'}[id])).join(', ')+'.');return {title,lines,losses};}
return {situation,turn,ending};
});
