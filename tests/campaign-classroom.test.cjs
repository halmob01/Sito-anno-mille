const test=require('node:test'),assert=require('node:assert/strict'),C=require('../core/classroom.js');
function storage(){const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};}
test('identity persists before network acknowledgement; retry is idempotent',async()=>{
 const st=storage(),calls=[];let fail=true;
 const api={student:async(op,p)=>{calls.push({op,p});if(fail){fail=false;throw Error('offline');}return {ok:true,player:'p1',session:'s1',seed:42};}};
 const opts={api,storage:st,key:'identity',uuid:()=> 'secret'};
 let a=C.student(opts);await assert.rejects(a.join('ABCD-EF01-2345-6789','A'));assert.equal(a.read().registered,false);
 a=C.student(opts);await a.join('ABCDEF0123456789','A');assert.equal(a.read().registered,true);assert.equal(calls[0].p.secret,calls[1].p.secret);
 await assert.rejects(a.join('ABCDEF0123456789','B'));
 await a.publish({revision:1,cycle:1,score:10,status:'playing'});assert.equal(calls.at(-1).p.secret,'secret');
});
test('transport separates game/version and anonymous vs teacher capability',async()=>{
 const calls=[];const a=C.transport({request:async(...x)=>calls.push(x)},'neutral',3);
 await a.student('join',{code:'abc'});await a.teacher('jwt','list');
 assert.equal(calls[0][0],'/rest/v1/rpc/campaign_student');assert.equal(calls[0][1].body.p_game,'neutral');assert.equal(calls[0][1].body.p_version,3);
 assert.equal(calls[1][1].token,'jwt');assert.equal(calls[0][1].token,undefined);
});

test('ranking compares equal historical checkpoints and disambiguates homonyms',()=>{
 const rows=[{player:'a',alias:'Alex',cycle:1,score:400,status:'playing'},{player:'b',alias:'Alex',cycle:1,score:400,status:'playing'},{player:'c',alias:'C',cycle:2,score:300,status:'playing'},{player:'d',alias:'D',cycle:0,score:0,status:'joined'}];
 const r=C.rankRows(rows);assert.deepEqual(r.map(x=>x.rank),[1,1,1,null]);assert.notEqual(r[1].displayAlias,r[2].displayAlias);assert.equal(rows[0].rank,undefined);
});
