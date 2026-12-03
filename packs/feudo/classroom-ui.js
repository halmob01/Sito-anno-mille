/* Student shell. QR/alias gate, prologue, isolated playable tutorial, real campaign and class board. */
(function(root){
'use strict';
const L=root.FeudoLocale,t=L.pick,S=root.FeudoSurvival,host=document.getElementById('campaign-host'),gate=document.getElementById('entry'),board=document.getElementById('campaign-board'),intro=document.getElementById('intro');
const api=root.CampaignClassroom.transport(root.FeudoClassroom,'feudo-campaign',8);
let storage;try{storage=localStorage;}catch(_){storage=null;}
const client=root.CampaignClassroom.student({api,storage,key:'feudo-campaign-identity-v8',uuid:()=>crypto.randomUUID()});
const get=k=>{try{return storage?.getItem(k);}catch(_){return null;}};
const set=(k,v)=>{try{storage?.setItem(k,v);}catch(_){}};
const make=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
const button=(text,fn,cls='pill')=>{const b=make('button',text);b.type='button';b.className=cls;b.onclick=fn;return b;};
const code=root.CampaignClassroom.normalize(new URLSearchParams(location.hash.slice(1)).get('classe')||'');
const publicPilot=document.documentElement.dataset.publicPilot==='true';
const candidate=publicPilot||(new URLSearchParams(location.search).get('engine')==='8'&&!code);
const game=()=>S.create(S.config(candidate?8:7));
let mode=null,identity=null,renderer=null,stage='entry',pending=null,busy=false;
const gameKey=()=>mode==='class'?'feudo-campaign-save-v8:'+identity.session+':'+identity.player:(candidate?'feudo-ii-campaign-preview-v8':'feudo-ii-campaign-preview-v7');
const tutorialKey=()=>gameKey()+':tutorial';
const status=()=>gate.querySelector('[role=status]');
function entry(message=''){
 stage='entry';gate.hidden=false;host.hidden=true;board.hidden=true;intro.hidden=true;gate.replaceChildren();
 const h=make('h2',candidate?t('Il tuo feudo','إقطاعيتك'):t('Entra nella campagna','ادخل الحملة'));gate.append(h);
 if(candidate){gate.append(make('p',t('È l’anno 1000. Hai un piccolo villaggio, 40 abitanti e pochi soldi. Devi sfamare gli abitanti e far crescere il villaggio fino a farlo diventare una città.','إنها سنة ١٠٠٠. لديك قرية صغيرة و٤٠ ساكنًا وقليل من المال. أطعم السكان وطوّر القرية حتى تصبح مدينة.')),button(publicPilot?t('Inizia a giocare','ابدأ اللعب'):t('Esercitazione senza classifica','تدريب دون ترتيب'),()=>start('practice',null),'btn'),make('small',t('Partita di prova, salvata su questo dispositivo.','لعبة تجريبية محفوظة على هذا الجهاز.')));return;}
 const p=make('p',t('Se giochi con la classe, usa il QR del docente e inserisci il tuo nome breve.','إذا كنت تلعب مع الصف، استخدم رمز المعلم وأدخل اسمك المختصر.'));gate.append(p);
 const form=make('form');form.id='campaign-join';
 const old=client.read();
 const label=make('label',t('Codice della classe','رمز الصف'));label.htmlFor='join-code';
 const field=make('input');field.id='join-code';field.name='code';field.required=true;field.autocomplete='off';field.value=code||old?.code||'';field.maxLength=24;
 const nameLabel=make('label',t('Nome o alias','الاسم أو الاسم المستعار'));nameLabel.htmlFor='join-alias';
 const name=make('input');name.id='join-alias';name.name='alias';name.required=true;name.maxLength=24;name.value=old?.code===field.value?old.alias:'';name.autocomplete='off';
 const submit=make('button',t('Entra nella partita','ادخل اللعبة'));submit.className='btn';submit.type='submit';form.append(label,field,nameLabel,name,submit);gate.append(form);
 const msg=make('p',message);msg.setAttribute('role','status');gate.append(msg);
 if(old)gate.append(button(t('Dissocia questa identità locale','افصل هذه الهوية المحلية'),()=>{if(confirm(t('Cambiare classe? I salvataggi precedenti restano sul dispositivo, ma questa identità non sarà recuperabile senza il suo codice personale.','تغيير الصف؟ تبقى ملفات الحفظ ولكن لن يمكن استعادة الهوية دون رمزها.'))){client.leave();entry();}}));
 if(!code){gate.append(button(t('Esercitazione senza classifica','تدريب دون ترتيب'),()=>start('practice',null)));const link=make('a',t('Prova il ritmo sperimentale V8 (senza classifica)','جرّب الإيقاع التجريبي ٨ دون ترتيب'));link.href='?engine=8';gate.append(link);}
 form.onsubmit=async e=>{e.preventDefault();submit.disabled=true;msg.textContent=t('Connessione alla classe…','الاتصال بالصف…');try{identity=await client.join(field.value,name.value);start('class',identity);}catch(_){msg.textContent=t('Ingresso non riuscito. Controlla codice e nome, oppure riprova: nessuna partita viene avviata senza classifica.','تعذر الدخول. تحقق من الرمز والاسم أو أعد المحاولة.');}finally{submit.disabled=false;}};
}
function start(kind,p){
 mode=kind;identity=p;if(!candidate)set('feudo-campaign-mode-v8',kind);
 if(get(gameKey()+':tutorial-done')==='yes'||get(gameKey()))campaign();else prologue();
}
function prologue(){
 stage='prologue';gate.hidden=false;host.hidden=true;board.hidden=true;intro.hidden=true;gate.replaceChildren();
 gate.append(make('h2',t('Anno Mille: una terra da governare','عام ١٠٠٠: أرض تحكمها')));
 const map=make('div');map.className='campaign-map';map.innerHTML=root.FeudoMap.markup(game().initial(identity?.seed??0).model,'prologue');gate.append(map);
 gate.append(make('p',t('Sei il signore del feudo. Ogni turno scegli cosa fare: coltivare, conservare il grano, vendere o costruire. Il grano serve a sfamare le persone, le monete a investire.','أنت سيد الإقطاعية. في كل دور اختر الزراعة أو تخزين الحبوب أو البيع أو البناء. الحبوب لإطعام الناس والعملات للاستثمار.')),
 make('p',t('Scegli una carta, conferma e guarda che cosa cambia. Cerca di far crescere il villaggio senza lasciarlo senza cibo.','اختر بطاقة وأكّد وانظر ما الذي يتغيّر. حاول تنمية القرية دون أن ينفد طعامها.')),
 button(t('Prova il primo raccolto','جرّب الحصاد الأول'),tutorial,'btn'),
 button(t('Salta il tutorial','تجاوز التدريب'),completeTutorial));
}
function tutorial(){
 stage='tutorial';gate.hidden=true;host.hidden=false;board.hidden=true;intro.hidden=false;
 renderer=root.FeudoFieldUI.mount(host,{game:game(),storage,key:tutorialKey(),seed:0,tutorial:true,allowReset:false,onFinish:completeTutorial});
}
function completeTutorial(){set(gameKey()+':tutorial-done','yes');campaign();}
function progress(s){
 const m=s.model;
 // Provisional formative score, compared only at equal historical checkpoints.
 return {revision:s.actions.length,cycle:s.cycle,score:root.FeudoScore.profile(s).score,status:s.phase==='ended'?'ended':s.phase==='interrupted'?'interrupted':'playing'};
}
async function refresh(){
 if(mode!=='class')return;
 try{const rows=await client.board();if(mode!=='class')return;renderBoard(rows);}catch(_){board.querySelector('[role=status]').textContent=t('Classifica non raggiungibile. Riprova.','تعذر الوصول إلى الترتيب. أعد المحاولة.');}
}
function renderBoard(rows){
 const table=board.querySelector('tbody');table.replaceChildren();
 for(const r of root.CampaignClassroom.rankRows(rows)){
  const tr=make('tr');if(r.player===identity.player)tr.setAttribute('aria-current','true');
  for(const v of [r.rank??'—',r.displayAlias+(r.player===identity.player?t(' (tu)',' (أنت)'):''),1000+r.cycle,r.score,r.status])tr.append(make('td',String(v)));table.append(tr);
 }
 board.querySelector('[role=status]').textContent=t('Classifica aggiornata · confronta punteggi allo stesso anno.','تم تحديث الترتيب · قارن النقاط في السنة نفسها.');
}
async function sync(s){
 if(mode!=='class'||!s.actions.length)return;
 pending=progress(s);if(busy)return;busy=true;
 try{while(pending){const p=pending;pending=null;try{await client.publish(p);}catch(_){if(!pending)pending=p;board.querySelector('[role=status]').textContent=t('Risultato salvato sul dispositivo, sincronizzazione da riprovare.','حُفظت النتيجة على الجهاز، أعد المزامنة.');return;}}await refresh();}
 finally{busy=false;}
}
function boardShell(){
 board.hidden=false;board.replaceChildren();board.append(make('h2',t('Classifica della classe','ترتيب الصف')),make('p',t('Nome: ','الاسم: ')+identity.alias));
 const msg=make('p');msg.setAttribute('role','status');board.append(msg);
 const table=make('table'),head=make('thead'),row=make('tr');
 for(const v of [t('Pos.','الرتبة'),t('Nome','الاسم'),t('Anno','السنة'),t('Punti','النقاط'),t('Stato','الحالة')])row.append(make('th',v));head.append(row);table.append(head,make('tbody'));board.append(table,button(t('Aggiorna / riprova invio','حدّث / أعد الإرسال'),()=>{sync(renderer.read().state);refresh();}));
 board.append(make('small',t('Punteggio sperimentale, non certificato e non utilizzato come voto.','نقاط تجريبية غير معتمدة ولا تستخدم كدرجة.')));
 refresh();
}
function campaign(){
 stage='campaign';gate.hidden=true;host.hidden=false;intro.hidden=false;
 renderer=root.FeudoFieldUI.mount(host,{game:game(),storage,key:gameKey(),seed:identity?.seed??0,allowReset:mode!=='class',onChange:sync});
 if(mode==='class'){boardShell();sync(renderer.read().state);}else board.hidden=true;
}
L.bind(document.getElementById('campaign-lang'),document,()=>{if(stage==='entry')entry();else if(stage==='prologue')prologue();else{renderer?.render();if(stage==='campaign'&&mode==='class')boardShell();}});
const old=client.read();
if(candidate){if(get('feudo-ii-campaign-preview-v8')||get('feudo-ii-campaign-preview-v8:tutorial-done')==='yes')start('practice',null);else entry();}
else if(old?.registered&&(!code||code===old.code)&&get('feudo-campaign-mode-v8')==='class')start('class',old);
else if(!code&&get('feudo-campaign-mode-v8')==='practice')start('practice',null);
else entry();
})(globalThis);
