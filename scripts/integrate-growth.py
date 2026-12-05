from pathlib import Path
root=Path(__file__).resolve().parent.parent
def edit(file, before, after):
    p=root/file;s=p.read_text(encoding='utf-8')
    if before not in s:raise RuntimeError('Missing source anchor: '+file+' '+before[:60])
    p.write_text(s.replace(before,after,1),encoding='utf-8')
r='bunny-run/dist/qa/runner-core.js'
edit(r,"const PHYSICS=", "const G=typeof module!=='undefined'&&module.exports?require('./growth/spec.js'):root.BunnyGrowthSpec,T=typeof module!=='undefined'&&module.exports?require('../terrain.js'):root.BunnyTerrain;\n const PHYSICS=")
edit(r,"constructor(seed=1,character='rabbit'){", "constructor(seed=1,character='rabbit',traits=null){this.traits=traits?{speed:G.level(traits.speed),jump:G.level(traits.jump)}:null;this.platforms=[];this.nextPlatformDistance=80;this.platformRecoveryUntil=0;this.support=null;")
edit(r,"this.y>1e-6)return false;this.vy=PHYSICS.impulse*Math.sqrt(this.character.jump);", "this.y>1e-6&&!this.support)return false;this.vy=this.jumpImpulse();this.support=null;")
edit(r,"  planJump(){if(this.y>1e-6)return false;", "  jumpImpulse(){return this.traits?G.impulse(this.traits,this.character.jump):PHYSICS.impulse*Math.sqrt(this.character.jump);}\n  tryPlatform(){if(!this.traits||this.distance<this.nextPlatformDistance||this.platforms.length||this.time<this.platformRecoveryUntil||this.obstacles.some(o=>o.x+o.w>this.scroll)||this.canSpawnObstacle&&!this.canSpawnObstacle())return;this.platforms.push({id:'p'+(++this.id),x:this.scroll+960+Math.max(160,300*this.scale*.65),w:900,h:150});this.nextPlatformDistance=this.distance+200;}\n  planJump(){if(this.y>1e-6&&!this.support)return false;if(this.traits&&G.maxHeight(this.traits,this.character.jump)>=150){const v=this.jumpImpulse(),arrival=(v-Math.sqrt(v*v-2*1700*150))/1700;if(this.platforms.some(p=>p.x>this.scroll+180-12&&p.x-this.scroll-180<=300*this.scale*(arrival+.04)))return true;}")
edit(r,"if(this.canSpawnObstacle&&!this.canSpawnObstacle())", "if(this.platforms.some(p=>p.x+p.w>this.scroll)||this.time<this.platformRecoveryUntil||this.canSpawnObstacle&&!this.canSpawnObstacle())")
edit(r,"const maxFlight=2*PHYSICS.impulse*Math.sqrt(1.2)/PHYSICS.gravity;", "const maxFlight=2*PHYSICS.impulse*Math.sqrt(this.traits?1.8:1.2)/PHYSICS.gravity;")
edit(r,"const safeGap=PHYSICS.speed*1.35*", "const safeGap=(this.traits?470*(1+this.traits.speed*.1):PHYSICS.speed*1.35)*")
edit(r,"this.scale=this.from+(this.target-this.from)*Math.min(1,Math.max(0,this.time-this.transitionAt));", "this.scale=this.traits?G.speed(this.distance,this.traits)/300:this.from+(this.target-this.from)*Math.min(1,Math.max(0,this.time-this.transitionAt));")
old="const previous=this.y;this.y+=this.vy*dt-.5*PHYSICS.gravity*dt*dt;this.vy-=PHYSICS.gravity*dt;if(this.y<=0){this.y=0;this.vy=0;if(previous>0)this.landings.push(this.time);}"
new="this.tryPlatform();const hadPlatforms=this.platforms.length;this.platforms=this.platforms.filter(p=>p.x+p.w>=this.scroll);if(hadPlatforms&&!this.platforms.length)this.platformRecoveryUntil=this.time+2*this.jumpImpulse()/1700+.8;const moved=T.advance({y:this.y,vy:this.vy,support:this.support},dt,this.platforms,this.scroll+180);this.y=moved.y;this.vy=moved.vy;this.support=moved.support;if(moved.landed)this.landings.push(this.time);"
edit(r,old,new)
c='bunny-run/dist/qa/combat-core.js'
edit(c,"constructor(seed,character,skill=0,hearts='0'){", "constructor(seed,character,skill=0,hearts='0',traits=null){")
edit(c,"super(seed,character);", "super(seed,character,traits);")
edit(c,"if(this.stage===1||this.time<this.safeUntil", "if(this.platforms.length||this.time<this.platformRecoveryUntil||this.stage===1||this.time<this.safeUntil")
edit(c,"2*640*Math.sqrt(1.2)/1700", "2*640*Math.sqrt(this.traits?1.8:1.2)/1700")
s='bunny-run/dist/qa/session.js'
edit(s,"new C.Adventure(seed,d.equipped,d.skill,d.hearts)", "new C.Adventure(seed,d.equipped,d.skill,d.hearts,d.growth?.selected||{speed:0,jump:0})")
edit(s,"for(const c of group){c.x+=shift;c.pattern=this.placementRng()<.7?'ground':'air';c.y=c.pattern==='ground'?24:96;this.placementStats[c.pattern]++;}", "for(const [i,c]of group.entries()){c.x+=shift;c.pattern=this.placementRng()<.7?'ground':'air';c.y=c.pattern==='ground'?24:96;if(c.pattern==='air'&&r.traits&&r.jumpImpulse()**2/(2*1700)>=150){const p=r.platforms.find(p=>p.x+p.w>Math.max(c.x,p.x+60+i*52)+24);if(p){c.x=Math.max(c.x,p.x+60+i*52);c.y=174;c.minHeight=150;}}this.placementStats[c.pattern]++;}")
edit(s,"if(Math.abs(x-180)<24&&Math.abs(c.y-(r.y+24))<24)", "if(r.y>=(c.minHeight||0)-1e-7&&Math.abs(x-180)<24&&Math.abs(c.y-(r.y+24))<24)")
edit(s,"normal:this.collected.normal,golden:this.collected.golden", "normal:this.collected.normal,golden:this.collected.golden,traits:{...r.traits},rules:'growth-v1',distanceBonus:Math.round(Math.floor(r.distance/3)*r.character.carrot)")
# Main page loads the shared growth functions and landing solver before the runner.
h='bunny-run/dist/qa/review.html'
edit(h,'<script src="/qa/runner-core.js">','<script src="/qa/growth/spec.js"></script><script src="/terrain.js"></script><script src="/qa/runner-core.js">')
print('Integrated approved growth physics/platforms into current Session and Adventure. Legacy direct Runner calls retain prior speed rules.')
