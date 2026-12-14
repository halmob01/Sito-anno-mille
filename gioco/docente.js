/* Anno Mille — area docente: sessioni, QR e classifica. Stesso schema della pagina docente del quiz (docente.js nella
 * radice), con la chiave di gioco 'anno-mille' e il link al gioco nuovo. */
(function(){
'use strict';
const C=FeudoClassroom.make({game:'anno-mille',max:100,storage:'anno-mille:classe:docente'}),$=id=>document.getElementById(id);
let token=null,rows=[],timer=null,closeArmed=false,classes=[],linkOf=new Map(),students=[],expected=new Map(),removeArmed=null;
const links=new Map(),select=$('sessions'),board=$('rank');
const status=t=>{$('teacher-status').textContent=t;};
function stop(){students=[];expected=new Map();$('roster').replaceChildren();$('roster-class').replaceChildren();$('cards').hidden=true;classes=[];linkOf=new Map();$('class-list').replaceChildren();$('class-select').replaceChildren();links.clear();$('qr-panel').hidden=true;$('qr-missing').hidden=true;$('session-qr').replaceChildren();token=null;clearInterval(timer);timer=null;$('teacher-area').hidden=true;$('teacher-login').hidden=false;board.replaceChildren();select.replaceChildren();rows=[];}
const gameLink=(code,student)=>{const u=new URL('index.html',location.href);const p=new URLSearchParams({classe:code});if(student){p.set('codice',student.alias);p.set('chiave',student.ticket);}u.hash=p.toString();return u.href;};
function showQR(){
 const l=links.get(select.value);
 $('qr-panel').hidden=!l;$('qr-missing').hidden=!!l||!select.value;$('session-qr').replaceChildren();
 if(!l)return;
 const qr=qrcode(0,'M');qr.addData(l.url);qr.make();
 $('session-qr').innerHTML=qr.createSvgTag(6,16);
 $('session-qr').querySelector('svg').setAttribute('aria-label','QR per entrare nella sessione');
 $('session-code').textContent='Codice: '+l.code.match(/.{4}/g).join('-');
 $('session-link').href=l.url;
}
async function refresh(){
 if(!token||!select.value)return;
 try{
  const id=select.value,data=await C.results(token,id);
  if(!token||id!==select.value)return;
  rows=data;board.replaceChildren();updateRoster();
  let rank=0,previous=null;
  rows.forEach((r,i)=>{if(r.score!==previous){rank=i+1;previous=r.score;}const tr=document.createElement('tr');for(const v of [rank,r.pseudonym,r.score]){const td=document.createElement('td');td.textContent=v;tr.append(td);}board.append(tr);});
  status(rows.length?rows.length+(rows.length===1?' risultato.':' risultati.'):'Ancora nessun risultato: arrivano quando gli studenti finiscono la partita.');
 }catch(e){status(e.message);}
}
async function loadClasses(){
 [classes,linkOf,students]=await Promise.all([C.classes(token),C.classLinks(token).then(l=>new Map(l.map(x=>[x.session_id,x.class_id]))),C.students(token).catch(()=>[])]);
 renderClasses();renderRoster();
}
function renderClasses(){
 const showAll=$('show-archived').checked,list=$('class-list'),pick=$('class-select'),keep=pick.value;
 list.replaceChildren();pick.replaceChildren();
 const none=document.createElement('option');none.value='';none.textContent='Nessuna classe';
 for(const c of classes){
  const count=[...linkOf.values()].filter(x=>x===c.id).length;
  if(!c.archived_at){const o=document.createElement('option');o.value=c.id;o.textContent=c.name;pick.append(o);}
  if(c.archived_at&&!showAll)continue;
  const li=document.createElement('li');
  const span=document.createElement('span');span.textContent=c.name+' — '+count+(count===1?' sessione':' sessioni')+(c.archived_at?' (archiviata)':'');li.append(span);
  const b=document.createElement('button');b.type='button';b.className='quiet';b.textContent=c.archived_at?'Ripristina':'Archivia';
  b.onclick=async()=>{try{await C.archiveClass(token,c.id,!c.archived_at);await sessions();}catch(e){status(e.message);}};
  li.append(b);list.append(li);
 }
 pick.append(none);
 if([...pick.options].some(o=>o.value===keep))pick.value=keep;
 if(!classes.length)list.append(Object.assign(document.createElement('li'),{textContent:'Nessuna classe: aggiungine una qui sopra.'}));
}
$('show-archived').onchange=renderClasses;

// Studenti della classe: elenco creato dal docente, scheda con QR personale, chi ha già giocato nella sessione scelta.
const rosterClass=()=>$('roster-class').value;
// Senza sessione per la classe: la crea al volo (8 ore), poi basta ripremere il pulsante.
async function makeSession(){
 const cid=rosterClass();if(!token||!cid)return;
 $('class-select').value=cid;$('session-create').querySelector('[name=label]').value='';
 status('Creo la sessione della classe…');
 $('session-create').requestSubmit();
}
const sessionOfRoster=()=>{const id=select.value,cid=linkOf.get(id);return id&&cid&&cid===rosterClass()&&links.has(id)?{id,...links.get(id)}:null;};
const parseAliases=text=>{const seen=new Set(),list=[];for(const raw of String(text).split(/[\n,;]+/)){const a=raw.trim();if(a&&!seen.has(a.toLowerCase())){seen.add(a.toLowerCase());list.push(a);}}return list;};
function renderRoster(){
 const pick=$('roster-class'),keep=pick.value;
 pick.replaceChildren();
 for(const c of classes.filter(c=>!c.archived_at)){const o=document.createElement('option');o.value=c.id;o.textContent=c.name;pick.append(o);}
 const cid=linkOf.get(select.value);
 if([...pick.options].some(o=>o.value===keep))pick.value=keep;else if(cid&&[...pick.options].some(o=>o.value===cid))pick.value=cid;
 pick.onchange=()=>{renderRoster();updateRoster();};
 const list=$('roster');list.replaceChildren();
 const mine=students.filter(s=>s.class_id===pick.value),sess=sessionOfRoster();
 $('print-cards').disabled=!mine.length;$('print-links').disabled=!mine.length;
 $('roster-state').textContent=!classes.length?'Aggiungi prima una classe.':!mine.length?'Nessuno studente in questa classe.':mine.length+(mine.length===1?' studente. ':' studenti. ')+(sess?'Stato rispetto alla sessione scelta.':'Per link, QR e schede crea una sessione di questa classe (sezione più in basso).');
 for(const s of mine){
  const li=document.createElement('li');
  const name=document.createElement('span');name.className='roster-name';name.textContent=s.alias;li.append(name);
  const st=document.createElement('span');st.className='roster-status';st.dataset.student=s.id;li.append(st);
  const need=()=>makeSession();
  const btn=(label,fn,always)=>{const b=document.createElement('button');b.type='button';b.className='quiet small';b.textContent=label;b.onclick=()=>(sess||always)?fn():need();li.append(b);return b;};
  btn('Link',async()=>{try{await navigator.clipboard.writeText(gameLink(sess.code,s));status('Link di '+s.alias+' copiato.');}catch{status('Copia non riuscita.');}});
  btn('Stampa',()=>printCards([s],sess));
  btn('QR',()=>{const old=li.querySelector('.roster-qr');if(old){old.remove();return;}const q=qrcode(0,'M');q.addData(gameLink(sess.code,s));q.make();const d=document.createElement('div');d.className='roster-qr';d.innerHTML=q.createSvgTag(4,8);li.append(d);});
  const rm=btn('Rimuovi',async()=>{
   if(removeArmed!==s.id){removeArmed=s.id;rm.textContent='Tocca di nuovo';rm.classList.add('armed');setTimeout(()=>{if(removeArmed===s.id){removeArmed=null;rm.textContent='Rimuovi';rm.classList.remove('armed');}},5000);return;}
   removeArmed=null;try{await C.removeStudent(token,s.id);students=students.filter(x=>x.id!==s.id);renderRoster();updateRoster();}catch(e){status(e.message);}
  },true);
  list.append(li);
 }
 updateRoster();
}
// Chi ha già inviato un punteggio nella sessione scelta: si ricalcola l'identità di ogni studente (stesso calcolo del gioco).
async function updateRoster(){
 const sess=sessionOfRoster();if(!sess)return;
 const mine=students.filter(s=>s.class_id===rosterClass()),done=new Map(rows.map(r=>[r.player_id,r]));
 for(const s of mine){
  const key=sess.code+'|'+s.id;
  if(!expected.has(key))expected.set(key,await C.playerId(sess.code,s.alias,s.ticket));
  const node=document.querySelector('.roster-status[data-student="'+s.id+'"]');if(!node)continue;
  const r=done.get(expected.get(key));
  node.textContent=r?'ha finito: '+r.score+' punti':'non ancora';node.classList.toggle('done',Boolean(r));
 }
}
$('student-add').onsubmit=async e=>{
 e.preventDefault();if(!token)return;
 const classId=rosterClass();if(!classId){status('Scegli una classe.');return;}
 const typed=parseAliases(new FormData(e.target).get('aliases')),have=new Set(students.filter(s=>s.class_id===classId).map(s=>s.alias.trim().toLowerCase()));
 const fresh=typed.filter(a=>!have.has(a.toLowerCase())),bad=fresh.filter(a=>a.length>24||/[\x00-\x1f\x7f]/.test(a));
 if(!fresh.length){status(typed.length?'Sono già tutti nella classe.':'Scrivi almeno uno pseudonimo.');return;}
 if(bad.length){status('Troppo lunghi (massimo 24 caratteri): '+bad.slice(0,3).join(', ')+(bad.length>3?'…':''));return;}
 if(have.size+fresh.length>60){status('Una classe può avere al massimo 60 studenti.');return;}
 const b=e.target.querySelector('button');b.disabled=true;
 try{await C.addStudents(token,classId,fresh);e.target.reset();students=await C.students(token);renderRoster();status(fresh.length+(fresh.length===1?' studente aggiunto.':' studenti aggiunti.'));}
 catch(err){status('Studenti non aggiunti: '+err.message);}
 finally{b.disabled=false;}
};
// Schede da stampare: una per studente, con QR personale. Solo nella pagina di stampa (CSS @media print).
function printCards(list,sess){
 const box=$('cards');box.replaceChildren();
 const cls=classes.find(c=>c.id===rosterClass());
 for(const s of list){
  const href=gameLink(sess.code,s);
  const card=document.createElement('article');card.className='card';
  const t=document.createElement('strong');t.textContent='Anno Mille';card.append(t);
  const who=document.createElement('span');who.className='card-name';who.textContent=s.alias;card.append(who);
  const q=qrcode(0,'M');q.addData(href);q.make();
  const d=document.createElement('div');d.className='card-qr';d.innerHTML=q.createSvgTag(4,6);card.append(d);
  const f=document.createElement('small');f.textContent=(cls?cls.name+' · ':'')+'Inquadra il QR con il telefono. Non darlo a nessuno.';card.append(f);
  const l=document.createElement('small');l.className='card-link';l.textContent=href;card.append(l);
  box.append(card);
 }
 box.hidden=false;document.body.classList.add('printing');
 const done=()=>{document.body.classList.remove('printing');box.hidden=true;removeEventListener('afterprint',done);};
 addEventListener('afterprint',done);
 setTimeout(()=>print(),50);
}
// Elenco unico: una riga per studente con pseudonimo e link personale, da stampare o salvare in PDF.
$('print-links').onclick=()=>{
 const sess=sessionOfRoster();if(!sess){makeSession();return;}
 const box=$('cards');box.replaceChildren();box.classList.add('as-list');
 const cls=classes.find(c=>c.id===rosterClass());
 const h=document.createElement('h2');h.textContent='Anno Mille'+(cls?' · '+cls.name:'')+' · link degli studenti';box.append(h);
 const note=document.createElement('p');note.textContent='Ogni link è personale: consegnalo solo allo studente indicato.';box.append(note);
 const ol=document.createElement('ol');
 for(const s of students.filter(x=>x.class_id===rosterClass())){
  const li=document.createElement('li');
  const n=document.createElement('strong');n.textContent=s.alias;li.append(n);
  const a=document.createElement('span');a.className='card-link';a.textContent=gameLink(sess.code,s);li.append(a);
  ol.append(li);
 }
 box.append(ol);box.hidden=false;document.body.classList.add('printing');
 const done=()=>{document.body.classList.remove('printing');box.hidden=true;box.classList.remove('as-list');removeEventListener('afterprint',done);};
 addEventListener('afterprint',done);
 setTimeout(()=>print(),50);
};
$('print-cards').onclick=()=>{
 const sess=sessionOfRoster();if(!sess){makeSession();return;}
 printCards(students.filter(x=>x.class_id===rosterClass()),sess);
};

$('class-create').onsubmit=async e=>{
 e.preventDefault();if(!token)return;
 const b=e.target.querySelector('button');b.disabled=true;
 try{const name=new FormData(e.target).get('name').trim();await C.createClass(token,name);e.target.reset();await sessions();status('Classe aggiunta: '+name+'.');}
 catch(err){status(/409|23505/.test(err.message)?'Esiste già una classe con questo nome.':'Classe non aggiunta: '+err.message);}
 finally{b.disabled=false;}
};
async function sessions(preferred){
 const selected=preferred||select.value,data=await C.sessions(token);
 await loadClasses();
 for(const c of await C.sessionCodes(token).catch(()=>[]))if(!links.has(c.session_id))links.set(c.session_id,{code:c.code,url:gameLink(c.code)});
 select.replaceChildren();
 const groups=new Map();
 const group=(id,name)=>{if(!groups.has(id)){const g=document.createElement('optgroup');g.label=name;groups.set(id,g);}return groups.get(id);};
 for(const c of classes)group(c.id,c.name+(c.archived_at?' (archiviata)':''));
 for(const s of data){const o=document.createElement('option');o.value=s.id;o.textContent=s.label+(s.closed_at||Date.parse(s.expires_at)<Date.now()?' (chiusa)':'');const cid=linkOf.get(s.id);group(cid&&classes.some(c=>c.id===cid)?cid:'none','Senza classe').append(o);}
 for(const g of groups.values())if(g.children.length)select.append(g);
 for(const s of data)if(s.closed_at||Date.parse(s.expires_at)<=Date.now())links.delete(s.id);
 if(data.some(s=>s.id===selected))select.value=selected;
 showQR();
 if(select.value)await refresh();else{board.replaceChildren();rows=[];status('Crea la prima sessione.');}
}
$('teacher-register').onclick=async()=>{
 const f=$('teacher-login');if(!f.reportValidity())return;
 if(f.elements.password.value.length<8){status('Per creare l\u2019account la password deve avere almeno 8 caratteri.');f.elements.password.focus();return;}
 try{await C.signup(f.elements.email.value.trim(),f.elements.password.value);status('Account richiesto. Controlla la posta (anche lo spam) e conferma la mail; poi accedi qui con il codice di attivazione personale.');}
 catch(e){status(/\(422\)/.test(e.message)?'Registrazione rifiutata: password troppo semplice o email non valida. Prova una password più lunga (almeno 8 caratteri).':/\(429\)/.test(e.message)?'Troppi tentativi ravvicinati: aspetta un minuto e riprova.':e.message);}
};
$('teacher-login').onsubmit=async e=>{
 e.preventDefault();const f=new FormData(e.target);
 try{
  const auth=await C.login(f.get('email'),f.get('password'));
  if(!(await C.teacher(auth.access_token)).length){const code=String(f.get('activation')||'').trim();if(!code||!await C.activate(auth.access_token,code))throw Error('Account non autorizzato: conferma la mail e inserisci il codice personale.');}
  token=auth.access_token;e.target.reset();e.target.hidden=true;$('teacher-area').hidden=false;
  await sessions();timer=setInterval(refresh,5000);
 }catch(err){stop();status(err.message);}
};
$('session-create').onsubmit=async e=>{
 e.preventDefault();if(!token)return;
 const b=e.target.querySelector('button');b.disabled=true;
 try{
  const form=new FormData(e.target),code=C.randomCode(),classId=String(form.get('class')||''),cls=classes.find(c=>c.id===classId);
  const typed=form.get('label').trim(),hours=Math.min(144,Math.max(1,Number(form.get('hours'))||8));
  const label=(cls?cls.name+' — '+(typed||'Anno Mille'):typed).slice(0,60);
  if(!label){status('Scrivi il nome della sessione o scegli una classe.');return;}
  const data=await C.create(token,label,code,hours);
  if(cls){try{await C.linkSession(token,data[0].id,cls.id);}catch(err){status('Sessione creata, ma non collegata alla classe: '+err.message);}}
  links.set(data[0].id,{code,url:gameLink(code)});
  await C.saveSessionCode(token,data[0].id,code).catch(()=>status('Sessione creata. Il codice non è stato salvato nel database: il QR resta visibile solo finché non chiudi la pagina.'));
  await sessions(data[0].id);e.target.reset();status('Sessione creata. Ora puoi usare Link, QR e schede.');
 }catch(err){status('Sessione non creata: '+err.message);}
 finally{b.disabled=false;}
};
$('qr-full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('qr-panel').requestFullscreen();}catch(_){status('Ingrandimento non disponibile.');}};
$('copy-link').onclick=async()=>{try{await navigator.clipboard.writeText($('session-link').href);status('Link copiato.');}catch(_){status('Copia il link manualmente.');}};
$('logout').onclick=async()=>{const t=token;stop();try{if(t)await C.logout(t);}catch(_){}status('Disconnesso.');};
select.onchange=()=>{const cid=linkOf.get(select.value);if(cid&&[...$('roster-class').options].some(o=>o.value===cid))$('roster-class').value=cid;showQR();renderRoster();refresh();};
$('refresh').onclick=()=>sessions().catch(e=>status(e.message));
// Chiusura con doppio tocco: nessun dialogo del browser.
$('close-session').onclick=async()=>{
 const b=$('close-session');
 if(!token||!select.value)return;
 if(!closeArmed){closeArmed=true;b.textContent='Tocca di nuovo per chiudere';b.classList.add('armed');setTimeout(()=>{closeArmed=false;b.textContent='Chiudi sessione';b.classList.remove('armed');},5000);return;}
 closeArmed=false;b.textContent='Chiudi sessione';b.classList.remove('armed');
 try{await C.close(token,select.value);links.delete(select.value);await sessions();}catch(e){status(e.message);}
};
$('export').onclick=()=>{
 if(!rows.length)return;
 const cell=x=>'"'+String(x).replace(/^[\s]*[=+@\-]/,"'$&").replace(/"/g,'""')+'"';
 const csv=['Pseudonimo;Punti su 100',...rows.map(r=>cell(r.pseudonym)+';'+r.score)].join('\n');
 const u=URL.createObjectURL(new Blob(['﻿'+csv],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.href=u;a.download='classifica-anno-mille.csv';a.click();URL.revokeObjectURL(u);
};
})();
