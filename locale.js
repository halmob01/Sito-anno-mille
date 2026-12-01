/* One language preference, independent of game/quiz progress. */
(function(root,factory){const api=factory(typeof localStorage==='undefined'?null:localStorage);if(typeof module==='object')module.exports=api;else root.FeudoLocale=api;})(globalThis,function(storage){
'use strict';
const key='feudo-language';
function normalize(v){return v==='ar'?'ar':'it';}
function read(){try{return normalize(storage?.getItem(key)??storage?.getItem('feudo-quiz-language'));}catch(_){return 'it';}}
let current=read();
const get=()=>current;
const pick=(it,ar)=>current==='ar'?ar:it;
function apply(doc){doc.documentElement.lang=current;doc.documentElement.dir=current==='ar'?'rtl':'ltr';}
function set(value){current=normalize(value);try{storage?.setItem(key,current);}catch(_){}return current;}
function bind(button,doc,onChange){const refresh=()=>{apply(doc);button.textContent=pick('العربية','Italiano');button.lang=pick('ar','it');button.setAttribute('aria-label',pick('Passa alla lingua araba','التبديل إلى الإيطالية'));};refresh();button.addEventListener('click',()=>{set(pick('ar','it'));refresh();onChange?.(current);});return refresh;}
return {get,set,pick,apply,bind,normalize};
});