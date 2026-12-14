/* Anno Mille — gioco in classe. Riusa il trasporto Supabase del quiz (classifica.js) con una chiave di gioco
 * distinta ('anno-mille'): sessioni e risultati non si mescolano con quelli del quiz. Il docente crea la sessione e
 * mostra il QR (docente.html); lo studente entra con codice + pseudonimo e a fine partita invia un solo punteggio.
 * Tutta la classe gioca con lo stesso seme (ricavato dal codice): stesso tempo, stesse razzie, stessi eventi. */
(function(root){
'use strict';
const T=root.FeudoClassroom;
const C=T?T.make({game:'anno-mille',max:100,storage:'anno-mille:classe:v1'}):null;
const SENT='anno-mille:classe:v1:inviato';
let pending=null;
// Il codice arriva dal QR come #classe=CODICE; lo si toglie subito dall'indirizzo.
try{
 const hash=new URLSearchParams(location.hash.slice(1));
 if(C&&hash.has('classe')){const code=C.normalize(hash.get('classe'));if(C.validCode(code))pending=code;history.replaceState(null,'',location.pathname+location.search);}
}catch{}
const seedOf=code=>(parseInt(code.slice(0,8),16)%2147483000)+1;
function player(){return C?C.load():null;}
function sent(){try{const v=JSON.parse(localStorage.getItem(SENT));const p=player();return p&&v&&v.code===p.code&&v.player===p.player?v:null;}catch{return null;}}
const validPin=pin=>/^[0-9]{4,6}$/.test(String(pin));
// Login = pseudonimo + PIN. L'identità dello studente è derivata da classe, pseudonimo e PIN: sullo stesso o su un altro
// dispositivo, con gli stessi dati si rientra come la stessa persona (stesso risultato, stessa posizione). Il PIN non viene salvato.
async function identity(code,alias,pin){
 const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(['anno-mille',code,alias.trim().toLowerCase(),pin].join('|')))).slice(0,16);
 bytes[6]=(bytes[6]&0x0f)|0x40;bytes[8]=(bytes[8]&0x3f)|0x80;
 const h=Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('');
 return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20);
}
// Ritorna 'ok' (nuovo accesso), 'back' (stessa persona già su questo dispositivo: la partita resta) o il motivo del rifiuto.
async function join(code,alias,pin){
 if(!C)throw Error('offline');
 code=C.normalize(code);alias=String(alias).trim();pin=String(pin).trim();
 if(!C.validCode(code))return 'code';
 if(!C.validAlias(alias))return 'alias';
 if(!validPin(pin))return 'pin';
 if(!await C.check(code))return 'closed';
 const player=await identity(code,alias,pin),old=C.load();
 C.store({code,alias,player});pending=null;
 return old&&old.code===code&&old.player===player?'back':'ok';
}
function leave(){if(C)C.forget();try{localStorage.removeItem(SENT);}catch{}}
// Il server tiene il primo risultato di ogni studente; un secondo invio uguale risponde comunque true.
async function submit(score,alias){
 const p=player();if(!p)return 'none';
 if(alias!==undefined&&alias.trim()!==p.alias){if(!C.validAlias(alias))return 'alias';p.alias=alias.trim();C.store(p);}
 const ok=await C.submit(p,score);
 if(ok){try{localStorage.setItem(SENT,JSON.stringify({code:p.code,player:p.player,score}));}catch{}return 'ok';}
 return 'refused';
}
// Posizione e podio: richiede la funzione classroom_standing nel database. Se non c'è (o manca la rete) restituisce null e il gioco non mostra nulla.
async function standing(){const p=player();if(!p)return null;try{const r=await C.standing(p);return r&&typeof r==='object'&&Array.isArray(r.podium)?r:null;}catch{return null;}}
// Salvataggio in classe: solo seme e sequenza degli ordini (bastano a ricostruire la partita). Senza rete o senza la funzione nel
// database restituisce false/null e la partita resta salvata sul dispositivo.
async function cloudSave(data){const p=player();if(!p)return null;try{return Boolean(await C.saveGame(p,data));}catch{return false;}}
async function cloudLoad(){const p=player();if(!p)return null;try{const r=await C.loadGame(p);return r&&Array.isArray(r.commands)&&Number.isSafeInteger(r.seed)?r:null;}catch{return null;}}
const format=code=>code.match(/.{4}/g).join('-');
root.AnnoMilleClasse={available:Boolean(C),pending:()=>pending,player,sent,join,validPin,leave,submit,standing,cloudSave,cloudLoad,seedOf,format,max:100};
})(globalThis);
