/* Reusable campaign session controller. Domain, storage, seed and rendering are injected. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.CampaignSession=api;})(globalThis,function(){
'use strict';
function create({game,storage,key,seed,validateDraft}){
 let state=game.initial(seed),draft={orders:[],policy:{}},warning=null;
 const clean=(s,d)=>validateDraft(s,d);
 try{const raw=storage?.getItem(key);if(raw){const saved=JSON.parse(raw);state=game.restore(saved.game);draft=clean(state,saved.draft);}}
 catch(_){warning='invalid-save';state=game.initial(seed);draft={orders:[],policy:{}};}
 function persist(){try{if(!storage)throw Error('Storage unavailable');storage.setItem(key,JSON.stringify({game:game.serialize(state),draft}));warning=null;}catch(_){warning='storage-failed';}}
 function setDraft(next){draft=clean(state,next);persist();}
 function commit(){state=game.commit(state,draft);draft={orders:[],policy:{}};persist();}
 function resume(choice){state=game.resume(state,choice);draft={orders:[],policy:{}};persist();}
 function reset(){state=game.initial(state.seed);draft={orders:[],policy:{}};persist();}
 return {read:()=>({state:structuredClone(state),draft:structuredClone(draft),warning}),setDraft,commit,resume,reset};
}
return {create};
});
