/* Presentation only: economic transitions belong to campi-game.js / economia.js. */
(function(root){
'use strict';
const G=root.FeudoFieldGame,A=root.Agricoltura,L=root.FeudoLocale,t=L.pick;
const crops={Frumento:'قمح',Legumi:'بقوليات',Maggese:'أرض بور'};
const news={
 normal:['Annata normale','عام عادي','Il raccolto non ha penalità.','لا توجد خسارة في المحصول.'],
 drought:['Siccità','جفاف','Resa −40%. Proteggi le scorte.','الإنتاج أقل بنسبة ٤٠٪. احمِ مخزونك.'],
 rain:['Piogge eccessive','أمطار غزيرة','Resa −25%.','الإنتاج أقل بنسبة ٢٥٪.'],
 fair:['Mercanti alla fiera','تجار في المعرض','Ogni sacco venduto vale 2 monete.','كل كيس مباع يساوي عملتين.'],
 tribute:['Nuovo tributo','إتاوة جديدة','Il signore chiede 12 sacchi; resa −10%.','يطلب السيد ١٢ كيسًا؛ الإنتاج أقل بنسبة ١٠٪.']
};
const labels={
 convert:['Passa alla triennale','انتقل إلى الدورة الثلاثية','5 monete; raccolto −30% solo al passaggio.','٥ عملات؛ المحصول أقل بنسبة ٣٠٪ في سنة الانتقال فقط.'],
 tools:['Migliora gli attrezzi','حسّن الأدوات','5 monete; dal prossimo raccolto resa +1.','٥ عملات؛ تزيد غلة المحصول القادم بوحدة.'],
 buy:['Acquista grano','اشترِ الحبوب','6 monete per 8 sacchi.','٦ عملات مقابل ٨ أكياس.'],
 sell:['Vendi le eccedenze','بع الفائض','Tieni fino a 5 sacchi; vendi il resto.','احتفظ بما يصل إلى ٥ أكياس وبع الباقي.'],
 safe:['Vendi con prudenza','بع بحذر','Tieni fino a 20 sacchi; vendi il resto.','احتفظ بما يصل إلى ٢٠ كيسًا وبع الباقي.']
};
function node(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function btn(text,fn,cls='pill'){const b=node('button',cls,text);b.type='button';b.addEventListener('click',fn);return b;}
function mount(host,draft,changed){
 let game=draft?.game||G.initial(draft?.seed??0),selected=draft?.selected||[];
 function render(focus){
  host.replaceChildren();
  const m=game.model,done=m.year===G.YEARS;
  const header=node('div','field-game-head');header.append(node('h3','',t('Sei raccolti','ستة مواسم حصاد')),node('strong','',done?t('Concluso','انتهت')+' · '+G.YEARS+'/'+G.YEARS:t('Anno','السنة')+' '+(m.year+1)+' / '+G.YEARS));host.append(header);
  const p=node('p','field-game-goal',t('Nutri tutti per sei anni. Alla fine: almeno 15 sacchi e 5 monete. Hai due ordini a raccolto.','أطعم الجميع لست سنوات. في النهاية: ١٥ كيسًا و٥ عملات على الأقل. لك أمران في كل حصاد.'));host.append(p);
  const stats=node('div','field-game-stats');
  for(const [name,value] of [[t('Grano','الحبوب'),m.stock],[t('Monete','العملات'),m.coins],[t('Abitanti','السكان'),m.people],[t('Resa per ha','الغلة للهكتار'),m.rate]]){const box=node('div');box.append(node('span','',name),node('b','',String(value)));stats.append(box);}
  host.append(stats);
  const fields=node('div','fields field-game-fields');fields.setAttribute('aria-label',t('Colture del raccolto','محاصيل الموسم'));
  const fieldCount=selected.includes('convert')?3:m.fields;
  fields.dataset.system=String(fieldCount);
  const farmTitle=node('p','field-game-rotation',(fieldCount===2?t('Rotazione biennale','الدورة الثنائية'):t('Rotazione triennale','الدورة الثلاثية'))+' · '+(12*(fieldCount-1)/fieldCount)+' '+t('ha coltivati su 12','هكتارات مزروعة من أصل ١٢')+(selected.includes('convert')?' · '+t('Piano da confermare','خطة تنتظر التأكيد'):''));host.append(farmTitle);
  for(const crop of A.rotation(fieldCount,done?G.YEARS-1:m.year)){const tile=node('div','field',t(crop,crops[crop]));tile.dataset.crop=crop;tile.append(node('small','',12/fieldCount+' ha'));fields.append(tile);}
  host.append(fields);
  if(game.history.length){const record=game.history.at(-1),l=record.ledger,result=node('div','field-game-result');result.setAttribute('role','status');
   result.append(node('strong','',t('Ultimo raccolto','الحصاد الأخير')+' · '+record.year),node('p','',t('Raccolti','المحصول')+': '+l.harvest+' · '+t('Semina','البذر')+': '+l.seed+' · '+t('Tributi','الإتاوة')+': '+l.tribute+' · '+t('Alimenti','الغذاء')+': '+l.food+' · '+t('Venduti','المبيع')+': '+l.sold));
   if(record.purchased)result.append(node('p','',t('Grano acquistato','الحبوب المشتراة')+': '+record.purchased));
   if(l.investment)result.append(node('p','',t('Attrezzi migliorati: maggiore resa dal prossimo anno.','تم تحسين الأدوات: غلة أعلى في العام القادم.')));
   result.append(node('p',l.shortage?'field-game-alert':'',l.shortage?t('Carestia: mancano ','مجاعة: نقص ')+l.shortage+t(' sacchi.',' أكياس.'):t('Tutti nutriti.','حصل الجميع على الغذاء.')));host.append(result);}
  if(done){const result=node('div','field-game-finish');const goals=G.goals(game);result.append(node('h4','',Object.values(goals).every(Boolean)?t('Missione compiuta','اكتملت المهمة'):t('Fine della missione','نهاية المهمة')));
   for(const [name,ok] of [[t('Nessuna carenza alimentare','لا نقص في الغذاء'),goals.food],[t('Almeno 15 sacchi','١٥ كيسًا على الأقل'),goals.stock],[t('Almeno 5 monete','٥ عملات على الأقل'),goals.coins]])result.append(node('p','', (ok?'✓ ':'— ')+name));
   result.append(node('p','',t('Sacchi mancanti in totale','مجموع الأكياس الناقصة')+': '+game.shortage));
   result.append(node('p','',t('Puoi proseguire con queste risorse oppure riprovare con gli stessi imprevisti.','يمكنك المتابعة بهذه الموارد أو إعادة المحاولة مع الأحداث نفسها.')));host.append(result);
  }else{
   const [it,ar,body,bodyAr]=news[G.event(game)],card=node('div','field-game-news');card.append(node('strong','',t(it,ar)),node('p','',t(body,bodyAr)));host.append(card);
   const count=node('p','field-game-count',t('Ordini scelti','الأوامر المختارة')+': '+selected.length+'/2');host.append(count);
   const list=node('div','field-game-orders');list.setAttribute('role','group');list.setAttribute('aria-label',t('Ordini','الأوامر'));
   for(const id of G.ids){const [it,ar,detail,detailAr]=labels[id],chosen=selected.includes(id),b=btn('',()=>{selected=chosen?selected.filter(x=>x!==id):[...selected,id];if(!commit())render(id);},'pill field-game-order');b.dataset.order=id;b.setAttribute('aria-pressed',String(chosen));b.disabled=!chosen&&!G.available(game,id,selected);b.append(node('strong','',t(it,ar)),node('small','',t(detail,detailAr)));list.append(b);}
   host.append(list);
   const harvest=btn(t('Raccogli →','احصد ←'),()=>{game=G.step(game,selected);selected=[];if(!commit())render('heading');},'btn field-game-harvest');host.append(harvest);
   host.append(node('small','',t('Se non vendi, conservi tutte le eccedenze. Acquisto e vendita sono alternativi. Gli ordini non sono obbligatori.','إن لم تبع، تحتفظ بكل الفائض. لا يمكن الجمع بين الشراء والبيع. الأوامر اختيارية.')));
  }
  if(game.history.length){const log=node('details','field-game-log'),sum=node('summary','',t('Cronaca dei raccolti','سجل الحصاد'));log.append(sum);for(const r of game.history){log.append(node('p','',t('Anno','السنة')+' '+r.year+' · '+t('Raccolto','المحصول')+' '+r.ledger.harvest+' · '+t('Scorte','المخزون')+' '+r.stock+' · '+t('Monete','العملات')+' '+r.coins+' · '+t('Mancano','النقص')+' '+r.ledger.shortage+' · '+(r.orders.map(id=>t(labels[id][0],labels[id][1])).join(', ')||t('Nessun ordine','لا أوامر'))));}host.append(log);}
  const reset=btn(t('Ricomincia con gli stessi imprevisti','أعد اللعب مع الأحداث نفسها'),()=>{game=G.initial(game.seed);selected=[];if(!commit())render('heading');});host.append(reset);
  host.append(node('small','muted',t('Simulazione con coefficienti ipotetici, non dati storici. Le risorse finali saranno trasferite alla partita principale.','محاكاة بأرقام افتراضية لا بيانات تاريخية. ستنتقل الموارد النهائية إلى اللعبة الرئيسية.')));
  if(focus==='heading'){header.tabIndex=-1;header.focus();}else if(focus){host.querySelector('[data-order="'+focus+'"]')?.focus({preventScroll:true});}
 }
 function commit(){return changed({game,selected});}
 render();
}
root.FeudoFieldUI={mount};
})(globalThis);
