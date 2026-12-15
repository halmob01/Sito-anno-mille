/* Anno Mille — fine capitolo: una domanda chiusa (pratica formativa, non valutata e non inviata al docente) e un ripasso
 * in tre punti. Prima la domanda, poi il ripasso: la risposta non si copia dal testo sullo schermo.
 * Fonte: solo ciò che il gioco ha mostrato nel capitolo (introduzione, notizie, descrizioni degli ordini e delle decisioni).
 * Ogni distrattore corrisponde a un errore tipico (campo `error`); le opzioni si mostrano mescolate (vedi `order`).
 * Revisione: docs/ANNO-MILLE-GIOCO.md, sezione «Fine capitolo». Da validare con il docente e in aula. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AnnoMilleRipasso=api;})(globalThis,function(){
'use strict';
const chapters={
 land:{
  pattern:'CO-3',
  question:'Perché con la rotazione triennale il villaggio raccoglie più grano che con la biennale?',
  options:[
   {id:'a',text:'Ogni anno si coltivano due parti dei campi su tre, non una su due.',feedback:'Giusto. Con la biennale ogni anno riposa metà dei campi; con la triennale riposa solo un terzo. Sulla stessa terra si semina di più.'},
   {id:'b',text:'Il terreno non riposa mai, così ogni campo si coltiva tutti gli anni.',error:'nessun riposo',feedback:'No: anche con la triennale una parte dei campi riposa ogni anno. Cambia quanta: un terzo invece della metà.'},
   {id:'c',text:'Si semina grano in tutti e tre i campi, così si raccoglie di più.',error:'tre campi di grano',feedback:'No: nei tre campi si alternano grano, legumi e riposo. Il vantaggio è che ogni anno si coltiva una parte più grande della terra.'}
  ],
  answer:'a',
  recap:[
   'Intorno all’anno 1000 quasi tutti vivevano dei campi: un raccolto scarso voleva dire fame.',
   'Con la rotazione triennale i campi si dividono in tre (grano, legumi, riposo) e ogni anno riposa solo un terzo della terra.',
   'Attrezzi di ferro e nuove terre dissodate fanno produrre di più, ma all’inizio costano lavoro e monete.'
  ]
 },
 surplus:{
  pattern:'CO-3',
  question:'Un villaggio raccoglie 120 sacchi di grano. Per sfamare tutti ne servono 80 e il signore ne prende 20. Quanto grano resta in più?',
  options:[
   {id:'a',text:'20 sacchi: si tolgono il cibo e il tributo.',feedback:'Giusto: 120 − 80 per mangiare − 20 di tributo = 20 sacchi. L’eccedenza è il grano che resta dopo il cibo e il tributo.'},
   {id:'b',text:'40 sacchi: si toglie solo il cibo per tutti.',error:'tributo dimenticato',feedback:'Hai tolto il cibo, ma non il tributo: anche i 20 sacchi del signore escono dal granaio. Restano 20 sacchi.'},
   {id:'c',text:'100 sacchi: si toglie solo il tributo al signore.',error:'consumo dimenticato',feedback:'Hai tolto solo il tributo: prima bisogna sfamare tutti, con 80 sacchi. Restano 20 sacchi.'}
  ],
  answer:'a',
  recap:[
   'Quando la terra rende di più, avanza grano: è l’eccedenza, ciò che resta dopo il cibo e il tributo.',
   'L’eccedenza si può conservare nel granaio, vendere oppure usare per sfamare più abitanti.',
   'Il mulino ad acqua usa la forza del fiume per macinare: più farina e meno fatica.'
  ]
 },
 fair:{
  pattern:'CO-3',
  question:'Perché la strada per la fiera fa guadagnare di più il villaggio?',
  options:[
   {id:'a',text:'Si raggiungono più compratori e il grano si vende meglio.',feedback:'Giusto: alla fiera arriva gente da molti posti. Il grano si vende a un prezzo migliore e arrivano mercanti.'},
   {id:'b',text:'Il signore smette di chiedere il tributo sul raccolto.',error:'commercio come libertà',feedback:'No: anche con il commercio il signore continua a chiedere il tributo. Nel gioco il tributo scende solo con la carta di libertà.'},
   {id:'c',text:'I campi vicini alla strada producono molto più grano di prima.',error:'strada come fertilità',feedback:'No: la strada non cambia quanto rende la terra. Cambia quanto si guadagna vendendo ciò che si produce.'}
  ],
  answer:'a',
  recap:[
   'Ponti e strade collegano il villaggio alle fiere: il grano si vende meglio e arrivano i mercanti.',
   'Con il commercio circolano più monete, che servono per costruire e per comprare ciò che manca.',
   'Le strade portano anche pericoli: bande armate e malattie viaggiano con i carri.'
  ]
 },
 borough:{
  pattern:'CO-3',
  question:'Nel borgo molti abitanti lasciano i campi e aprono una bottega. Perché il villaggio se lo può permettere?',
  options:[
   {id:'a',text:'Perché i campi producono più grano di quanto serve a chi coltiva.',feedback:'Giusto: se i campi danno un’eccedenza, alcune persone possono vivere di un mestiere e comprare il cibo con ciò che guadagnano.'},
   {id:'b',text:'Perché il signore paga gli artigiani al posto dei contadini rimasti.',error:'signore come datore di lavoro',feedback:'No: gli artigiani vivono vendendo ciò che fanno. Possono farlo perché i campi producono grano in più.'},
   {id:'c',text:'Perché gli artigiani portano dalle città il grano che mangiano.',error:'cibo da fuori',feedback:'No: il grano del borgo viene soprattutto dai suoi campi. Gli artigiani esistono perché i contadini producono più del necessario.'}
  ],
  answer:'a',
  recap:[
   'Con le eccedenze non tutti devono coltivare: nascono artigiani, come fabbri, tessitori e calzolai, e mercanti.',
   'Artigiani e mercanti portano monete, ma non producono grano: qualcuno deve ancora coltivare per tutti.',
   'Gli artigiani dello stesso mestiere si riuniscono in corporazioni, con regole proprie.'
  ]
 },
 town:{
  pattern:'CO-3',
  question:'Che cosa cambia quando la città ottiene dal signore la carta di libertà?',
  options:[
   {id:'a',text:'Il comune decide da sé, con un suo consiglio e leggi scritte.',feedback:'Giusto: con la carta di libertà il signore cede una parte del potere. Il comune ha un consiglio e scrive le sue leggi, gli statuti.'},
   {id:'b',text:'Il signore diventa capo del comune e abita nel palazzo.',error:'palazzo del signore',feedback:'No: il palazzo del comune è la sede del governo dei cittadini, non del signore.'},
   {id:'c',text:'Gli abitanti tornano a lavorare ogni giorno sulle terre del signore.',error:'libertà capovolta',feedback:'No: la carta di libertà dà più potere ai cittadini; non li riporta a lavorare per il signore.'}
  ],
  answer:'a',
  recap:[
   'Le città crescono e i cittadini vogliono decidere da soli: nasce il comune.',
   'Con la carta di libertà il signore cede una parte del potere; il comune ha un consiglio e scrive gli statuti.',
   'Mura, piazza e palazzo del comune mostrano la nuova forza della città.'
  ]
 }
};
// Ordine delle opzioni mostrato allo studente: fisso per partita e capitolo (non cambia ridisegnando), diverso fra capitoli.
function order(seed,chapterId){
 const ids=chapters[chapterId].options.map(o=>o.id);
 let x=(Number(seed)>>>0)^[...chapterId].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619),2166136261);
 for(let i=ids.length-1;i>0;i--){x=Math.imul(x^x>>>15,2246822519)>>>0;const j=x%(i+1);[ids[i],ids[j]]=[ids[j],ids[i]];}
 return ids;
}
return {chapters,order};
});
