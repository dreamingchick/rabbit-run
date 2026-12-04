const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createRequire}=require('node:module'),{execFileSync}=require('node:child_process');
const {Session}=require('../bunny-run/dist/qa/session.js'),S=require('../bunny-run/dist/qa/approved-spec.js');
const filename=path.resolve('bunny-run/dist/qa/session.js'),legacy={exports:{}};
vm.runInNewContext(execFileSync('git',['show','b52bf984a33fcf3db73d78978440c86b91d19a6e:bunny-run/dist/qa/session.js'],{encoding:'utf8'}),{module:legacy,require:createRequire(filename),globalThis:{}});
const Old=legacy.exports.Session;
class Store{constructor(id){this.data={equipped:id,skill:0,hearts:'0',firstClear:true};this.paid=new Set();this.amounts=[];}snapshot(){return {...this.data};}begin(){}reward(id,key,n){assert(!this.paid.has(key));this.paid.add(key);this.amounts.push(n);return true;}finish(){}}
const report={cases:0,ground:0,air:0,goldenGround:0,goldenAir:0,repositioned:0,noSafeSlot:0,mixedGroups:0,protectedFiles:[],characters:{}};
for(const file of ['runner-core.js','combat-core.js','approved-spec.js','save-system.js','app.js','combat-input.js','combat-feedback.js','review.html']){
 const before=execFileSync('git',['show','b52bf984a33fcf3db73d78978440c86b91d19a6e:bunny-run/dist/qa/'+file],{encoding:'utf8'});assert.equal(fs.readFileSync('bunny-run/dist/qa/'+file,'utf8').replaceAll('\r\n','\n').replace("String(r.hearts)+'개\\n남은 '+(2-r.heartUses)+'회'","String(r.hearts)+'개 / '+(2-r.heartUses)+'회'"),before.replaceAll('\r\n','\n'),file+' changed outside approved scope');report.protectedFiles.push(file);
}
for(let seed=1;seed<=500;seed++)for(const character of S.characters){
 const s=new Session(new Store(character.id),seed,'new'),o=new Old(new Store(character.id),seed,'old');let row=report.characters[character.id]??={ground:0,air:0};
 for(let k=0;k<30;k++){
  // Same candidate world with both clean and obstructed spawn slots.
  for(const a of [s,o]){a.world.time=3+k*6;a.world.scroll=k*1600;a.world.nextMonster=Infinity;a.world.obstacles=k%3===0?[{x:a.world.scroll+1040,w:72,h:68}]:k%3===1?[{x:a.world.scroll+1040,w:40,h:36}]:[];a.carrots=[];}
  s.spawnField();o.spawnField();assert.equal(s.nextField,o.nextField);assert.equal(s.count,o.count);assert.equal(s.world.rng(),o.world.rng(),'shared RNG drift');assert.deepEqual(Array.from(s.carrots,c=>c.golden),Array.from(o.carrots,c=>c.golden),'golden selection drift');
  if(s.carrots.some(c=>c.pattern==='ground')&&s.carrots.some(c=>c.pattern==='air'))report.mixedGroups++;
  for(const c of s.carrots){report[c.pattern]++;row[c.pattern]++;if(c.golden)report[c.pattern==='ground'?'goldenGround':'goldenAir']++;
   assert(c.x>=s.world.scroll+1040,'must spawn off-screen');assert(!s.world.obstacles.some(b=>Math.abs(b.x+b.w/2-c.x)<b.w/2+24));
   const groundReach=Math.abs(c.y-24)<24;assert.equal(groundReach,c.pattern==='ground');
   const maxY=640**2*character.jump/(2*1700);assert(c.y<maxY+48,'unreachable '+character.id);
  }
 }
 report.repositioned+=s.placementStats?.repositioned||0;report.noSafeSlot+=s.placementStats?.noSafeSlot||0;report.cases++;
 // Actual pickup condition and original reward formula with no jump input.
 for(const golden of [false,true]){const t=new Session(new Store(character.id),seed,'pickup');t.carrots=[{id:'manual',x:180+300/60,y:24,golden}];t.nextField=Infinity;t.world.nextSpawn=Infinity;t.world.nextMonster=Infinity;t.step(1/60);assert.equal(t.world.y,0);assert.equal(t.collected[golden?'golden':'normal'],1);assert.deepEqual(t.store.amounts,[Math.round((golden?25:5)*character.carrot)]);}
 if(seed===1)for(const scale of [1,1.35]){const t=new Session(new Store(character.id),seed,'air-pickup');t.nextField=Infinity;t.world.nextSpawn=Infinity;t.world.nextMonster=Infinity;t.world.scale=scale;t.world.from=scale;t.world.target=scale;t.world.jump();const velocity=640*Math.sqrt(character.jump),arrival=(velocity-Math.sqrt(velocity**2-2*1700*72))/1700;t.carrots=[{id:'air',x:180+300*scale*arrival,y:96,golden:false}];for(let frame=0;frame<80;frame++)t.step(1/120);assert.equal(t.collected.normal,1,'air pickup '+character.id+' speed '+scale);assert.equal(t.world.jumps,1);}
}
report.groundRate=report.ground/(report.ground+report.air);report.goldenGroundRate=report.goldenGround/(report.goldenGround+report.goldenAir);
assert(Math.abs(report.groundRate-.7)<.01);assert(Math.abs(report.goldenGroundRate-.7)<.03);assert(report.mixedGroups>0);assert(report.repositioned>0);assert.equal(report.noSafeSlot,0);
for(const row of Object.values(report.characters))assert(Math.abs(row.ground/(row.ground+row.air)-.7)<.02);
fs.writeFileSync('reports/item-placement-7030.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
