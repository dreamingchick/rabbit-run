(function(root){'use strict';const node=typeof module!=='undefined'&&module.exports,S=node?require('./approved-spec.js'):root.PD1Spec,C=node?require('./combat-core.js'):root.PD1Combat,R=node?require('./runner-core.js'):root.PD1Runner;
 class Session{
  constructor(store,seed,id){this.store=store;this.id=id;const d=store.snapshot();store.begin(id);this.world=new C.Adventure(seed,d.equipped,d.skill,d.hearts,d.growth?.selected||{speed:0,jump:0});this.world.start();this.carrots=[];this.nextField=2;this.eventIndex=0;this.count=0;this.mode='playing';this.pending=null;this.error=null;this.summary=null;this.collected={normal:0,golden:0};this.world.onReward=(event,amount,stars)=>this.save(()=>store.reward(id,event,amount,stars));this.world.onHeart=()=>store.heart(id);const baseObstacle=this.world.canSpawnObstacle;this.world.canSpawnObstacle=()=>baseObstacle()&&!this.carrots.some(c=>Math.abs(c.x-(this.world.scroll+1076))<84&&c.y<92);this.world.fieldBlocked=()=>this.carrots.some(c=>c.x+24>this.world.scroll+180);const basePlatform=this.world.tryPlatform.bind(this.world);this.world.tryPlatform=()=>{const before=this.world.platforms.length;basePlatform();if(this.world.platforms.length>before)this.spawnHighCarrots(this.world.platforms.at(-1));};}
  save(operation,kind=null){try{operation();return true;}catch(e){this.error=e.message;this.pending=operation;this.pendingKind=kind;this.mode='save-error';this.world.pause();return false;}}
  retry(){if(!this.pending)return false;const p=this.pending;try{p();this.pending=null;this.error=null;if(this.pendingKind==='first-clear'){this.mode='clear';this.eventIndex++;}else this.mode=this.summary?'result':'paused';this.pendingKind=null;return true;}catch(e){this.error=e.message;return false;}}
  heart(){try{return this.world.useHeart();}catch(e){this.mode='save-error';this.error=e.message;this.pending=()=>{this.world.state='running';try{if(!this.world.useHeart())throw Error('하트 재시도 실패');}finally{this.world.pause();}};this.world.pause();return false;}}
  spawnHighCarrots(p){if(p.carrotsSpawned)return;p.carrotsSpawned=true;const r=this.world;this.highRng??=R.random((r.seed^0x68696768)>>>0);const patterns=Array(7).fill('ground').concat(Array(3).fill('air'));for(let i=patterns.length-1;i>0;i--){const j=Math.floor(this.highRng()*(i+1));[patterns[i],patterns[j]]=[patterns[j],patterns[i]];}const group=patterns.map((pattern,i)=>({id:'c'+(++this.count),x:p.x+90+i*(p.w-180)/9,y:p.h+(pattern==='ground'?24:96),golden:this.highRng()<.05,pattern,minHeight:p.h,surface:'high',platformId:p.id}));this.carrots.push(...group);this.highPlacementStats??={platforms:0,ground:0,air:0};this.highPlacementStats.platforms++;this.highPlacementStats.ground+=7;this.highPlacementStats.air+=3;}
  spawnField(){const r=this.world;if(r.time<this.nextField)return;this.nextField=r.time+3+r.rng()*2;if(r.monsters.some(m=>m.hp>0&&!m.combatEnded)||(r.time>=r.nextMonster&&r.time>=r.breathUntil))return;const n=2+Math.floor(r.rng()*3),roll=r.rng(),pattern=roll<.4?'ground':roll<.7?'arc':roll<.9?'air':'guide';const group=[];
   // Preserve V1.0.0's candidate gate and shared RNG consumption, including rejected groups.
   for(let i=0;i<n;i++){const x=r.scroll+1040+i*42,y=pattern==='ground'?24:pattern==='air'?96:pattern==='guide'?72:36+Math.sin((i+1)/(n+1)*Math.PI)*60;const golden=r.rng()<.05;if(r.obstacles.some(o=>Math.abs(o.x+o.w/2-x)<o.w/2+24&&y<o.h+24))return;group.push({id:'c'+(++this.count),x,y,golden,pattern});}
   this.placementRng??=R.random((r.seed^0x7030cafe)>>>0);
   this.placementStats??={groups:0,repositioned:0,noSafeSlot:0,ground:0,air:0};
   // A slot must accommodate either height before the independent per-item draw.
   // Move collectibles only; hazards, their clocks and safety predicates stay untouched.
   let shift=0;const blocked=()=>group.some(c=>r.obstacles.some(o=>Math.abs(o.x+o.w/2-(c.x+shift))<o.w/2+24));
   while(blocked()&&shift<R.PHYSICS.viewWidth)shift+=42;
   if(blocked()){this.placementStats.noSafeSlot++;return;}
   this.placementStats.groups++;if(shift)this.placementStats.repositioned++;
   for(const [i,c]of group.entries()){c.x+=shift;c.pattern=this.placementRng()<.7?'ground':'air';c.y=c.pattern==='ground'?24:96;this.placementStats[c.pattern]++;}
   this.carrots.push(...group);
  }
  step(dt,autopilot=false){if(this.mode!=='playing')return;const r=this.world;r.tick(dt,autopilot);if(r.state==='dead'){this.finish('사망');return;}if(this.mode==='save-error')return;
   for(;this.eventIndex<r.events.length;this.eventIndex++){const event=r.events[this.eventIndex];const gain=Math.round(50*r.character.carrot);if(!this.save(()=>this.store.reward(this.id,'stage:'+event.stage,gain,5)))return;if(event.stage===9&&!this.store.data.firstClear){if(!this.save(()=>this.store.reward(this.id,'first-clear',Math.round(500*r.character.carrot),0,true),'first-clear'))return;this.eventIndex++;this.mode='clear';r.pause();return;}}
   this.spawnField();for(const c of this.carrots){if(c.used)continue;const x=c.x-r.scroll;if(r.y>=(c.minHeight||0)-1e-7&&Math.abs(x-180)<24&&Math.abs(c.y-(r.y+24))<24){const amount=Math.round((c.golden?25:5)*r.character.carrot);if(!this.save(()=>this.store.reward(this.id,c.id,amount)))return;c.used=true;this.collected[c.golden?'golden':'normal']++;this.collectLog??=[];this.collectLog.push({type:'collect',x,y:c.y,golden:c.golden,time:r.time});}}
   this.carrots=this.carrots.filter(c=>!c.used&&c.x-r.scroll>=-24);
  }
  pause(){if(this.mode==='playing'){this.mode='paused';this.world.pause();this.world.held=false;}}
  resume(){if(this.mode==='paused'||this.mode==='clear'){this.mode='playing';this.world.resume();}}
  finish(reason){if(this.summary)return;const r=this.world;this.summary={reason,distance:r.distance,stage:r.stage,character:r.character.id,skill:r.skill,time:r.time,stats:JSON.parse(JSON.stringify(r.stats)),normal:this.collected.normal,golden:this.collected.golden,traits:{...r.traits},rules:'growth-v1',distanceBonus:Math.round(Math.floor(r.distance/3)*r.character.carrot)};r.state='dead';r.held=false;if(this.save(()=>this.store.finish(this.id,this.summary))!==false)this.mode='result';}
 }
const api={Session};if(node)module.exports=api;else root.PD1Session=api;
})(globalThis);
