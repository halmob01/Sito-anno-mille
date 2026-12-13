/* Anno Mille — area docente: sessioni, QR e classifica. Stesso schema della pagina docente del quiz (docente.js nella
 * radice), con la chiave di gioco 'anno-mille' e il link al gioco nuovo. */
(function(){
'use strict';
const C=FeudoClassroom.make({game:'anno-mille',max:100,storage:'anno-mille:classe:docente'}),$=id=>document.getElementById(id);
let token=null,rows=[],timer=null,closeArmed=false;
const links=new Map(),select=$('sessions'),board=$('rank');
const status=t=>{$('teacher-status').textContent=t;};
function stop(){links.clear();$('qr-panel').hidden=true;$('qr-missing').hidden=true;$('session-qr').replaceChildren();token=null;clearInterval(timer);timer=null;$('teacher-area').hidden=true;$('teacher-login').hidden=false;board.replaceChildren();select.replaceChildren();rows=[];}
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
async function sessions(preferred){
 const selected=preferred||select.value,data=await C.sessions(token);
 select.replaceChildren();
 for(const s of data){const o=document.createElement('option');o.value=s.id;o.textContent=s.label+(s.closed_at||Date.parse(s.expires_at)<Date.now()?' (chiusa)':'');select.append(o);}
 for(const s of data)if(s.closed_at||Date.parse(s.expires_at)<=Date.now())links.delete(s.id);
 if(data.some(s=>s.id===selected))select.value=selected;
 showQR();
 if(select.value)await refresh();else{board.replaceChildren();rows=[];status('Crea la prima sessione.');}
}
$('teacher-register').onclick=async()=>{const f=$('teacher-login');if(!f.reportValidity())return;try{await C.signup(f.elements.email.value,f.elements.password.value);status('Account richiesto. Conferma la mail, poi accedi con il codice di attivazione.');}catch(e){status(e.message);}};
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
  const form=new FormData(e.target),code=C.randomCode(),label=form.get('label').trim(),hours=Math.min(144,Math.max(1,Number(form.get('hours'))||8));
  const data=await C.create(token,label,code,hours);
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
