// Golden characterization of the public V1 economy, ref 784df120ca4d2482a1951ec780f8336547dfae2e.
// Keep the V1 compatibility path stable while the annual core evolves. These are model outputs,
// not historical quantities. No second implementation of the economy.
const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('../economia.js');
const A=require('../agricoltura.js');

const cases=[
 {choiceId:'biennale',plan:undefined,expected:{fields:2,year:1,people:42,stock:10,coins:0,harvest:60,transitionLoss:0}},
 {choiceId:'triennale',plan:undefined,expected:{fields:3,year:1,people:42,stock:30,coins:0,harvest:80,transitionLoss:0}},
 {choiceId:'triennale',plan:{transition:true},expected:{fields:3,year:1,people:40,stock:6,coins:0,harvest:56,transitionLoss:24}}
];
test('F02-01: legacy rotation golden outputs, ledger and immutable preview',()=>{
 for(const {choiceId,plan,expected} of cases){
  const before=E.initial(0),saved=structuredClone(before);
  const a=E.assess(before,'rotazione',choiceId,plan);
  assert.equal(a.allowed,true);
  const n=a.next,l=n.ledger;
  const {harvest,transitionLoss,...rest}=expected;
  for(const [key,value] of Object.entries(rest)) assert.equal(n[key],value,key);
  assert.equal(l.harvest,harvest);
  assert.equal(l.transitionLoss,transitionLoss);
  assert.equal(before.stock+l.harvest,l.seed+l.tribute+l.food+l.sold+n.stock);
  assert.deepEqual(before,saved);
  assert.deepEqual(E.replay([{sceneId:'rotazione',choiceId,...(plan?{plan}:{})}],0),n);
 }
});
test('F02-01: rotation cycle covers each crop once per field in three years',()=>{
 const cycles=[0,1,2].map(year=>A.rotation(3,year));
 for(let field=0;field<3;field++) assert.equal(new Set(cycles.map(row=>row[field])).size,3);
 assert.equal(A.harvest(12,2,10),60);
 assert.equal(A.harvest(12,3,10),80);
});
