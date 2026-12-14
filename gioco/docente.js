/* Anno Mille — area docente: sessioni, QR e classifica. Stesso schema della pagina docente del quiz (docente.js nella
 * radice), con la chiave di gioco 'anno-mille' e il link al gioco nuovo. */
(function(){
'use strict';
const C=FeudoClassroom.make({game:'anno-mille',max:100,storage:'anno-mille:classe:docente'}),$=id=>document.getElementById(id);
let token=null,rows=[],timer=null,closeArmed=false,classes=[],linkOf=new Map();
const links=new Map(),select=$('sessions'),board=$('rank');
const status=t=>{$('teacher-status').textContent=t;};
function stop(){classes=[];linkOf=new Map();$('class-list').replaceChildren();$('class-select').replaceChildren();links.clear();$('qr-panel').hidden=true;$('qr-missing').hidden=true;$('session-qr').replaceChildren();token=null;clearInterval(timer);timer=null;$('teacher-area').hidden=true;$('teacher-login').hidden=false;board.replaceChildren();select.replaceChildren();rows=[];}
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
  rows=data;board.replaceChildren();
  let rank=0,previous=null;
  rows.forEach((r,i)=>{if(r.score!==previous){rank=i+1;previous=r.score;}const tr=document.createElement('tr');for(const v of [rank,r.pseudonym,r.score]){const td=document.createElement('td');td.textContent=v;tr.append(td);}board.append(tr);});
  status(rows.length?rows.length+(rows.length===1?' risultato.':' risultati.'):'Ancora nessun risultato: arrivano quando gli studenti finiscono la partita.');
 }catch(e){status(e.message);}
}
async function loadClasses(){
 [classes,linkOf]=await Promise.all([C.classes(token),C.classLinks(token).then(l=>new Map(l.map(x=>[x.session_id,x.class_id])))]);
 renderClasses();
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
  const link=new URL('index.html',location.href);link.hash='classe='+code;
  links.set(data[0].id,{code,url:link.href});
  await sessions(data[0].id);e.target.reset();
 }catch(err){status('Sessione non creata: '+err.message);}
 finally{b.disabled=false;}
};
$('qr-full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('qr-panel').requestFullscreen();}catch(_){status('Ingrandimento non disponibile.');}};
$('copy-link').onclick=async()=>{try{await navigator.clipboard.writeText($('session-link').href);status('Link copiato.');}catch(_){status('Copia il link manualmente.');}};
$('logout').onclick=async()=>{const t=token;stop();try{if(t)await C.logout(t);}catch(_){}status('Disconnesso.');};
select.onchange=()=>{showQR();refresh();};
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
