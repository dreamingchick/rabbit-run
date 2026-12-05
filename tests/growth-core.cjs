const assert=require('node:assert/strict'),fs=require('node:fs'),E=require('../bunny-run/dist/qa/growth/economy.js'),G=require('../bunny-run/dist/qa/growth/spec.js'),P=require('../bunny-run/dist/qa/growth/preview.js'),Save=require('../bunny-run/dist/qa/save-system.js'),T=require('../bunny-run/dist/terrain.js');
const map=new Map(),writes=[],storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>{writes.push(k);map.set(k,v)}};
const raw={coins:12500,levels:{speed:4,jump:3},selected:{speed:1,jump:3},lastRun:'legacy-run',migrationRefund:0};map.set('bunny-run-traits-v2',JSON.stringify(raw));
const profile=Save.fresh();profile.carrots='99999';profile.classic={raw:{'bunny-run-traits-v2':JSON.stringify(raw)},best:123,readOnly:true};map.set('pd1-bunnyrun:profile-v3',Save.pack(profile));
const original=new Map(map);const copy=P.legacyCopy(storage,Save.unpack);assert.equal(copy.source,'bunny-run-traits-v2');assert.equal(writes.length,0);P.writeCopy(storage,copy.data);assert(writes.every(k=>k===E.KEY));for(const [k,v]of original)assert.equal(map.get(k),v);
let store=E.createStore(storage);assert.deepEqual(store.snapshot().levels,raw.levels);assert.deepEqual(store.snapshot().selected,raw.selected);assert.equal(store.snapshot().coins,12500);assert.equal(store.snapshot().lastRun,null);
map.delete('bunny-run-traits-v2');assert.equal(P.legacyCopy(storage,Save.unpack).source,'pd1-bunnyrun:profile-v3 / classic.raw');
const bad={...raw,selected:{speed:5,jump:3}};assert.throws(()=>P.writeCopy(storage,bad));map.set('bunny-run-traits-v2','{broken');assert.throws(()=>P.legacyCopy(storage,Save.unpack));map.delete('bunny-run-traits-v2');
P.writeCopy(storage,{coins:62000,levels:{speed:0,jump:0},selected:{speed:0,jump:0},lastRun:null,migrationRefund:0});store=E.createStore(storage);
for(const k of ['speed','jump'])for(let i=0;i<5;i++){assert.equal(E.cost(i),G.cost(i));const r=store.upgrade(k);assert(r.ok);assert.equal(r.price,1000*2**i);}assert.equal(store.snapshot().coins,0);assert(!store.upgrade('speed').ok);assert.equal(G.cost(5),null);
assert(store.select('speed',0).ok);assert(store.select('jump',3).ok);assert(!store.select('jump',6).ok);assert(!store.select('jump',1.5).ok);assert.deepEqual(E.createStore(storage).snapshot().selected,{speed:0,jump:3});
assert.equal(store.reward('run-a',100.9,7).earned,40);assert.equal(store.reward('run-a',100.9,7).earned,0);
for(let speed=0;speed<=5;speed++)for(let jump=0;jump<=5;jump++){
 const e=E.effects({speed,jump});assert.deepEqual(e,G.effects({speed,jump}));assert.equal(G.speed(10000,{speed,jump}),470*(1+speed*.1));const maxY=e.jumpImpulse**2/(2*G.GRAVITY);assert.equal(maxY>=T.HIGH_PATH,jump>=3);
 let body={y:0,vy:e.jumpImpulse,support:null},landed=false;const platform={x:0,w:900,h:T.HIGH_PATH};for(let n=0;n<150;n++){body=T.advance(body,1/120,[platform],180);if(body.support){landed=true;break;}}assert.equal(landed,jump>=3);
}
const snapshot=store.snapshot();const blocked=E.createStore({getItem:k=>map.get(k)??null,setItem(){throw Error('quota')}});assert(!blocked.select('speed',1).ok);assert.deepEqual(store.snapshot(),snapshot);
assert.throws(()=>G.effects({speed:6,jump:0}));assert.throws(()=>G.speed(-1,{speed:0,jump:0}));
console.log('PASS: preserved legacy/source profiles; isolated preview copies; 10 upgrades total62000; prices/max/select/reload; reward once;36 effect combinations; all jump levels exact height/real platform landing; quota failure.');
