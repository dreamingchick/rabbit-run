(function(root){'use strict';
 const S=typeof module!=='undefined'&&module.exports?require('./approved-spec.js'):root.PD1Spec;
 const PHYSICS=Object.freeze({speed:300,gravity:1700,impulse:640,pixelsPerMetre:18,W:48,playerX:180,viewWidth:960});
 function random(seed){let x=seed>>>0;return ()=>{x+=0x6D2B79F5;let t=x;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
 // Approved progression: probability applies when the candidate is generated.
 function largeObstacleChance(distance){return distance<500?0:distance<1000?.1:distance<1500?.2:1/3;}
 function obstacleGrade(distance,roll){const large=largeObstacleChance(distance);return roll<(1-large)/2?0:roll<1-large?1:2;}
 function playerHurtScale(character){return .9*(character.id==='mouse'?.85:1);}
 function playerHurtbox(character,y=0){const scale=playerHurtScale(character),inset=24*(1-scale);return {x:PHYSICS.playerX+7-24*scale,y:y+8+inset,w:48*scale,h:48*scale,inset};}
 class Runner{
  constructor(seed=1,character='rabbit'){this.rng=random(seed);this.seed=seed;this.character=S.characters.find(c=>c.id===character);if(!this.character)throw Error('character');this.time=0;this.distance=0;this.scroll=0;this.y=0;this.vy=0;this.stage=1;this.scale=1;this.from=1;this.target=1;this.transitionAt=0;this.safeUntil=3;this.nextSpawn=3;this.obstacles=[];this.history=[];this.events=[];this.id=0;this.lastWorldX=-Infinity;this.lastGrade=null;this.state='ready';this.collisions=0;this.jumps=0;this.landings=[];this.lastArrival=-Infinity;this.minimumGap=Infinity;}
  start(){this.state='running';}
  pause(){if(this.state==='running')this.state='paused';}
  resume(){if(this.state==='paused')this.state='running';}
  jump(){if(this.state!=='running'||this.y>1e-6)return false;this.vy=PHYSICS.impulse*Math.sqrt(this.character.jump);this.jumps++;return true;}
  planJump(){if(this.y>1e-6)return false;const o=this.obstacles.find(o=>!o.passed&&o.x+o.w>this.scroll+PHYSICS.playerX-17);return !!o&&o.x-this.scroll-(PHYSICS.playerX+31)<=PHYSICS.speed*this.scale*(o.grade===2?.15:.2);}
  attemptSpawn(){
   if(this.canSpawnObstacle&&!this.canSpawnObstacle()){this.nextSpawn=this.time+.2;return false;}
   // Only grade weighting changes; approved geometry, damage and safety stay intact.
   const grade=obstacleGrade(this.distance,this.rng()),shape=[[40,36],[48,46],[72,68]][grade];const candidate={id:++this.id,kind:this.rng()<.5?'rock':'stump',x:this.scroll+PHYSICS.viewWidth+80,w:shape[0],h:shape[1],hit:false,passed:false,created:this.time,grade,damage:[15,25,40][grade]};
   const maxFlight=2*PHYSICS.impulse*Math.sqrt(1.2)/PHYSICS.gravity;
   // Conservative bound covers future 135% scroll and the longest approved jump.
   const safeGap=PHYSICS.speed*1.35*(maxFlight+(this.lastGrade===2?2.5:.8))+72+PHYSICS.W;
   if(candidate.x-this.lastWorldX<safeGap){this.nextSpawn=this.time+.2;return false;}
   this.lastWorldX=candidate.x;this.lastGrade=candidate.grade;this.obstacles.push(candidate);this.history.push(candidate);this.nextSpawn=this.time+1.65+this.rng()*.65;return true;
  }
  tick(dt,autopilot=false){if(this.state!=='running')return;let remaining=dt;while(remaining>1e-10){const d=Math.min(remaining,1/60);this.step(d,autopilot);remaining-=d;}}
  step(dt,autopilot){
   if(autopilot&&this.planJump())this.jump();
   this.time+=dt;this.scale=this.from+(this.target-this.from)*Math.min(1,Math.max(0,this.time-this.transitionAt));
   const dx=PHYSICS.speed*this.scale*dt;this.scroll+=dx;this.distance=this.scroll/PHYSICS.pixelsPerMetre;
   const next=S.stage(this.distance);if(next>this.stage){for(let n=this.stage+1;n<=next;n++)this.events.push({type:'stage',stage:n,time:this.time});this.stage=next;this.from=this.scale;this.target=S.stageInfo(next).scale;this.transitionAt=this.time;this.safeUntil=this.time+3;}
   const previous=this.y;this.y+=this.vy*dt-.5*PHYSICS.gravity*dt*dt;this.vy-=PHYSICS.gravity*dt;if(this.y<=0){this.y=0;this.vy=0;if(previous>0)this.landings.push(this.time);}
   if(this.time>=this.nextSpawn&&this.time>=this.safeUntil)this.attemptSpawn();
   const shrink=playerHurtScale(this.character);
   const left=this.scroll+PHYSICS.playerX+7-24*shrink,right=this.scroll+PHYSICS.playerX+7+24*shrink;
   for(const o of this.obstacles){if(!o.arrival&&o.x<=right){o.arrival=this.time;const last=this.landings[this.landings.length-1];if(last!==undefined){o.gapAfterLanding=this.time-last;this.minimumGap=Math.min(this.minimumGap,o.gapAfterLanding);}}
    if(o.x+o.w>left&&o.x<right&&this.y+8+24*(1-shrink)<o.h&&!o.hit){o.hit=true;this.collisions++;}
    if(o.x+o.w<left)o.passed=true;
   }
   this.obstacles=this.obstacles.filter(o=>{if(o.x+o.w>=this.scroll)return true;o.removed={time:this.time,reason:'offscreen',scroll:this.scroll};return false;});
  }
 }
 const api={Runner,PHYSICS,random,largeObstacleChance,obstacleGrade,playerHurtScale,playerHurtbox};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PD1Runner=api;
})(globalThis);
