const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../economia.js'),G=require('../campi-game.js'),C=require('../cronaca.js');
const plans=[['convert','sell'],['buy'],['sell'],['tools','buy'],['tools','buy'],['safe']];
const d={sceneId:'rotazione',choiceId:'triennale',plan:{harvests:plans}};
test('stato dei sei raccolti e replay integrato coincidono, nessun raccolto supplementare',()=>{
 assert.equal(G,E.fieldCampaign);
 const end=G.replay(0,plans).model;
 assert.deepEqual(E.replay([d],0),end);
 assert.equal(end.year,6);assert.equal(end.stock,20);assert.equal(end.coins,72);
 assert.equal(E.assess(E.initial(0),'rotazione','biennale',d.plan).allowed,false);
 assert.equal(E.assess(E.initial(0),'rotazione','triennale',{harvests:plans.slice(1)}).allowed,false);
 assert.equal(E.assess(E.initial(0),'rotazione','triennale',{harvests:[['convert','tools'],...plans.slice(1)]}).allowed,false);
 assert.equal(E.assess(end,'rotazione','triennale',d.plan).allowed,false);
 assert.equal(E.replay([{sceneId:'rotazione',choiceId:'triennale',plan:{transition:true}}],0).year,1);
});
test('salvataggio di soli ordini, convalida e ripresa del piano',()=>{
 const raw={harvests:plans.slice(0,1),selected:['buy']};
 assert.deepEqual(E.restoreFieldDraft(0,JSON.parse(JSON.stringify(raw))),raw);
 assert.throws(()=>E.restoreFieldDraft(0,{harvests:[],selected:['convert','tools']}));
 assert.throws(()=>E.restoreFieldDraft(0,{harvests:plans,selected:['sell']}));
 assert.throws(()=>E.restoreFieldDraft(0,{harvests:plans,selected:['invented']}));
});
test('il modello originale continua fino a mercato, bottega, Comune e finale',()=>{
 const decisions=[d,{sceneId:'riserve',choiceId:'attrezzi'},{sceneId:'mercato',choiceId:'fiera'},{sceneId:'borgo',choiceId:'borgo'},{sceneId:'comune',choiceId:'patto'}];
 const states=E.timeline(decisions,0),end=E.replay(decisions,0);
 assert.equal(states.length,11);assert.deepEqual(states.at(-1),end);
 assert.equal(end.year,10);assert.equal(end.artisans,2);assert.equal(end.government,'agreement');assert.equal(end.ledger.goods,2);
 for(let i=1;i<states.length;i++){const a=states[i-1],b=states[i],l=b.ledger;assert.equal(a.stock+(l.purchased||0)+l.harvest,l.seed+l.tribute+l.food+l.sold+b.stock);}
 const result=C.ending(states,decisions);assert.equal(result.losses,0);assert.equal(result.achievements.find(x=>x.id==='food').earned,true);
 const failed={...d,choiceId:'biennale',plan:{harvests:Array.from({length:6},()=>[])}};
 const drought=E.timeline([failed],0);assert.ok(C.ending(drought,[]).losses>0);
});
