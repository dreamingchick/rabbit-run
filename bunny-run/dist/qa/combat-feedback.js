(function(root){'use strict';
 const notes=[0,2,4,5,7,9,11,12];
 class Feedback{
  constructor(){this.battleIndex=0;this.collectIndex=0;this.events=[];this.chains={collect:{count:0,until:0},hit:{count:0,until:0}};this.lastHurt=-Infinity;}
  chain(kind,time){const c=this.chains[kind];c.count=time<=c.until?c.count+1:1;c.until=time+(kind==='hit'?1.5:5);return {count:c.count,pitch:notes[Math.min(notes.length-1,c.count-1)]};}
  sync(session,audio){const r=session.world,list=[...r.battleLog.slice(this.battleIndex),...(session.collectLog||[]).slice(this.collectIndex)].sort((a,b)=>a.time-b.time);this.battleIndex=r.battleLog.length;this.collectIndex=session.collectLog?.length||0;
   for(const e of list){if(e.type==='hurt'){this.lastHurt=e.time;for(const c of Object.values(this.chains))c.count=0;this.events.push({...e,fx:'hurt',x:180,y:r.y+24,power:1});continue;}if(e.type==='monsterHit'||e.type==='collect'){const kind=e.type==='collect'?'collect':'hit',c=this.chain(kind,e.time);this.events.push({...e,fx:kind,y:e.type==='collect'?e.y:24,power:Math.min(3,1+c.count/8)});audio?.play(e.type==='collect'?(e.golden?'golden':'carrot'):'monsterHit',e.monster,c.pitch);}}
   this.events=this.events.filter(e=>r.time-e.time<.75).slice(-32);
  }
  count(time){return Math.max(0,...Object.values(this.chains).map(c=>time<=c.until?c.count:0));}
  energy(world){const count=this.count(world.time),actors=world.monsters.filter(m=>m.hp>0&&m.mode!=='passed');if(this.inCombat&&!actors.length)this.visualRestUntil=world.time+2;this.inCombat=!!actors.length;return {combo:count,tension:actors.reduce((a,m)=>Math.max(a,m.mode==='windup'||m.mode==='active'?1:Math.max(0,1-(m.x-180)/850)),0),recovery:world.time<Math.max(world.breathUntil||0,this.visualRestUntil||0)};}
  playerOffset(time){const age=time-this.lastHurt;return age>=0&&age<.24?-18*Math.sin(Math.PI*age/.24):0;}
  shake(time){const age=time-this.lastHurt;if(age<0||age>=.18)return {x:0,y:0};const k=1-age/.18;return {x:Math.sin(age*173)*2.5*k,y:Math.cos(age*139)*1.5*k};}
  draw(ctx,time,ground){ctx.save();for(const e of this.events){const age=time-e.time;if(age<0||age>=.65)continue;const n=Math.min(28,Math.floor((e.fx==='hurt'?18:8)*e.power)),color=e.fx==='hurt'?'#d5b58c':e.fx==='hit'?'#fff1ba':e.golden?'#ffed83':'#ffcf7d';ctx.globalAlpha=Math.max(0,1-age/.65);ctx.fillStyle=color;for(let i=0;i<n;i++){const a=i*2.39996,speed=22+(i%5)*13,x=e.x+Math.cos(a)*age*speed,y=ground-e.y+Math.sin(a)*age*speed+55*age*age,size=(e.fx==='hurt'?3:2)+(i%2);ctx.save();ctx.translate(x,y);ctx.rotate(a+age*4);ctx.fillRect(-size/2,-size/2,size,size);ctx.restore();}if(e.fx==='hit'){ctx.strokeStyle='#fff3c5';ctx.lineWidth=2;ctx.beginPath();ctx.arc(e.x,ground-e.y,8+age*30,0,Math.PI*2);ctx.stroke();if(e.hit){ctx.fillStyle='#fffbe8';ctx.font='bold 17px system-ui';ctx.fillText('-'+e.hit,e.x,ground-e.y-24-age*24);}}}ctx.restore();}
 }
 const api={Feedback,notes};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PD1Feedback=api;
})(globalThis);
