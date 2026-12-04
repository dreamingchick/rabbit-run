const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process'),{createRequire}=require('node:module');
const S=require('../bunny-run/dist/qa/approved-spec.js'),{Session}=require('../bunny-run/dist/qa/session.js'),old={exports:{}};
vm.runInNewContext(execFileSync('git',['show','b52bf984a33fcf3db73d78978440c86b91d19a6e:bunny-run/dist/qa/session.js'],{encoding:'utf8'}),{module:old,require:createRequire(path.resolve('bunny-run/dist/qa/session.js')),globalThis:{}});
class Store{constructor(id){this.data={equipped:id,skill:0,hearts:'0',firstClear:false};}snapshot(){return {...this.data};}begin(){}reward(id,key,n,stars=0,first=false){if(first)this.data.firstClear=true;return true;}finish(){}}
const result={scope:'500 seeds x 10 characters x old/new, no held attack, obstacle evasive autopilot through 8000m. Not human play or a balance target.',before:{runs:0,generated:0,collected:0,fieldCarrots:0,seconds:0,obstacles:0,monsters:0,hits:0},after:{runs:0,generated:0,collected:0,fieldCarrots:0,seconds:0,obstacles:0,monsters:0,hits:0},ground:0,air:0,goldenGround:0,goldenAir:0,noSafeSlot:0};
for(let seed=1;seed<=500;seed++)for(const character of S.characters)for(const [label,Type] of [['before',old.exports.Session],['after',Session]]){
 const s=new Type(new Store(character.id),seed,'impact'),r=s.world,out=result[label],spawn=s.spawnField;
 s.spawnField=function(){const n=this.carrots.length;spawn.call(this);const fresh=this.carrots.slice(n);out.generated+=fresh.length;if(label==='after')for(const c of fresh){result[c.pattern]++;if(c.golden)result[c.pattern==='ground'?'goldenGround':'goldenAir']++;}};
 while(r.distance<8000&&r.time<700&&s.mode!=='result'){s.step(1/30,true);if(s.mode==='clear')s.resume();}
 assert.equal(r.stage,17);out.runs++;out.collected+=s.collected.normal+s.collected.golden;out.fieldCarrots+=s.collected.normal*Math.round(5*character.carrot)+s.collected.golden*Math.round(25*character.carrot);out.seconds+=r.time;out.obstacles+=r.history.length;out.monsters+=r.monsterHistory.length;out.hits+=r.stats.hits;
 if(label==='after')result.noSafeSlot+=s.placementStats?.noSafeSlot||0;
}
for(const row of [result.before,result.after]){row.collectionRate=row.collected/row.generated;row.fieldCarrotsPerMinute=row.fieldCarrots/row.seconds*60;row.obstaclesPerRun=row.obstacles/row.runs;row.monstersPerRun=row.monsters/row.runs;}
result.groundRate=result.ground/(result.ground+result.air);result.goldenGroundRate=result.goldenGround/(result.goldenGround+result.goldenAir);assert(Math.abs(result.groundRate-.7)<.02);assert.equal(result.noSafeSlot,0);assert.equal(result.after.hits,0);
fs.writeFileSync('reports/item-placement-impact.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
