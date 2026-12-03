(function(root){'use strict';
 const node=typeof module!=='undefined'&&module.exports,S=node?require('./approved-spec.js'):root.PD1Spec,R=node?require('./runner-core.js'):root.PD1Runner;
 const W=R.PHYSICS.W,X=R.PHYSICS.playerX;
 function damage(c,level,kind){const a=S.attack(level);return Math.round(a[kind]*c[kind]);}
 class Adventure extends R.Runner{
  constructor(seed,character,skill=0,hearts='0'){
   super(seed,character);this.skill=skill;this.hp=this.maxHP=this.character.hp;this.hearts=BigInt(hearts);this.heartVisible=this.hearts>0n;this.heartUses=0;this.heartAt=-Infinity;this.attackAt=-Infinity;this.invulnerableUntil=0;this.monsters=[];this.projectiles=[];this.battleLog=[];this.nextMonster=Infinity;this.monsterAfter=0;this.lastAttackEnd=-Infinity;this.monsterHistory=[];this.stageSeen=1;this.held=false;this.lastAttackRequested=false;this.stats={meleeHits:0,rangedHits:0,hits:0,obstacles:0,kills:{slime:0,zombie:0,poop:0},hearts:0};this.onReward=()=>true;this.onHeart=()=>true;
   this.canSpawnObstacle=()=>!this.monsters.some(m=>m.mode!=='passed')&&this.time>=this.lastAttackEnd+2&&!(this.stage>=2&&this.time>=this.nextMonster);
  }
  attack(kind='melee'){if(!['melee','ranged'].includes(kind)||this.state!=='running'||this.hp<=0||this.time-this.attackAt<this.character.cooldown-1e-8)return false;this.attackAt=this.time;
   const target=this.monsters.filter(m=>m.hp>0&&m.x>=X&&m.x-X<=1.5*W&&this.y<48).sort((a,b)=>a.x-b.x)[0];
   if(kind==='melee'){this.battleLog.push({type:'melee',time:this.time});if(target)this.hitMonster(target,'melee');}
   else {this.projectiles.push({x:X,y:this.y+24,created:this.time,from:X,used:false});this.battleLog.push({type:'ranged',time:this.time});}return true;
  }
  hitMonster(m,kind){if(m.hp<=0)return;const hit=damage(this.character,this.skill,kind);m.hp=Math.max(0,m.hp-hit);m.flashUntil=this.time+.15;this.battleLog.push({type:'monsterHit',id:m.id,monster:m.type,x:m.x,kind,hit,time:this.time});this.stats[kind+'Hits']++;if(m.hp===0){this.stats.kills[m.type]++;this.monsterAfter=this.time+2;this.onReward('kill:'+m.id,Math.round((15+5*(m.level-1))*this.character.carrot),0);this.battleLog.push({type:'kill',id:m.id,monster:m.type,x:m.x,time:this.time});}}
  hurt(base,source){if(this.state!=='running'||this.hp<=0||this.time<this.invulnerableUntil-1e-8)return false;const hit=Math.round(base*this.character.damage);this.hp=Math.max(0,this.hp-hit);this.invulnerableUntil=this.time+1.5;this.stats.hits++;this.battleLog.push({type:'hurt',hit,source,time:this.time});if(this.hp===0){this.state='dead';this.held=false;this.projectiles=[];}return true;}
  useHeart(){if(this.state!=='running'||this.hp<=0||this.hearts<=0n||this.heartUses>=2||this.time-this.heartAt<1-1e-8)return false;if(!this.onHeart())return false;this.hearts--;this.heartUses++;this.stats.hearts++;this.heartAt=this.time;this.maxHP+=this.character.heart;this.hp+=this.character.heart;return true;}
  tryMonster(){
   const info=S.stageInfo(this.stage);if(this.stage===1||this.time<this.safeUntil||this.time<this.monsterAfter||this.time<this.nextMonster||this.time<(this.obstacleRecoveryUntil||0)||this.fieldBlocked?.())return;
   // Runtime reservations: do not introduce a new actor into an unresolved hazard lane.
   if(this.monsters.some(m=>m.hp>0&&m.x+W>0)||this.obstacles.some(o=>o.x+o.w>this.scroll)){return;}
   let roll=this.rng()*100,index=0;while(index<2&&roll>=info.weights[index])roll-=info.weights[index++];const type=S.monsters[index];
   const m={id:'m'+(++this.id),type:type.id,level:info.monsterLevel,hp:120+15*(info.monsterLevel-1),maxHP:120+15*(info.monsterLevel-1),x:R.PHYSICS.viewWidth+W,mode:'approach',created:this.time,firstWindup:null,windupAt:null,nextWindup:Infinity,attackUntil:0,attackHit:false,period:type.period,telegraph:type.telegraph,approach:type.approach,base:type.damage+3*(info.monsterLevel-1)};
   this.monsters.push(m);this.monsterHistory.push(m);this.nextMonster=this.time+info.interval[0]+this.rng()*(info.interval[1]-info.interval[0]);
  }
  step(dt,autopilot){
   if(this.state!=='running')return;
   super.step(dt,autopilot);
   if(this.stage!==this.stageSeen){this.stageSeen=this.stage;const i=S.stageInfo(this.stage);if(i.interval)this.nextMonster=Math.min(this.nextMonster,this.time+i.interval[0]+this.rng()*(i.interval[1]-i.interval[0]));}
   for(const o of this.obstacles){if(o.arrival&&!o.safetySeen){o.safetySeen=true;this.obstacleRecoveryUntil=Math.max(this.obstacleRecoveryUntil||0,this.time+2*640*Math.sqrt(1.2)/1700+(o.grade===2?2.5:1.2));}if(o.hit&&!o.applied){o.applied=true;this.stats.obstacles++;this.hurt(o.damage,'obstacle:'+o.id);}}
   if(this.state!=='running')return;
   this.tryMonster();if(this.held)this.attack(this.heldKind||'melee');
   const scrollSpeed=R.PHYSICS.speed*this.scale;
   for(const m of this.monsters){
    if(m.hp<=0)continue;
    if(m.firstWindup!==null&&this.time-m.firstWindup>=4.5){m.mode='passed';}
    if(m.mode==='approach'){m.x-=scrollSpeed*m.approach*dt;if(m.x<=X+1.25*W&&m.x<=R.PHYSICS.viewWidth){m.mode='windup';m.firstWindup=this.time;m.windupAt=this.time;m.nextWindup=this.time+m.period;this.battleLog.push({type:'windup',id:m.id,time:this.time});}}
    else if(m.mode==='passed'){m.x-=scrollSpeed*m.approach*dt;}
    else {
     // At body contact the monster cannot walk through the player during engagement.
     // W stays skin-independent; windup relative approach is the approved 10%.
     m.x=Math.max(X+W,m.x-scrollSpeed*.1*dt);
     if(m.mode==='windup'&&this.time>=m.windupAt+m.telegraph){m.mode='active';m.attackUntil=m.windupAt+m.telegraph+.2;m.attackHit=false;this.lastAttackEnd=m.attackUntil;this.battleLog.push({type:'active',id:m.id,time:this.time});}
     if(m.mode==='active'){
      const inset=this.character.id==='mouse'?24*(1-.85):0;
      if(!m.attackHit&&m.x-X<=1.25*W&&this.y+inset<48){m.attackHit=true;this.hurt(m.base,m.type);}
      if(this.time>=m.attackUntil)m.mode='recover';
     }
     if(m.mode==='recover'&&this.time>=m.nextWindup&&this.time-m.firstWindup<4.5){m.mode='windup';m.windupAt=this.time;m.nextWindup=this.time+m.period;this.battleLog.push({type:'windup',id:m.id,time:this.time});}
    }
    if(autopilot&&m.mode==='windup'&&m.windupAt+m.telegraph-this.time<=.2&&this.y===0)this.jump();
   }
   for(const p of this.projectiles){if(p.used)continue;p.x+=16*W*dt;if(this.time-p.created>.5+1e-8||p.x-p.from>8*W+1e-8){p.used=true;continue;}const hits=this.monsters.filter(m=>m.hp>0&&m.x>=X&&Math.abs(p.x-m.x)<=24&&p.y>=0&&p.y<=48).sort((a,b)=>a.x-b.x);if(hits.length){this.hitMonster(hits[0],'ranged');p.used=true;}}
   this.projectiles=this.projectiles.filter(p=>!p.used);this.monsters=this.monsters.filter(m=>m.hp>0&&m.x+W>=0);
  }
 }
 const api={Adventure,damage};if(node)module.exports=api;else root.PD1Combat=api;
})(globalThis);
