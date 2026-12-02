/* Student shell. QR/alias gate, prologue, isolated playable tutorial, real campaign and class board. */
(function(root){
'use strict';
const L=root.FeudoLocale,t=L.pick,S=root.FeudoSurvival,host=document.getElementById('campaign-host'),gate=document.getElementById('entry'),board=document.getElementById('campaign-board'),intro=document.getElementById('intro');
const api=root.CampaignClassroom.transport(root.FeudoClassroom,'feudo-campaign',2);
let storage;try{storage=localStorage;}catch(_){storage=null;}
const client=root.CampaignClassroom.student({api,storage,key:'feudo-campaign-identity-v2',uuid:()=>crypto.randomUUID()});
const get=k=>{try{return storage?.getItem(k);}catch(_){return null;}};
const set=(k,v)=>{try{storage?.setItem(k,v);}catch(_){}};
const make=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
const button=(text,fn,cls='pill')=>{const b=make('button',text);b.type='button';b.className=cls;b.onclick=fn;return b;};
const code=root.CampaignClassroom.normalize(new URLSearchParams(location.hash.slice(1)).get('classe')||'');
let mode=null,identity=null,renderer=null,stage='entry',pending=null,busy=false;
const gameKey=()=>mode==='class'?'feudo-campaign-save-v2:'+identity.session+':'+identity.player:'feudo-ii-campaign-preview-v2';
const tutorialKey=()=>gameKey()+':tutorial';
const status=()=>gate.querySelector('[role=status]');
function entry(message=''){
 stage='entry';gate.hidden=false;host.hidden=true;board.hidden=true;intro.hidden=true;gate.replaceChildren();
 const h=make('h2',t('Entra nella campagna','ادخل الحملة'));gate.append(h);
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
 if(!code)gate.append(button(t('Esercitazione senza classifica','تدريب دون ترتيب'),()=>start('practice',null)));
 form.onsubmit=async e=>{e.preventDefault();submit.disabled=true;msg.textContent=t('Connessione alla classe…','الاتصال بالصف…');try{identity=await client.join(field.value,name.value);start('class',identity);}catch(_){msg.textContent=t('Ingresso non riuscito. Controlla codice e nome, oppure riprova: nessuna partita viene avviata senza classifica.','تعذر الدخول. تحقق من الرمز والاسم أو أعد المحاولة.');}finally{submit.disabled=false;}};
}
function start(kind,p){
 mode=kind;identity=p;set('feudo-campaign-mode-v2',kind);
 if(get(gameKey()+':tutorial-done')==='yes'||get(gameKey()))campaign();else prologue();
}
function prologue(){
 stage='prologue';gate.hidden=false;host.hidden=true;board.hidden=true;intro.hidden=true;gate.replaceChildren();
 gate.append(make('h2',t('Anno Mille: una terra da governare','عام ١٠٠٠: أرض تحكمها')));
 const map=make('div');map.className='campaign-map';map.innerHTML=root.FeudoMap.markup(S.create().initial(identity?.seed??0).model,'prologue');gate.append(map);
 gate.append(make('p',t('Sei alla guida di una dinastia signorile. I contadini coltivano i campi; dal raccolto devi ricavare sementi, tributi e cibo. Le eccedenze possono diventare riserve, monete e investimenti.','أنت تقود سلالة إقطاعية. من الحصاد تحتاج إلى البذور والإتاوات والغذاء؛ ويمكن استثمار الفائض.')),
 make('p',t('Il tuo obiettivo: trasformare il feudo in un centro prospero senza perdere la popolazione. La campagna attraversa più secoli.','هدفك تحويل الإقطاعية إلى مركز مزدهر دون خسارة السكان. تمتد الحملة عبر قرون.')),
 button(t('Prova il primo raccolto','جرّب الحصاد الأول'),tutorial,'btn'),
 button(t('Salta il tutorial','تجاوز التدريب'),completeTutorial));
}
function tutorial(){
 stage='tutorial';gate.hidden=true;host.hidden=false;board.hidden=true;intro.hidden=false;
 renderer=root.FeudoFieldUI.mount(host,{storage,key:tutorialKey(),seed:0,tutorial:true,allowReset:false,onFinish:completeTutorial});
}
function completeTutorial(){set(gameKey()+':tutorial-done','yes');campaign();}
function progress(s){
 const m=s.model;
 // Provisional formative score, compared only at equal historical checkpoints.
 return {revision:s.actions.length,cycle:s.cycle,score:Math.min(10000,Math.max(0,Math.round(m.people*10+Math.min(m.stock,100)+Math.min(m.coins,100)-m.foodLoss))),status:s.phase==='ended'?'ended':s.phase==='interrupted'?'interrupted':'playing'};
}
async function refresh(){
 if(mode!=='class')return;
 try{const rows=await client.board();if(mode!=='class')return;renderBoard(rows);}catch(_){board.querySelector('[role=status]').textContent=t('Classifica non raggiungibile. Riprova.','تعذر الوصول إلى الترتيب. أعد المحاولة.');}
}
function renderBoard(rows){
 const table=board.querySelector('tbody');table.replaceChildren();let rank=0,lastCycle=-1,lastScore=-1,count=0;
 for(const r of rows.slice().sort((a,b)=>b.cycle-a.cycle||b.score-a.score||String(a.player).localeCompare(String(b.player)))){
  if(r.cycle!==lastCycle){rank=0;count=0;lastScore=-1;lastCycle=r.cycle;}count++;if(r.score!==lastScore){rank=count;lastScore=r.score;}
  const tr=make('tr');if(r.player===identity.player)tr.setAttribute('aria-current','true');
  for(const v of [r.status==='joined'?'—':rank,r.alias+(r.player===identity.player?t(' (tu)',' (أنت)'):''),1000+r.cycle,r.score,r.status])tr.append(make('td',String(v)));table.append(tr);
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
 renderer=root.FeudoFieldUI.mount(host,{storage,key:gameKey(),seed:identity?.seed??0,allowReset:mode!=='class',onChange:sync});
 if(mode==='class'){boardShell();sync(renderer.read().state);}else board.hidden=true;
}
L.bind(document.getElementById('campaign-lang'),document,()=>{if(stage==='entry')entry();else if(stage==='prologue')prologue();else{renderer?.render();if(stage==='campaign'&&mode==='class')boardShell();}});
const old=client.read();
if(old?.registered&&(!code||code===old.code)&&get('feudo-campaign-mode-v2')==='class')start('class',old);
else if(!code&&get('feudo-campaign-mode-v2')==='practice')start('practice',null);
else entry();
})(globalThis);
