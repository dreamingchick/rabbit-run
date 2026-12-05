const fs=require('node:fs'),assert=require('node:assert/strict'),Spec=require('../bunny-run/dist/qa/approved-spec.js'),G=require('../bunny-run/dist/qa/growth/spec.js'),Save=require('../bunny-run/dist/qa/save-system.js'),{Session}=require('../bunny-run/dist/qa/session.js');
function make(character,seed,jump,speed=0){const d=Save.fresh();d.owned=Spec.characters.map(c=>c.id);d.equipped=character;d.growth={version:1,levels:{speed:5,jump:5},selected:{speed,jump}};const m=new Map([[Save.KEY,Save.pack(d)]]),store=new Save.Store({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)});return new Session(store,seed,'platform');}
let reached=0,notReached=0;for(const c of Spec.characters)for(let jump=0;jump<=5;jump++)for(const speed of [0,5]){
 const session=make(c.id,1,jump,speed),r=session.world;r.platforms=[{x:2000,w:900,h:150}];r.nextPlatformDistance=Infinity;r.nextSpawn=Infinity;r.nextMonster=Infinity;session.nextField=Infinity;let stood=false;
 for(let i=0;i<2400&&r.scroll<3100;i++){session.step(1/60,true);if(r.support)stood=true;}
 assert.equal(stood,jump>=G.platformLevel(c.jump),c.id+' jump '+jump+' speed '+speed);assert.equal(r.stats.hits,0);if(stood)reached++;else notReached++;
}
const report={seeds:500,characters:10,ground:0,air:0,high:0,golden:0,reached,notReached};for(let seed=1;seed<=500;seed++)for(const c of Spec.characters){const s=make(c.id,seed,5),r=s.world;r.platforms=[{x:1000,w:1500,h:150}];r.time=2;r.nextMonster=Infinity;s.spawnField();for(const a of s.carrots){report[a.pattern]++;if(a.minHeight){report.high++;assert.equal(a.pattern,'air');assert.equal(a.y,174);}if(a.golden)report.golden++;}}
report.groundRate=report.ground/(report.ground+report.air);assert(Math.abs(report.groundRate-.7)<.02);assert(report.high>0);
const pick=make('turtle',7,5),r=pick.world,p={x:0,w:3000,h:150};r.platforms=[p];r.nextPlatformDistance=Infinity;r.nextMonster=Infinity;r.nextSpawn=Infinity;pick.nextField=Infinity;r.y=149;r.vy=0;pick.carrots=[{id:'high',x:185,y:174,minHeight:150}];pick.step(1/60);assert.equal(pick.collected.normal,0);r.y=150;r.vy=0;r.support=p;pick.carrots[0].x=r.scroll+185;pick.step(1/60);assert.equal(pick.collected.normal,1);
// Exercise natural platform creation and field cadence, not only hand-inserted terrain.
report.natural={cases:0,platforms:0,empty:0,highCollected:0};
for(let seed=1;seed<=500;seed++)for(const c of Spec.characters){
 const jump=seed%2?G.platformLevel(c.jump):5,s=make(c.id,seed,jump,(seed-1)%6),r=s.world,seen=new Set();
 while(r.distance<1200&&s.mode!=='result'){
  s.step(1/30,true);if(s.mode==='clear')s.resume();
  for(const p of r.platforms)if(!seen.has(p.id)){seen.add(p.id);report.natural.platforms++;const carrots=s.carrots.filter(a=>a.minHeight===p.h&&a.x>=p.x+60&&a.x<=p.x+p.w-60);if(!carrots.length)report.natural.empty++;assert(carrots.length,'empty natural platform '+seed+'/'+c.id);}
 }
 report.natural.cases++;report.natural.highCollected+=(s.collectLog||[]).filter(e=>e.y===174).length;
}
assert(report.natural.platforms>5000);assert(report.natural.highCollected>5000);
// Late field candidates are placed within an approaching platform even past its tail.
const late=make('rabbit',42,3),lr=late.world;lr.scroll=1200;lr.platforms=[{x:1000,w:900,h:150}];lr.time=2;lr.nextMonster=Infinity;late.placementRng=()=>.9;late.spawnField();assert(late.carrots.length);assert(late.carrots.every(c=>c.x>=1484&&c.x<=1840&&c.minHeight===150));
fs.writeFileSync('reports/integrated-platforms.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
