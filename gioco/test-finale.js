/* Anno Mille — test finale «Dal campo alla città» (dopo la partita). Contenuti e logica pura, senza DOM: usati dall'interfaccia
 * (app.js), dai test (tests/test-finale.test.cjs) e dal pannello docente (docente.js, per i testi delle domande).
 * Obiettivo (docente, 15 dicembre 2026): capire la catena dall'economia di autosussistenza dell'alto Medioevo alla rinascita
 * delle città: più cibo → più popolazione ed eccedenze → commercio → mestieri diversi → società più varia → città.
 * Domande chiuse: formative (aiuti in due gradini, poi la soluzione), nessun punteggio mostrato. Domande aperte R1–R3: le valuta
 * il docente. Nessuna domanda ripete quelle di fine capitolo (ripasso.js). Scheda e controllo qualità: docs/ANNO-MILLE-TEST-FINALE.md. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AnnoMilleTestFinale=api;})(globalThis,function(){
'use strict';

const CHAPTER_NAMES={land:'La terra',surplus:'Le eccedenze',fair:'La fiera',borough:'Il borgo',town:'La città'};

const stages=[
 {id:1,title:'La tua partita',intro:'Prima di tutto guarda che cosa è successo al tuo villaggio, capitolo per capitolo.',items:[
  {id:'T1.0',type:'diary',prompt:'Il tuo villaggio alla fine di ogni capitolo.'},
  {id:'T1.1',short:'Capitolo con più nuovi abitanti',type:'p-growth',pattern:'CO-SCEGLI personale',prompt:'Guarda la tabella. In quale capitolo gli abitanti del tuo villaggio sono aumentati di più?',
   hints:['Per ogni capitolo confronta gli abitanti alla fine con quelli della riga prima.','Per il primo capitolo si parte dagli abitanti dell’anno 1000, nella prima riga.']},
  {id:'R1',short:'Il momento più importante della partita',type:'open',pattern:'aperta, valutata',lines:'5–8 righe',
   prompt:'Scegli il momento più importante della tua partita. Che cosa hai deciso? Che cosa è cambiato nel villaggio dopo, e perché secondo te?'}
 ]},
 {id:2,title:'Dal campo alla città',intro:'Nel gioco il villaggio è cambiato un passo alla volta. Ora rimetti in fila i passi.',items:[
  {id:'T2.1',short:'La catena dal campo alla città',type:'chain',pattern:'PR-TESSERE',
   prompt:'Come si passa dai campi alla città? Tocca le tessere in ordine, dalla prima all’ultima. Due tessere non servono.',
   cards:[
    {id:'a',text:'I campi producono più grano di prima'},
    {id:'b',text:'Più famiglie hanno da mangiare e la popolazione cresce'},
    {id:'c',text:'Avanza grano oltre quello che serve per vivere'},
    {id:'d',text:'Il grano in più si vende ai mercati e alle fiere'},
    {id:'e',text:'Alcuni lasciano i campi e vivono di un mestiere'},
    {id:'f',text:'Il villaggio si riempie di botteghe e diventa città'},
    {id:'x',text:'Il signore toglie il tributo e i contadini sono liberi',error:'la libertà prima della crescita'},
    {id:'y',text:'Le città costruiscono nuovi campi intorno ai villaggi',error:'catena capovolta'}
   ],
   // Ordini difendibili: popolazione ed eccedenza nascono insieme dal raccolto più grande; commercio e mestieri crescono insieme.
   answers:[['a','b','c','d','e','f'],['a','c','b','d','e','f'],['a','b','c','e','d','f'],['a','c','b','e','d','f']],
   hints:['Parti da quello che succede nei campi. L’ultima tessera è la città.','Per vendere o per fare un mestiere serve prima grano in più. E chi non ha da mangiare non può lasciare i campi.'],
   why:'Ogni passo rende possibile il seguente: più grano, quindi più persone e grano in più; il grano in più si vende; chi non deve più coltivare fa un mestiere; botteghe e mercati fanno crescere la città. Le due tessere in più mettono la catena al contrario: le città e la libertà dal signore arrivano dopo, non prima.'},
  {id:'T2.2',short:'Il mercante e il villaggio senza grano in più',type:'choice',pattern:'FO-PREVEDI',
   prompt:'Un villaggio lascia ancora a riposo metà dei campi ogni anno. Il raccolto basta appena per mangiare. Arriva un mercante che vuole comprare grano. Che cosa succede?',
   options:[
    {id:'a',text:'Il villaggio ha poco grano da vendere e il mercante compra poco.'},
    {id:'b',text:'Il villaggio vende molto grano e con le monete diventa più ricco.',error:'commercio senza eccedenza',hint:'Se il raccolto basta appena per mangiare, quanto grano resta da vendere?'},
    {id:'c',text:'Il mercante porta grano da fuori e così i contadini coltivano meno.',error:'il commercio sostituisce i campi',hint:'Il mercante è venuto a comprare, non a vendere: che cosa trova nel villaggio?'}
   ],answer:'a',
   hints:['Guarda quanto grano resta dopo che tutti hanno mangiato.','Il commercio parte dal grano in più. Senza grano in più, c’è poco da scambiare.'],
   why:'Per vendere serve un’eccedenza, cioè grano in più di quello che serve per vivere. Un villaggio che produce appena il necessario commercia poco.'},
  {id:'T2.3',short:'L’errore nella frase sul borgo',type:'error',pattern:'FO-ERRORE',
   prompt:'In questa frase c’è un errore? Tocca la parte sbagliata e poi scegli la correzione. Se è tutto giusto, tocca «È tutto giusto».',
   segments:['Dopo il Mille','i campi producono più grano;','tutti continuano a fare i contadini','e il villaggio diventa un borgo.'],
   wrong:2,
   options:[
    {id:'a',text:'alcuni possono fare altri mestieri'},
    {id:'b',text:'molti lasciano il villaggio per la fame',error:'crescita scambiata per crisi',hint:'Se i campi producono più grano, la fame aumenta o diminuisce?'},
    {id:'c',text:'pochi riescono a sfamare la famiglia',error:'crescita scambiata per crisi',hint:'Se i campi producono più grano, la fame aumenta o diminuisce?'}
   ],answer:'a',
   hints:['Che cosa serve per avere un borgo, oltre ai campi?','In un borgo ci sono botteghe: chi ci lavora?'],
   why:'Un borgo ha botteghe e artigiani. Se tutti restassero contadini, il villaggio resterebbe un villaggio. Il grano in più permette ad alcuni di fare altri mestieri.'},
  {id:'R2',short:'Perché i campi cambiano tutto il villaggio',type:'open',pattern:'aperta, valutata',lines:'5–8 righe',
   prompt:'Con parole tue: perché un cambiamento nei campi ha cambiato tutto il villaggio, fino a farlo diventare una città? Usa almeno tre passi della catena.'}
 ]},
 {id:3,title:'Dare un nome',intro:'Gli storici usano alcune parole per quello che hai visto nel gioco. Prima le scopri, poi le trovi scritte.',items:[
  {id:'T3.1',short:'Che cos’è l’autosussistenza',type:'choice',pattern:'FO-SCOPRI',
   prompt:'Tre situazioni dell’inizio della partita, intorno all’anno 1000: quasi tutto il grano serve per mangiare e per il tributo; si vende pochissimo; quasi tutti lavorano nei campi. Quale frase le spiega tutte e tre?',
   options:[
    {id:'a',text:'Il villaggio produce quasi solo quello che gli serve per vivere.'},
    {id:'b',text:'Il villaggio vive soprattutto di quello che compra ai mercati.',error:'mercato già sviluppato',hint:'Se si vende pochissimo, si può comprare molto?'},
    {id:'c',text:'Il villaggio lavora soprattutto per mandare grano alle città.',error:'città già sviluppate',hint:'Dove va il grano nel 1000: a chi lo mangia, al signore o alle città?'}
   ],answer:'a',
   hints:['Guarda dove finisce il grano nelle tre situazioni.','Il grano serve a chi lo produce e al signore: per altro resta poco.'],
   why:'Gli storici la chiamano economia di autosussistenza (nel mondo delle grandi proprietà del signore, economia curtense): si produce soprattutto quello che si consuma, si scambia poco e si usano poche monete.'},
  {id:'T3.2',short:'Prima e dopo il Mille',type:'sort',pattern:'FO-SMISTA',
   prompt:'Tocca una frase, poi il gruppo giusto. Quando hai sistemato tutte le frasi, controlla.',
   groups:[{id:'before',text:'Economia di autosussistenza (prima del Mille)'},{id:'after',text:'Economia che cresce (dopo il Mille)'}],
   cards:[
    {id:'a',text:'Quasi tutto si produce e si consuma nello stesso posto',group:'before'},
    {id:'b',text:'Le fiere riuniscono mercanti di paesi diversi',group:'after'},
    {id:'c',text:'Si usano poche monete e si scambia poco',group:'before'},
    {id:'d',text:'Fabbri e tessitori vivono vendendo il loro lavoro',group:'after'},
    {id:'e',text:'Quasi tutti, uomini e donne, lavorano la terra',group:'before'},
    {id:'f',text:'Le città crescono e chiedono di governarsi da sole',group:'after'},
    {id:'g',text:'Ogni anno metà dei campi resta a riposo',group:'before'}
   ],
   hints:['Chiediti: in questa frase si vende e si compra molto o poco?','Le frasi con mercanti, botteghe e città vengono dopo il grano in più.'],
   why:'Prima del Mille si produce per consumare, quasi tutti coltivano e metà dei campi riposa. Dopo il Mille arrivano fiere, mestieri e città.'},
  {id:'T3.3',type:'words',pattern:'sintesi da leggere',prompt:'Le parole degli storici',
   words:[
    ['Autosussistenza','si produce soprattutto quello che si consuma; si scambia poco.'],
    ['Eccedenza','quello che avanza dopo aver mangiato e pagato il tributo.'],
    ['Divisione del lavoro','non tutti coltivano: c’è chi fa il fabbro, il tessitore, il mercante.'],
    ['Rinascita delle città','dopo il Mille le città crescono di nuovo, con botteghe, mercati e governi propri (i comuni).']
   ]}
 ]},
 {id:4,title:'Un caso nuovo',intro:'Ora usa la catena da solo, in situazioni che nel gioco non hai visto.',items:[
  {id:'T4.1',short:'Raccolti scarsi e artigiani',type:'choice',pattern:'FO-PREVEDI',
   prompt:'Una città ha molte botteghe di artigiani. Poi arrivano dieci anni di raccolti scarsi nelle campagne intorno. Che cosa succede agli artigiani?',
   options:[
    {id:'a',text:'Il pane costa di più e molti artigiani faticano a vivere del mestiere.'},
    {id:'b',text:'Gli artigiani lavorano di più, perché i contadini comprano più attrezzi.',error:'domanda capovolta',hint:'Con raccolti scarsi, ai contadini restano più o meno soldi da spendere?'},
    {id:'c',text:'Gli artigiani non se ne accorgono, perché loro non lavorano nei campi.',error:'artigiani indipendenti dai campi',hint:'Gli artigiani non coltivano: dove prendono il grano che mangiano?'}
   ],answer:'a',
   hints:['Segui la catena al contrario: che cosa succede se manca il grano in più?','Gli artigiani comprano il cibo con il loro lavoro: se il grano è poco, costa di più.'],
   why:'Gli artigiani mangiano grano che non producono: lo comprano. Se i campi producono meno, il grano costa di più e il mestiere rende meno. La città dipende sempre dalle campagne.'},
  {id:'T4.2',short:'Solo nel gioco o anche nella storia',type:'sort',pattern:'FO-SMISTA',
   prompt:'Che cosa è solo una regola del gioco e che cosa è successo anche nella storia? Tocca una frase, poi il gruppo.',
   groups:[{id:'game',text:'Solo nel gioco'},{id:'history',text:'Anche nella storia'}],
   cards:[
    {id:'a',text:'Il grano si conta in sacchi esatti ogni anno',group:'game'},
    {id:'b',text:'Nei borghi aprono botteghe di artigiani',group:'history'},
    {id:'c',text:'Ogni capitolo ha un obiettivo che fa salire la fiducia',group:'game'},
    {id:'d',text:'Con la rotazione si coltiva più terra ogni anno',group:'history'},
    {id:'e',text:'Mercati e fiere fanno girare merci e monete',group:'history'},
    {id:'f',text:'Ogni turno si danno due ordini di tipo diverso',group:'game'}
   ],
   hints:['Chiediti: questa frase descrive come si gioca o come vivevano le persone?','Numeri esatti, turni e ordini servono a giocare.'],
   why:'Il gioco usa numeri inventati e regole semplici (turni, ordini, sacchi esatti) per far vedere i meccanismi. Rotazione, botteghe, mercati e fiere sono invece fatti storici.'},
  {id:'R3',short:'La catena spiegata a un compagno',type:'open',pattern:'aperta, valutata',lines:'8–10 righe',
   prompt:'Spiega a un compagno che non ha giocato come si passa dal villaggio dell’anno 1000 alla città. Scrivi la catena con parole tue (almeno quattro passi) e aggiungi un esempio della tua partita.'},
  {id:'T4.3',type:'synthesis',pattern:'sintesi da leggere',prompt:'Per ricordare',
   lines:[
    'Intorno all’anno 1000 quasi tutti vivono dei campi e producono quello che consumano: è l’economia di autosussistenza.',
    'Dopo il Mille i campi rendono di più: rotazione triennale, attrezzi di ferro, aratri più pesanti, mulini, nuove terre dissodate. Aiutano anche un clima più mite e meno invasioni.',
    'Più cibo vuol dire più persone e grano in più. Il grano in più si vende: rinascono mercati, fiere e monete.',
    'Non tutti devono più coltivare: nascono mestieri diversi e la società si divide in gruppi nuovi (artigiani, mercanti).',
    'Le città crescono di nuovo e chiedono di governarsi da sole: sono i comuni.',
    'La catena gira anche all’indietro: il commercio spinge a produrre di più, e quando i raccolti calano soffrono anche le città.'
   ]}
 ]}
];

const items=()=>stages.flatMap(st=>st.items.map(i=>({...i,stage:st.id})));
const find=id=>items().find(i=>i.id===id);
const OPEN=['R1','R2','R3'];
const isOpen=item=>item.type==='open';
const isClosed=item=>['p-growth','chain','choice','error','sort'].includes(item.type);
const isReading=item=>['diary','words','synthesis'].includes(item.type);

// Mescolamento stabile: stesso studente e stessa domanda danno sempre lo stesso ordine (anche dopo un ridisegno).
function hash(text){let x=2166136261;for(const c of String(text))x=Math.imul(x^c.codePointAt(0),16777619)>>>0;return x;}
function shuffle(list,key){
 const out=[...list];let x=hash(key)||1;
 for(let i=out.length-1;i>0;i--){x=Math.imul(x^x>>>15,2246822519)>>>0;x=(x^x>>>13)>>>0;const j=x%(i+1);[out[i],out[j]]=[out[j],out[i]];}
 return out;
}
// Tessere e carte non partono mai in un ordine che è già una soluzione.
function arrange(item,key){
 const ids=item.cards.map(c=>c.id);let order=shuffle(ids,key);
 for(let n=1;item.answers&&item.answers.some(a=>a.every((id,i)=>order[i]===id))&&n<20;n++)order=shuffle(ids,key+':'+n);
 return order;
}

// Diario: il villaggio alla fine di ogni capitolo (dalla cronologia della partita), con la riga di partenza dell'anno 1000.
function diary(history,initial,rankOf){
 const rows=[{id:'start',name:'Anno 1000',year:1000,people:initial.people,grain:initial.grain,coins:initial.coins,rank:rankOf?rankOf(initial):null}];
 for(const h of history){
  if(!h.chapter)continue;
  rows.push({id:h.chapter.id,name:CHAPTER_NAMES[h.chapter.id]??h.chapter.id,year:h.year,people:h.after.people,grain:h.after.grain,coins:h.after.coins,rank:h.rank,met:h.chapter.met});
 }
 return rows;
}
// Domanda personale: il capitolo con l'aumento di abitanti più grande (a parità il primo). Serve almeno tre capitoli finiti
// e un aumento vero; altrimenti la domanda non si fa (null).
function growth(rows,key){
 const steps=rows.slice(1).map((r,i)=>({id:r.id,name:r.name,from:rows[i].people,to:r.people,delta:r.people-rows[i].people}));
 if(steps.length<3)return null;
 const best=steps.reduce((a,b)=>b.delta>a.delta?b:a,steps[0]);
 if(best.delta<=0)return null;
 const others=shuffle(steps.filter(x=>x.id!==best.id),key+':others').slice(0,2);
 const options=shuffle([best,...others],key).map(x=>({id:x.id,text:x.name}));
 return {options,answer:best.id,why:'Nel capitolo «'+best.name+'» gli abitanti sono passati da '+best.from+' a '+best.to+': '+(best.delta>0?'+':'')+best.delta+'.'};
}
// Opzioni da mostrare, già mescolate: per le domande personali arrivano da growth().
function options(item,key,built){
 if(item.type==='p-growth')return built?built.options:[];
 return shuffle(item.options,key).map(o=>({id:o.id,text:o.text}));
}

// Correzione delle domande chiuse (formative): true se giusta.
function check(item,response,built){
 if(response===null||response===undefined)return false;
 if(item.type==='p-growth')return Boolean(built)&&response===built.answer;
 if(item.type==='choice')return response===item.answer;
 if(item.type==='chain')return Array.isArray(response)&&item.answers.some(a=>a.length===response.length&&a.every((id,i)=>response[i]===id));
 if(item.type==='sort')return item.cards.every(c=>response?.[c.id]===c.group);
 if(item.type==='error')return item.wrong===null?response?.segment===null:response?.segment===item.wrong&&response?.option===item.answer;
 return false;
}
// Primo aiuto: quello legato all'errore fatto, se c'è (FB-1); poi quello generale (FB-2).
function hint(item,response,attempt){
 const general=item.hints??[];
 if(attempt<=1){
  if(item.type==='choice'){const o=item.options.find(x=>x.id===response);if(o?.hint)return o.hint;}
  if(item.type==='error'&&response?.segment===item.wrong){const o=item.options.find(x=>x.id===response?.option);if(o?.hint)return o.hint;}
  if(item.type==='error'&&response&&response.segment!==item.wrong)return 'La parte sbagliata è un’altra. '+(general[0]??'');
  return general[0]??'';
 }
 return general[1]??general[0]??'';
}
// Testo leggibile della risposta (per il docente e per il CSV).
function describe(item,answer){
 if(answer===null||answer===undefined)return '';
 if(item.type==='open')return String(answer);
 if(item.type==='choice'||item.type==='p-growth'){const o=(item.options??[]).find(x=>x.id===answer);return o?o.text:CHAPTER_NAMES[answer]??String(answer);}
 if(item.type==='chain')return Array.isArray(answer)?answer.map(id=>item.cards.find(c=>c.id===id)?.text??id).join(' → '):'';
 if(item.type==='sort')return item.cards.map(c=>c.text+': '+(item.groups.find(g=>g.id===answer?.[c.id])?.text??'—')).join('; ');
 if(item.type==='error'){
  if(answer?.segment===null)return 'È tutto giusto';
  const o=item.options.find(x=>x.id===answer?.option);
  return '«'+(item.segments[answer?.segment]??'?')+'» → «'+(o?o.text:'?')+'»';
 }
 return JSON.stringify(answer);
}
// Domande che contano per «tappa completata»: chiuse risolte (anche con la soluzione) e aperte scritte.
function stageDone(stage,answers,skipped=[]){
 return stage.items.filter(i=>(isClosed(i)||isOpen(i))&&!skipped.includes(i.id)).every(i=>{const a=answers[i.id];return a&&(isOpen(i)?String(a.answer??'').trim():a.correct||a.solutionSeen);});
}
const GRID=[
 ['Concetti','0 assenti o sbagliati · 1 un concetto generico · 2 giusti, poco precisi · 3 giusti e usati al posto giusto'],
 ['Catena di cause','0 solo fatti in elenco · 1 un perché accennato · 2 un collegamento causa → conseguenza chiaro · 3 almeno tre passi collegati'],
 ['Esempi','0 nessun esempio · 1 un esempio vago · 2 un esempio concreto della partita · 3 esempi concreti e pertinenti']
];

return {stages,items,find,OPEN,GRID,CHAPTER_NAMES,isOpen,isClosed,isReading,hash,shuffle,arrange,diary,growth,options,check,hint,describe,stageDone};
});
