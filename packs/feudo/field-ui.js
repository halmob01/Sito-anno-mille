/* Field UI adapted from PR #24 campi-ui.js. Only the campaign session commits actions. */
(function(root){
'use strict';
const S=root.FeudoSurvival,A=root.Agricoltura,L=root.FeudoLocale,t=L.pick;
function mount(host,{game=S.create(),storage,key,seed=0,tutorial=false,onChange=()=>{},onFinish=()=>{},allowReset=true}={}){
const labels={
 convert:['Passa alla triennale','انتقل إلى الدورة الثلاثية','5 monete; raccolto −30% solo al passaggio.','٥ عملات؛ المحصول أقل بنسبة ٣٠٪ في سنة الانتقال فقط.'],
 tools:['Migliora gli attrezzi','حسّن الأدوات','5 monete; dal prossimo raccolto resa +1.','٥ عملات؛ تزيد غلة المحصول القادم بوحدة.'],
 buy:['Acquista grano','اشترِ الحبوب','6 monete per 8 sacchi.','٦ عملات مقابل ٨ أكياس.'],
 expand:['Dissoda nuova terra','استصلح أرضًا جديدة','8 monete; +3 ha, fertilità −5 punti.','٨ عملات؛ ٣ هكتارات إضافية وخصوبة أقل بخمس نقاط.']
};
const laborLabels={land:['Tutti nei campi','الجميع في الحقول'],balanced:['Lavoro diversificato','عمل متنوع'],craft:['Priorità alle botteghe','أولوية للورش'],trade:['Priorità agli scambi','أولوية للتجارة']};
const trade={hold:['Conserva tutte le eccedenze','احتفظ بكل الفائض'],sell:['Vendi: conserva 5 sacchi','بع واحتفظ بخمسة أكياس'],safe:['Vendi con prudenza: conserva 20 sacchi','بع بحذر واحتفظ بعشرين كيسًا']};
const crops={Frumento:'قمح',Legumi:'بقوليات',Maggese:'أرض بور'};
const seasons={land:['La terra','الأرض'],surplus:['Le eccedenze','الفائض'],borough:['Il borgo','البلدة'],town:['La città','المدينة']};
const events={normal:['Annata normale','عام عادي'],drought:['Siccità','جفاف'],rain:['Piogge eccessive','أمطار غزيرة'],fair:['Mercanti alla fiera','تجار في المعرض'],tribute:['Tributo straordinario','إتاوة إضافية']};
const crisis={protect:['Proteggi le scorte','احمِ المخزون','Sospendi le vendite, nessun acquisto.','أوقف البيع دون شراء حبوب.'],relief:['Compra provviste','اشترِ المؤن','6 monete per 8 sacchi, per il prossimo raccolto.','٦ عملات مقابل ٨ أكياس للحصاد القادم.'],'sell-tools':['Vendi un attrezzo','بع أداة','+4 monete, resa −1 dal prossimo raccolto.','٤ عملات إضافية وغلة أقل بوحدة في الحصاد القادم.']};

function validateDraft(s,d){
 if(!d||!Array.isArray(d.orders)||!d.policy||typeof d.policy!=='object')throw Error('Invalid draft');
 if(s.phase!=='ready'){if(d.orders.length||Object.keys(d.policy).length)throw Error('Unexpected draft');return {orders:[],policy:{}};}
 const draft={orders:[...d.orders],policy:{...d.policy}};game.preview(s,draft);return draft;
}
const session=root.CampaignSession.create({game,storage,key,seed,validateDraft});
function node(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function btn(text,fn,cls='pill'){const b=node('button',cls,text);b.type='button';b.addEventListener('click',fn);return b;}
function textPair(a){return t(a[0],a[1]);}
function run(action,focus){try{action();render(focus);onChange(session.read().state);}catch(_){const msg=host.querySelector('[data-error]');if(msg)msg.textContent=t('Azione non disponibile. Controlla ordini e risorse.','الأمر غير متاح. تحقق من الموارد والأوامر.');}}
function render(focus){
 const {state:s,draft:d,warning}=session.read(),m=s.model,v=game.view(s),selected=d.orders,policy=d.policy.trade??s.policy.trade,phase=s.phase,labor=d.policy.labor??s.policy.labor;
 host.replaceChildren();
 if(tutorial){const tip=node('section','campaign-status');tip.id='tutorial-guide';tip.append(node('strong','',t('Tutorial giocato','تدريب عملي')),node('p','',s.cycle===0?t('Osserva le scorte. Seleziona la rotazione triennale, confronta i due raccolti possibili e conferma. Questa è una prova separata.','راقب المخزون. اختر الدورة الثلاثية وقارن الحصادين المحتملين ثم أكد. هذا تدريب منفصل.'):t('Leggi il bilancio: il passaggio costa monete e riduce temporaneamente la resa. Ora inizia la partita vera con risorse intatte.','اقرأ الميزان: الانتقال يكلف عملات ويخفض الغلة مؤقتًا. ابدأ اللعبة الفعلية بمواردها الأصلية.')));if(s.cycle>0){tip.append(btn(t('Inizia la campagna','ابدأ الحملة'),onFinish,'btn'));host.append(tip);}else host.append(tip);}
 document.getElementById('page-title').textContent=t('Dal feudo alla città','من الإقطاعية إلى المدينة');
 document.getElementById('intro').textContent=t('Prototipo agricolo. Governi una dinastia: prepara il raccolto, proteggi gli abitanti e costruisci riserve. Le fasi urbane saranno sviluppate nelle prossime versioni.','نموذج زراعي تجريبي. تحكم سلالة: جهّز الحصاد واحمِ السكان وكوّن مخزونًا. ستُطوَّر المراحل الحضرية لاحقًا.');
 const stage=node('div','campaign-stage'),left=node('section'),right=node('section');stage.append(left,right);host.append(stage);
 const h=node('div','field-game-head'),heading=node('h3','',v.season?textPair(seasons[v.season]):t('Fine campagna','نهاية الحملة'));heading.tabIndex=-1;heading.id='campaign-heading';h.append(heading,node('strong','',t('Anno','السنة')+' '+v.date+' · '+t('Turno','الدور')+' '+s.turn));left.append(h);
 const stats=node('div','field-game-stats');
 for(const [id,it,ar,value] of [['stock','Grano','الحبوب',m.stock],['coins','Monete','العملات',m.coins],['people','Abitanti','السكان',m.people],['land','Terra (ha)','الأرض (هكتار)',m.hectares],['soil','Fertilità','الخصوبة',m.fertility+'%'],['yield','Resa per ha','الغلة للهكتار',m.rate]]){
  const box=node('div');box.dataset.stat=id;box.append(node('span','',t(it,ar)),node('b','',String(value)));stats.append(box);
 }
 left.append(stats);
 if(labor!==undefined){const people=node('div','campaign-status');people.id='workforce-current';people.append(node('strong','',t('Organizzazione del lavoro','تنظيم العمل')),node('p','',t('Agricoltori','مزارعون')+': '+m.farmers+' · '+t('Artigiani','حرفيون')+': '+m.artisans+' · '+t('Mercanti','تجار')+': '+m.merchants));left.append(people);}
 const map=node('div','campaign-map');map.id='campaign-map';
 // Map is passive; existing SVG renderer, never an input or a second model.
 map.innerHTML=root.FeudoMap.markup(m,'campaign-territory');
 if(L.get()==='ar'){const dict={CASTELLO:'القلعة',CHIESA:'الكنيسة',GRANAIO:'مخزن الحبوب',CAMPI:'الحقول',SCAMBI:'تبادل',MERCATO:'السوق',VILLAGGIO:'القرية','BORGO ARTIGIANO':'بلدة حرفية',FIERA:'المعرض'};for(const e of map.querySelectorAll('text'))if(dict[e.textContent])e.textContent=dict[e.textContent];map.querySelector('title').textContent='أرض الإقطاعية';map.querySelector('desc').textContent=m.fields+' حقول، '+m.people+' سكان، '+m.stock+' أكياس حبوب';}
 left.append(map);
 const fieldCount=selected.includes('convert')?3:m.fields,hectares=m.hectares+(selected.includes('expand')?3:0);
 const fieldTitle=node('p','field-game-rotation',(fieldCount===2?t('Rotazione biennale','الدورة الثنائية'):t('Rotazione triennale','الدورة الثلاثية'))+' · '+(Math.round(hectares*(fieldCount-1)/fieldCount*10)/10)+' / '+hectares+' ha'+(selected.includes('convert')||selected.includes('expand')?' · '+t('Piano non confermato','خطة غير مؤكدة'):''));
 left.append(fieldTitle);const fields=node('div','fields field-game-fields');fields.setAttribute('aria-label',t('Colture del prossimo raccolto','محاصيل الحصاد القادم'));
 for(const crop of A.rotation(fieldCount,m.year)){const tile=node('div','field',t(crop,crops[crop]));tile.dataset.crop=crop;tile.append(node('small','',Math.round(hectares/fieldCount*10)/10+' ha'));fields.append(tile);}left.append(fields);
 const last=s.active||s.history.at(-1);
 if(last?.cycles.length){
  const result=node('div','field-game-result');result.setAttribute('role','status');result.id='turn-result';const summary=S.summarizeTurn(last),l=last.cycles.at(-1).ledger;
  result.append(node('strong','',t('Bilancio del turno','ميزان الدور')+' · '+summary.cycles+' '+t('raccolti','حصاد')),node('p','',t('Raccolto','المحصول')+': '+summary.flows.harvest+' · '+t('Semina','البذر')+': '+summary.flows.seed+' · '+t('Tributi','الإتاوة')+': '+summary.flows.tribute+' · '+t('Cibo','الغذاء')+': '+summary.flows.food+' · '+t('Venduto','المبيع')+': '+summary.flows.sold),node('p','',t('Scorte','المخزون')+': '+summary.opening+' → '+summary.closing+' · '+t('Monete (variazione)','تغير العملات')+': '+summary.moneyChange),node('p','',t('Ultimo evento','آخر حدث')+': '+textPair(events[l.fieldEvent])));
  if(summary.flows.shortage)result.append(node('p','field-game-alert',t('Carenza alimentare totale: ','نقص الغذاء الإجمالي: ')+summary.flows.shortage));
  if(summary.population){const p=summary.population;result.append(node('p','',t('Popolazione','السكان')+': '+p.opening+' → '+p.closing+' · '+t('Nascite','مواليد')+' +'+p.births+' · '+t('Morti','وفيات')+' −'+p.deaths+' · '+t('Arrivi','وافدون')+' +'+p.arrivals+' · '+t('Partenze','مغادرون')+' −'+p.departures));}
  left.append(result);
 }
 if(warning){const w=node('p','field-game-alert',warning==='invalid-save'?t('Salvataggio non valido: non è stato ripristinato. La prossima conferma salverà una nuova partita.','لم يُستعد الحفظ غير الصالح. سيحفظ التأكيد القادم لعبة جديدة.'):t('Salvataggio non disponibile: la partita resta in questa pagina.','الحفظ غير متاح؛ تبقى اللعبة في هذه الصفحة.'));right.append(w);}
 if(tutorial&&s.cycle>0){right.append(node('p','',t('Prova completata. Il risultato non entra in classifica.','انتهى التدريب ولا يدخل في الترتيب.')));}else if(phase==='ready'){
  const card=node('div','field-game-news');card.append(node('strong','',t('Decisione del signore','قرار السيد')),node('p','',t('Scegli al massimo due ordini e una politica per le eccedenze. L’intervallo può interrompersi per una crisi.','اختر أمرين على الأكثر وسياسة للفائض. قد يتوقف الدور بسبب أزمة.')));right.append(card);
  const plan=node('div','campaign-plan');plan.append(node('p','field-game-count',t('Ordini scelti','الأوامر المختارة')+': '+selected.length+'/2'));
  const list=node('div','field-game-orders');list.setAttribute('role','group');list.setAttribute('aria-label',t('Ordini','الأوامر'));
  for(const id of S.orders){const row=labels[id],chosen=selected.includes(id),next=chosen?selected.filter(x=>x!==id):[...selected,id],b=btn('',()=>run(()=>session.setDraft({orders:next,policy:d.policy}),id),'pill field-game-order');b.dataset.order=id;b.setAttribute('aria-pressed',String(chosen));b.disabled=!chosen&&!S.canOrder(m,next);b.append(node('strong','',textPair(row)),node('small','',t(row[2],row[3])));list.append(b);}
  plan.append(list);
  const label=node('label','',t('Politica delle scorte (rimane attiva)','سياسة المخزون المستمرة'));label.htmlFor='trade-policy';const select=node('select');select.id='trade-policy';for(const [id,names] of Object.entries(trade)){const o=node('option','',textPair(names));o.value=id;select.append(o);}select.value=policy;select.addEventListener('change',()=>run(()=>session.setDraft({orders:selected,policy:{...d.policy,trade:select.value}}),'trade-policy'));plan.append(label,select);
  if(labor!==undefined&&!tutorial){const ll=node('label','',t('Politica del lavoro','سياسة العمل'));ll.htmlFor='labor-policy';const ls=node('select');ls.id='labor-policy';for(const [id,names] of Object.entries(laborLabels)){const o=node('option','',textPair(names));o.value=id;ls.append(o);}ls.value=labor;ls.addEventListener('change',()=>run(()=>session.setDraft({orders:selected,policy:{...d.policy,labor:ls.value}}),'labor-policy'));plan.append(ll,ls,node('small','',t('Solo le eccedenze permettono di mantenere chi non coltiva la terra. I posti non sostenibili ritornano ai campi.','يسمح الفائض بإعالة من لا يزرع الأرض. يعود العمال إلى الحقول إذا لم يكف الفائض.')));}
  const forecast=S.forecast(m,selected,policy,labor),p=game.preview(s,{orders:selected,policy:{...d.policy,trade:policy}}),f=node('div','campaign-forecast');f.id='campaign-forecast';f.append(node('strong','',t('Prossimo raccolto: due scenari','الحصاد القادم: سيناريوهان')),node('p','',t('Siccità / annata normale','جفاف / عام عادي')+': '+forecast.harvest.join(' / ')+' '+t('sacchi','أكياس')),node('p','',t('Cibo mancante','نقص الغذاء')+': '+forecast.shortage.join(' / ')+' · '+t('Costo ordini','تكلفة الأوامر')+': '+p.public.orderCost),node('small','',t('Esempi, non previsione certa. Nessun evento futuro viene svelato.','أمثلة وليست توقعًا مؤكدًا. لا تُكشف الأحداث المستقبلية.')));if(forecast.workers){const w=forecast.workers;f.append(node('p','',t('Piano di lavoro','خطة العمل')+': '+w.farmers+' / '+w.artisans+' / '+w.merchants+' ('+t('campi / botteghe / scambi','حقول / ورش / تجارة')+')'),node('p','',t('Beni prodotti (due scenari)','السلع المنتجة (سيناريوهان)')+': '+forecast.goods.join(' / ')+' · '+t('Ricavo netto botteghe','صافي دخل الورش')+': '+forecast.netCraft.join(' / ')));}plan.append(f);
  const advance=btn(t('Conferma e avanza','أكد وتقدّم')+' · '+v.date+'–'+p.endDate,()=>run(()=>session.commit(),'heading'),'btn field-game-harvest');advance.disabled=tutorial&&!selected.includes('convert');plan.append(advance);right.append(plan);
 }else if(phase==='interrupted'){
  const card=node('div','campaign-outcome');card.id='campaign-crisis';card.append(node('h3','',t('Carestia: il consiglio chiede aiuto','مجاعة: المجلس يطلب المساعدة')),node('p','',t('Sacchi mancanti','الأكياس الناقصة')+': '+v.interruption.data.shortage+' · '+t('Morti e partenze','الوفيات والمغادرون')+': '+v.interruption.data.peopleLost),node('p','',t('Le perdite restano. Decidi come preparare il prossimo raccolto.','تبقى الخسائر. قرر كيف تستعد للحصاد القادم.')));
  const list=node('div','field-game-orders');for(const id of v.interruption.choices){const row=crisis[id],b=btn('',()=>run(()=>session.resume(id),'heading'),'pill field-game-order');b.dataset.crisis=id;b.append(node('strong','',textPair(row)),node('small','',t(row[2],row[3])));list.append(b);}card.append(list);right.append(card);
 }else{
  const result=node('div','campaign-outcome');result.id='campaign-end';result.append(node('h3','',s.outcome==='collapse'?t('Il feudo è in rovina','انهارت الإقطاعية'):t('Fine della campagna sperimentale','نهاية الحملة التجريبية')),node('p','',t('Carenza alimentare accumulata','نقص الغذاء التراكمي')+': '+m.foodLoss));right.append(result);
 }
 const log=node('details','field-game-log campaign-chronicle');log.append(node('summary','',t('Cronaca della campagna','سجل الحملة')+' · '+s.turn));for(const turn of s.history.slice(-12).reverse()){const sum=S.summarizeTurn(turn);log.append(node('p','',textPair(seasons[turn.season])+' · '+(1000+turn.start)+'–'+(1000+turn.end)+' · '+t('Raccolto','المحصول')+' '+sum.flows.harvest+' · '+t('Scorte','المخزون')+' '+sum.closing+' · '+t('Carenza','النقص')+' '+sum.flows.shortage));}right.append(log);
 const err=node('p','field-game-alert');err.dataset.error='';err.setAttribute('role','alert');right.append(err);
 const reset=btn(t('Ricomincia con gli stessi imprevisti','أعد اللعب مع الأحداث نفسها'),()=>{if(confirm(t('Cancellare questa partita sperimentale?','هل تريد حذف هذه اللعبة التجريبية؟')))run(()=>session.reset(),'heading');},'pill campaign-reset');if(allowReset&&!tutorial)right.append(reset);
 right.append(node('small','muted',t('Modello con coefficienti ipotetici, non dati storici. Le risorse passano da una stagione alla successiva; questa preview usa punti sperimentali e un backend di campagna separato.','نموذج بأرقام افتراضية لا بيانات تاريخية. تنتقل الموارد بين المراحل وتستخدم هذه النسخة نقاطًا تجريبية ونظامًا منفصلًا للحملة.')));
 if(focus==='heading')heading.focus();else if((focus==='trade-policy'||focus==='labor-policy'))document.getElementById(focus)?.focus({preventScroll:true});else if(focus)host.querySelector('[data-order="'+focus+'"]')?.focus({preventScroll:true});
}
render();return {render,read:session.read};
}
root.FeudoFieldUI={mount};
})(globalThis);
