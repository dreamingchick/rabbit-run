const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),E=require('../bunny-run/dist/qa/growth/economy.js'),T=require('../bunny-run/dist/terrain.js'),G=require('../bunny-run/dist/qa/growth/spec.js'),{random}=require('../bunny-run/dist/qa/runner-core.js');
const original=fs.readFileSync('bunny-run/dist/qa/growth/game.js','utf8');assert(!original.includes('__growthProbe'));
const injection=`globalThis.__growthProbe={beginRun,jump,pause,step,snapshot:()=>({state,distance,speed,y,vy,time,countdown,carrots,standing:!!standingOn,zones:zones.map(p=>({...p})),items:items.map(p=>({...p})),bx:rabbitX()}),start};`;
const at=original.lastIndexOf('})();');const source=original.slice(0,at)+injection+original.slice(at);
function make(seed,traits){const els=new Map(),ctx={setTransform(){}},atlas={naturalWidth:1536,complete:true,addEventListener(){}};
 const element=k=>{if(!els.has(k))els.set(k,{textContent:'',innerHTML:'',hidden:false,disabled:false,setAttribute(){},addEventListener(){},getContext:()=>ctx});return els.get(k)};
 const maths=Object.create(Math);maths.random=random(seed);let result=null;
 const sandbox={Math:maths,Date,URLSearchParams,performance:{now:()=>0},innerWidth:960,innerHeight:640,devicePixelRatio:1,requestAnimationFrame(){},addEventListener(){},localStorage:{getItem:()=>null,setItem(){}},document:{querySelector:element,addEventListener(){},activeElement:{blur(){}}},window:{BunnyTerrain:T,BunnyEconomy:E,BunnySprites:{atlas},BunnyShop:{selected:()=>({...traits}),update(){},reward(id,d,c){result={d,c};return {ok:true,earned:Math.floor(d/3)+c}}},arcadeQuiz:{request:fn=>fn()}}};sandbox.globalThis=sandbox;vm.runInNewContext(source,sandbox);return {p:sandbox.__growthProbe,result:()=>result,setSeed(n){maths.random=random(n);result=null;}};}
const report={seeds:Number(process.env.PD1_GROWTH_SEEDS||500),traitPairs:36,runs:0,distanceTarget:300,failures:[],scope:'Original growth rabbit runner; deterministic seeded real production step, all speed0..5 x jump0..5, automated obstacle/raised-path timing. Not character combat integration.',platformRuns:0};const began=Date.now(),contexts=new Map();
for(let seed=1;seed<=report.seeds;seed++)for(let speed=0;speed<=5;speed++)for(let jump=0;jump<=5;jump++){
 const key=speed+':'+jump;if(!contexts.has(key))contexts.set(key,make(seed,{speed,jump}));const current=contexts.get(key);current.setSeed(seed);const {p}=current;p.beginRun();let mounted=false;
 for(let frame=0;frame<4000;frame++){
  const s=p.snapshot();if(s.state==='over'||s.distance>=300)break;
  if(s.standing)mounted=true;
  if(s.y===0||s.standing){const obstacle=s.items.find(o=>o.kind!=='carrot'&&o.x+o.w>s.bx-17&&o.x>s.bx);const v=G.effects({speed,jump}).jumpImpulse,arrival=jump>=3?(v-Math.sqrt(v*v-2*1700*150))/1700:0;const platform=jump>=3&&s.zones.find(z=>z.x>s.bx-12&&z.x-s.bx<s.speed*(arrival+.04));if(obstacle&&obstacle.x-s.bx<s.speed*.21+31||platform)p.jump();}
  p.step(1/60);
 }
 const end=p.snapshot();report.runs++;if(mounted)report.platformRuns++;if(end.distance<300)report.failures.push({seed,speed,jump,distance:end.distance,state:end.state});if(seed%50===0&&speed===5&&jump===5)console.log('Growth seeds '+seed+'/'+report.seeds);
}
// Countdown/blur-style pause must not start or advance a run, then resumes remaining preparation.
{const {p}=make(1,{speed:0,jump:0});p.start();assert.equal(p.snapshot().state,'countdown');p.step(1);assert.equal(p.snapshot().distance,0);p.pause();const t=p.snapshot().countdown;p.step(2);assert.equal(p.snapshot().countdown,t);p.start();p.step(2);assert.equal(p.snapshot().state,'running');p.pause();const d=p.snapshot().distance;p.step(10);assert.equal(p.snapshot().distance,d);}
report.seconds=(Date.now()-began)/1000;fs.writeFileSync('reports/growth-seeds.json',JSON.stringify(report,null,2));console.log(JSON.stringify({...report,failures:report.failures.slice(0,8)}));if(report.failures.length)process.exitCode=1;
