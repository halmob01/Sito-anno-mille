/* Teacher UI: adapted from docente.js. QR regenerated from authorized session response. */
(function(root){
'use strict';
const C=root.FeudoClassroom,api=root.CampaignClassroom.transport(C,'feudo-campaign',8),$=id=>document.getElementById(id);
let token=null,sessions=[],timer=null,epoch=0;
const status=v=>$('teacher-status').textContent=v,select=$('sessions');
function requireOk(r){if(!r?.ok)throw Error(r?.error||'request-failed');return r;}
function selected(){return sessions.find(s=>s.id===select.value);}
function showQR(){const s=selected(),panel=$('qr-panel'),box=$('session-qr');box.replaceChildren();panel.hidden=!s||!!s.closed||Date.parse(s.expires)<=Date.now();$('delete-session').disabled=!s||!panel.hidden;if(panel.hidden)return;
 const u=new URL('index.html',location.href);u.hash='classe='+s.code;
 const qr=qrcode(0,'M');qr.addData(u.href);qr.make();box.innerHTML=qr.createSvgTag(5,20);box.querySelector('svg').setAttribute('aria-label','QR di ingresso nella sessione');
 $('session-code').textContent='Codice: '+s.code.match(/.{4}/g).join('-');$('session-link').href=u.href;
}
async function refresh(){if(!token||!selected())return;const id=select.value,e=epoch;try{const r=requireOk(await api.teacher(token,'board',{id}));if(e!==epoch||id!==select.value)return;
 const board=$('rank');board.replaceChildren();
 for(const p of root.CampaignClassroom.rankRows(r.rows)){const tr=document.createElement('tr');for(const v of [p.rank??'—',p.displayAlias,1000+p.cycle,p.score,p.status]){const td=document.createElement('td');td.textContent=v;tr.append(td);}board.append(tr);}
 status(r.rows.length+' partecipanti.');
 }catch(_){status('Classifica non raggiungibile. Riprova.');}}
async function list(preferred){const e=epoch,selectedId=preferred||select.value,r=requireOk(await api.teacher(token,'list'));if(e!==epoch)return;sessions=r.sessions;select.replaceChildren();for(const s of sessions){const o=document.createElement('option');o.value=s.id;o.textContent=s.label+(s.closed||Date.parse(s.expires)<=Date.now()?' (chiusa)':'');select.append(o);}if(sessions.some(s=>s.id===selectedId))select.value=selectedId;showQR();if(!selected())$('rank').replaceChildren();await refresh();}
$('teacher-login').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);try{const auth=await api.login(f.get('email'),f.get('password'));if(!(await api.teacherAuthorized(auth.access_token)).length)throw Error('unauthorized');token=auth.access_token;epoch++;await list();e.target.reset();e.target.hidden=true;$('teacher-area').hidden=false;clearInterval(timer);timer=setInterval(refresh,5000);status('Accesso autorizzato.');}catch(_){token=null;status('Accesso o servizio campagna non disponibile. Verifica l’account docente e il backend V2.');}};
$('session-create').onsubmit=async e=>{e.preventDefault();if(!token)return;const b=e.target.querySelector('button');b.disabled=true;try{const f=new FormData(e.target),r=requireOk(await api.teacher(token,'create',{label:String(f.get('label')).trim(),days:Number(f.get('days')),code:C.randomCode(),seed:crypto.getRandomValues(new Uint32Array(1))[0]}));await list(r.id);e.target.reset();}catch(_){status('Creazione non riuscita.');}finally{b.disabled=false;}};
select.onchange=()=>{showQR();refresh();};$('refresh').onclick=()=>list().catch(()=>status('Aggiornamento non riuscito.'));
$('qr-full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('qr-panel').requestFullscreen();}catch(_){status('Ingrandimento non disponibile.');}};
$('copy-link').onclick=async()=>{try{await navigator.clipboard.writeText($('session-link').href);status('Link copiato.');}catch(_){status('Copia il link manualmente.');}};
$('close-session').onclick=async()=>{if(token&&selected()&&confirm('Chiudere la sessione?'))try{requireOk(await api.teacher(token,'close',{id:select.value}));await list();}catch(_){status('Chiusura non riuscita.');}};
$('delete-session').onclick=async()=>{if(token&&selected()&&confirm('Eliminare definitivamente la sessione e tutti i risultati associati?'))try{requireOk(await api.teacher(token,'delete',{id:select.value}));await list();status('Sessione e risultati eliminati.');}catch(_){status('Eliminazione non riuscita: chiudi prima la sessione.');}};
$('logout').onclick=async()=>{const t=token;token=null;epoch++;clearInterval(timer);sessions=[];select.replaceChildren();$('rank').replaceChildren();$('session-qr').replaceChildren();$('session-code').textContent='';$('session-link').removeAttribute('href');$('qr-panel').hidden=true;$('teacher-area').hidden=true;$('teacher-login').hidden=false;try{if(t)await api.logout(t);}catch(_){}status('Disconnesso.');};
})(globalThis);
