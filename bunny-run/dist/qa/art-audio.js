(function(root){'use strict';
 const palettes=[['#dcead3','#a8c78c','#789e58'],['#cfe1bf','#70985a','#4d783e'],['#e9d9e9','#a48aa8','#705f87'],['#fae7bd','#dbb77c','#b68b56'],['#e3eff4','#c1d7dd','#8baab3'],['#dedcf0','#a69fcb','#706e9e'],['#edc9b4','#bd8067','#774f47'],['#303c5a','#4e5d7c','#334357']];
 const emojis={rabbit:'🐰',mouse:'🐭',cat:'🐱',monkey:'🐵',pig:'🐷',dog:'🐶',crab:'🦀',turtle:'🐢',hamster:'🐹',guineaPig:'🐹'};
 function oval(ctx,x,y,rx,ry,color,angle=0){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2);ctx.fill();if(ctx.storyOutline){ctx.strokeStyle=ctx.storyOutline;ctx.lineWidth=1.25;ctx.stroke();}}
 // World-space repeats keep every layer continuous when the viewport changes.
 function polygon(ctx,points,color){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);ctx.closePath();ctx.fill();}
 function repeatScene(width,scroll,ratio,period,draw){const offset=((scroll*ratio)%period+period)%period;for(let x=-period-offset;x<width+period;x+=period)draw(x);}
 function cloud(ctx,x,y,size,color='#ffffff9c'){oval(ctx,x,y,size*1.1,size*.23,color);oval(ctx,x-size*.32,y-size*.16,size*.42,size*.3,color);oval(ctx,x+size*.25,y-size*.2,size*.5,size*.32,color);}
 function mushroom(ctx,x,y,h,color){ctx.fillStyle='#e9d9bb';ctx.beginPath();ctx.moveTo(x-h*.1,y);ctx.bezierCurveTo(x+h*.03,y-h*.3,x-h*.18,y-h*.56,x-h*.04,y-h*.8);ctx.lineTo(x+h*.08,y-h*.8);ctx.bezierCurveTo(x,y-h*.4,x+h*.24,y-h*.2,x+h*.15,y);ctx.fill();oval(ctx,x,y-h*.72,h*.46,h*.13,'#dbc8b6');ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x-h*.49,y-h*.75);ctx.bezierCurveTo(x-h*.35,y-h*1.16,x+h*.22,y-h*1.3,x+h*.5,y-h*.75);ctx.bezierCurveTo(x+h*.18,y-h*.65,x-h*.24,y-h*.65,x-h*.49,y-h*.75);ctx.fill();for(const [dx,dy,r]of [[-.21,-.85,.06],[.05,-.98,.075],[.26,-.81,.05]])oval(ctx,x+h*dx,y+h*dy,h*r,h*r*.55,'#f3e8d5');}
 function crystal(ctx,x,y,h,color){polygon(ctx,[[x,y-h],[x+h*.24,y-h*.7],[x+h*.18,y],[x-h*.2,y],[x-h*.25,y-h*.68]],color);polygon(ctx,[[x,y-h],[x,y],[x+h*.18,y],[x+h*.24,y-h*.7]],'#ffffff38');ctx.strokeStyle='#e8fafb73';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y-h+4);ctx.lineTo(x,y-5);ctx.stroke();}
 // Countryside primitives adapted from the user's Chacha 3.0.2 paintCountryside.
 // Baking blur at half resolution follows Chacha; four moving layers follow Bunny Run.
 const chachaColors=[
  {sky:['#b9d2cf','#f1e5c4'],far:'#b2bea0',mid:'#9cae83',near:'#819b76',soil:'#c4ba91',edge:'#6d8051'},
  {sky:['#b1c5b2','#dfe5c6'],far:'#a1b49b',mid:'#819f80',near:'#64876d',soil:'#b6b28e',edge:'#6d8051'},
  {sky:['#bdb3c9','#e4d8c9'],far:'#b8b2b8',mid:'#9ba594',near:'#889780',soil:'#c1b49d',edge:'#7e886c'},
  {sky:['#dfc68e','#f0d9aa'],far:'#cbb995',mid:'#bca97d',near:'#a29c77',soil:'#d5c49a',edge:'#ad9e74'},
  {sky:['#b9cfd4','#e8e9d6'],far:'#bccbcb',mid:'#a0b8bb',near:'#89a3a5',soil:'#ced6cf',edge:'#aabdb0'},
  {sky:['#626580','#a3adb5'],far:'#9499ac',mid:'#818b9e',near:'#768c93',soil:'#adb8b5',edge:'#8daaa5',dark:true},
  {sky:['#b885a1','#f1ac83'],far:'#b49b9c',mid:'#a18e82',near:'#8c8478',soil:'#c3b09a',edge:'#a39677'},
  {sky:['#24314c','#58647b'],far:'#78818a',mid:'#66756f',near:'#5c716a',soil:'#aab3aa',edge:'#738e80',dark:true}
 ];
 const sceneryCache=new Map();let sceneryHeight=0;
 function chachaHouse(ctx,x,y,snow=false){
  ctx.fillStyle='#d6c9a6';ctx.fillRect(x+115,y-85,70,45);
  polygon(ctx,[[x+105,y-83],[x+150,y-113],[x+195,y-83]],'#936f59');
  if(snow)polygon(ctx,[[x+105,y-83],[x+150,y-113],[x+195,y-83],[x+172,y-89],[x+151,y-104],[x+126,y-87]],'#e4e9db');
  ctx.fillStyle='#748379';ctx.fillRect(x+143,y-64,13,24);ctx.fillRect(x+123,y-70,11,12);
 }
 function chachaTree(ctx,x,y,color,pine=false){
  ctx.fillStyle='#8d9570';ctx.fillRect(x-4,y-42,8,42);
  if(pine){for(let i=0;i<3;i++)polygon(ctx,[[x,y-105+i*22],[x+29+i*6,y-58+i*22],[x-29-i*6,y-58+i*22]],color);}
  else oval(ctx,x,y-58,28,34,color);
 }
 function paintChachaLayer(ctx,height,index,layer){
  const p=chachaColors[index],g=height*.78;
  if(layer===0){
   if(index!==5)oval(ctx,555,Math.min(100,g*.22),index===7?38:25,index===7?38:25,p.dark?'#e9e8d7':'#fff0c3');
   repeatScene(720,0,1,720,x=>{
    if(index===4){polygon(ctx,[[x-30,g-65],[x+155,g-245],[x+330,g-70],[x+525,g-220],[x+755,g-65],[x+755,g+30],[x-30,g+30]],p.far);polygon(ctx,[[x+155,g-245],[x+100,g-191],[x+144,g-201],[x+170,g-186],[x+188,g-205],[x+209,g-190]],'#e4e9df');}
    else if(index===6){polygon(ctx,[[x-40,g],[x+150,g-220],[x+199,g-220],[x+385,g],[x+755,g]],p.far);polygon(ctx,[[x+139,g-205],[x+150,g-220],[x+199,g-220],[x+212,g-205]],'#d4a18e');cloud(ctx,x+176,g-245,38,'#d4b9b17d');}
    else {oval(ctx,x+120,g-88,260,Math.min(180,g*.28),p.far);oval(ctx,x+480,g-93,270,Math.min(170,g*.26),p.far);}
    if(index===5){for(let i=0;i<5;i++)polygon(ctx,[[x+i*155-30,0],[x+i*155+50,75+(i%2)*25],[x+i*155+135,0]],'#52556f');}
    if(index===7)for(let i=0;i<9;i++)oval(ctx,x+(i*131)%720,24+(i*43)%Math.max(40,g*.42),1.5,1.5,'#dedeca99');
   });return;
  }
  if(layer===1){repeatScene(720,0,1,720,x=>{
   oval(ctx,x+130,g-42,280,Math.min(130,g*.23),p.mid);oval(ctx,x+490,g-44,270,Math.min(140,g*.22),p.mid);
   if(index===1||index===7)for(let i=0;i<5;i++)chachaTree(ctx,x+40+i*150,g-54,p.mid);
   if(index===2){mushroom(ctx,x+150,g-47,95,'#b39ca6');mushroom(ctx,x+540,g-46,123,'#ad9bad');}
   if(index===5){crystal(ctx,x+150,g-43,98,'#9fa9c3');crystal(ctx,x+490,g-43,119,'#a4b6c1');}
  });return;}
  repeatScene(720,0,1,720,x=>{
   const y=g-10;
   if(index===0){chachaHouse(ctx,x-40,y);chachaTree(ctx,x+350,y-22,'#819b76');chachaHouse(ctx,x+390,y-12);}
   if(index===1){chachaHouse(ctx,x+10,y-12);for(let i=0;i<5;i++)chachaTree(ctx,x+290+i*86,y-24+(i%2)*9,p.near);}
   if(index===2){mushroom(ctx,x+125,y-23,91,'#bd9996');mushroom(ctx,x+520,y-26,126,'#a699ac');mushroom(ctx,x+590,y-22,57,'#c4b39e');}
   if(index===3){polygon(ctx,[[x+120,y-23],[x+132,y-99],[x+175,y-104],[x+196,y-23]],'#bbaa8a');ctx.strokeStyle='#8d9c7d';ctx.lineWidth=9;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x+470,y-25);ctx.lineTo(x+470,y-90);ctx.moveTo(x+470,y-52);ctx.lineTo(x+451,y-52);ctx.lineTo(x+451,y-67);ctx.moveTo(x+470,y-63);ctx.lineTo(x+487,y-63);ctx.lineTo(x+487,y-79);ctx.stroke();}
   if(index===4){chachaHouse(ctx,x-20,y,true);for(let i=0;i<3;i++){const xx=x+380+i*110;chachaTree(ctx,xx,y-26,p.near,true);polygon(ctx,[[xx,y-131],[xx+19,y-100],[xx-4,y-104],[xx-19,y-100]],'#e6eadf');}}
   if(index===5){crystal(ctx,x+128,y-26,112,'#a4bbc0');crystal(ctx,x+165,y-26,62,'#b1b7cf');crystal(ctx,x+530,y-24,137,'#a3acc7');crystal(ctx,x+576,y-24,79,'#a0c6c0');}
   if(index===6){polygon(ctx,[[x+130,y-26],[x+144,y-92],[x+178,y-105],[x+203,y-26]],'#9d9185');polygon(ctx,[[x+520,y-25],[x+537,y-113],[x+568,y-107],[x+590,y-25]],'#a79788');}
   if(index===7){for(let i=0;i<4;i++)chachaTree(ctx,x+90+i*160,y-26,p.near);for(let i=0;i<7;i++)oval(ctx,x+200+i*27,y-31-(i%2)*7,3,4,'#b7c5a1');}
  });
 }
 function sceneryTile(height,index,layer){
  if(typeof document==='undefined')return null;
  if(sceneryHeight!==height){sceneryCache.clear();sceneryHeight=height;}
  const key=index+':'+layer;if(sceneryCache.has(key))return sceneryCache.get(key);
  const tile=document.createElement('canvas'),pad=128,ratio=.5;tile.width=(720+pad*2)*ratio;tile.height=Math.ceil(height*ratio);
  const c=tile.getContext('2d');if(!c)return null;c.scale(ratio,ratio);c.translate(pad,0);c.filter='blur(4px)';paintChachaLayer(c,height,index,layer);sceneryCache.set(key,tile);return tile;
 }
 function background(ctx,width,height,scroll,stage,alpha=1){
  const index=((stage-1)%8+8)%8,p=chachaColors[index],ground=height*.78;
  ctx.save();ctx.globalAlpha=alpha;ctx.beginPath();ctx.rect(0,0,width,height);ctx.clip();
  const sky=ctx.createLinearGradient(0,0,0,ground);sky.addColorStop(0,p.sky[0]);sky.addColorStop(1,p.sky[1]);ctx.fillStyle=sky;ctx.fillRect(0,0,width,height);
  for(let layer=0;layer<3;layer++){
   const tile=sceneryTile(height,index,layer),speed=[.1,.3,.6][layer];
   repeatScene(width,scroll,speed,720,x=>{if(tile)ctx.drawImage(tile,64,0,360,tile.height,x,0,720,height);else {ctx.save();ctx.translate(x,0);paintChachaLayer(ctx,height,index,layer);ctx.restore();}});
  }
  // Original Chacha haze and low-contrast country road; actors are drawn afterwards.
  ctx.fillStyle=p.dark?'#8490a015':'#eee8cd35';ctx.fillRect(0,0,width,ground);
  ctx.fillStyle=p.soil;ctx.fillRect(0,ground,width,height-ground);ctx.fillStyle=p.edge;ctx.fillRect(0,ground,width,3);
  repeatScene(width,scroll,1,80,x=>{ctx.fillStyle=p.dark?'#819182':'#9e946e';ctx.fillRect(x,ground+24,31,2);ctx.fillRect(x+33,ground+45,17,1);});
  // Prepare the next stage once; no bitmap/network load is needed during the fade.
  for(let layer=0;layer<3;layer++)sceneryTile(height,(index+1)%8,layer);
  ctx.restore();return ground;
 }
 // Original A rabbit artwork, source rectangles and six-step run sequence.
 const rabbitFrames=[[68,36,268,268],[412,24,306,278],[800,20,302,230],[1200,76,284,228],[54,371,268,280],[452,361,254,222],[836,369,248,226],[1206,415,264,218],[72,703,246,290],[450,703,244,290],[828,703,234,290],[1172,713,314,280]];
 const rabbitRun=[0,1,2,2,3,0],rabbitAtlas=typeof Image!=='undefined'?new Image():null;
 if(rabbitAtlas)rabbitAtlas.src='/assets/bunny-a-atlas.png';
 const mouseFrames=[[18,68,339,228],[388,47,352,241],[777,35,353,212],[1162,77,354,220],[21,387,332,265],[404,375,324,206],[784,374,316,220],[1164,416,326,216],[43,722,293,266],[429,722,285,266],[788,725,302,264],[1187,722,280,266]],mouseAtlas=typeof Image!=='undefined'?new Image():null;
 if(mouseAtlas)mouseAtlas.src='/assets/mouseBase-illustrated-v1.webp';
 function rabbitFrame(phase,time,o={}){if(o.dead||o.hurt)return 11;if(o.heart)return 9;if(o.celebrate)return 10;if(o.attack)return o.skin==='mouse'&&o.attackKind!=='ranged'?10:o.attackKind==='ranged'?6:4;if(phase==='jump'||o.motionY>0){if(o.takeoff>0)return 4;return o.motionVY< -90?6:5;}if(o.landing>0)return 7;if(phase!=='running')return time%4.6>4.4?9:8;return rabbitRun[Math.floor(time*13)%rabbitRun.length];}
 function originalRabbit(ctx,x,bottom,phase,time,o={}){
  const atlas=o.skin==='mouse'?mouseAtlas:rabbitAtlas,frames=o.skin==='mouse'?mouseFrames:rabbitFrames;
  if(!atlas?.complete||!atlas.naturalWidth)return false;
  const index=rabbitFrame(phase,time,o),[sx,sy,sw,sh]=frames[index],air=index===2?9:0;
  ctx.save();oval(ctx,x,bottom+(o.motionY||0)+3,Math.max(14,32-(o.motionY||0)*.06),6,'#36573822');ctx.translate(x+5,bottom-air);
  if(o.hurt)ctx.globalAlpha=Math.sin(time*45)>0?.35:1;
  if(index===8||index===9)ctx.scale(1,1+Math.sin(time*3)*.012);
  if(o.landing>0){const amount=Math.sin((1-o.landing/.16)*Math.PI);ctx.scale(1+amount*.075,1-amount*.08);}
  if(o.dead)ctx.rotate(-Math.min(1,time)*.12);
  if(o.attack&&o.attackKind!=='ranged')ctx.rotate(.08);
  ctx.drawImage(atlas,sx,sy,sw,sh,-sw*.35*(o.skin==='mouse'?.62:.5),-sh*.35,sw*.35,sh*.35);ctx.restore();
  ctx.save();if(o.heart){oval(ctx,x,bottom-45,46,52,'#ffe4aa38');ctx.fillStyle='#cf727c';ctx.font='24px system-ui';ctx.fillText('♥',x-8,bottom-117);}
  if(o.attack&&o.attackKind!=='ranged'){ctx.strokeStyle='#fff1aa';ctx.lineWidth=5;ctx.beginPath();ctx.arc(x+35,bottom-40,27,-1.1,1.1);ctx.stroke();}
  if(o.celebrate){ctx.fillStyle='#fff0af';for(let i=0;i<3;i++){const px=x+(i-1)*25,py=bottom-118-Math.sin(time*6+i)*5;polygon(ctx,[[px,py-5],[px+3,py],[px,py+5],[px-3,py]],'#fff0af');}}
  ctx.restore();return true;
 }
 const skinAtlases=typeof require==='function'?require('./skin-atlases.js'):(root.PD1SkinAtlases||{}),skinImages={};
 const fullActions={idle:[0,1,2,3],run:[4,5,6,7,8,9],jump:[10,11,12,13],melee:[14,15,16,17],ranged:[18,19,20,21],hurt:[22,23],heart:[24,25,26,27],death:[28,29,30,31],celebrate:[33,34,35,34]};
 const extraActions={melee:[0,1,2,3],ranged:[4,5,6,7],hurt:[8,9],heart:[10,11,12,13],death:[14,15,16,17],celebrate:[18,19,18,19]};
 function skinImage(id){const entry=skinAtlases[id];if(!entry||typeof Image==='undefined')return null;if(!skinImages[id]){const image=new Image();image.src=entry.src;skinImages[id]=image;}return skinImages[id];}
 function prepareSkin(id){const images=id==='rabbit'?[rabbitAtlas,skinImage('rabbitCombat')]:id==='mouse'?[mouseAtlas,skinImage('mouseCombat')]:[skinImage(id)];return images.every(i=>i&&i.complete&&i.naturalWidth);}
 function characterAction(phase,o={}){if(o.dead)return 'death';if(o.hurt&&(o.hurtAge??0)<.22)return 'hurt';if(o.heart)return 'heart';if(o.attack)return o.attackKind==='ranged'?'ranged':'melee';if(o.celebrate)return 'celebrate';if(phase==='jump'||o.motionY>0)return 'jump';return phase==='running'?'run':'idle';}
 function character(ctx,id,x,bottom,phase,time,o={}){
  const action=characterAction(phase,o),legacy=id==='rabbit'||id==='mouse',special=!['idle','run','jump'].includes(action),key=legacy?id+'Combat':id,entry=skinAtlases[key],image=skinImage(key);
  if(legacy&&(!special||!entry||!image?.complete||!image.naturalWidth)){originalRabbit(ctx,x,bottom,phase,time,{...o,skin:id,attack:false,hurt:false,heart:false,dead:false,celebrate:false});return;}
  if(!entry||!image?.complete||!image.naturalWidth)return;
  const frames=(legacy?extraActions:fullActions)[action];let progress;
  if(action==='run')progress=(time*12)%frames.length;
  else if(action==='idle')progress=(time*2)%frames.length;
  else if(action==='jump')progress=(o.jumpProgress??(time%1))*frames.length;
  else{const duration={melee:.2,ranged:.2,hurt:.22,heart:.65,death:1,celebrate:.7}[action],age=action==='death'?time:action==='heart'?o.heartAge:action==='hurt'?o.hurtAge:(action==='melee'||action==='ranged')?o.attackAge:undefined;progress=(age===undefined?(time%duration):Math.min(duration,age))/duration*frames.length;}
  let slot=Math.min(frames.length-1,Math.max(0,Math.floor(progress)));
  // Simulation attacks resolve immediately, so gameplay starts on the strike/release key.
  if(o.attackAge!==undefined&&(action==='melee'||action==='ranged'))slot=Math.min(3,slot+1);
  const index=frames[slot],[sx,sy,sw,sh]=entry.frames[index],u=entry.unit;
  ctx.save();oval(ctx,x,bottom+(o.motionY||0)+3,Math.max(14,32-(o.motionY||0)*.06),6,'#36573822');if(o.heart)oval(ctx,x,bottom-40,44,48,'#ffe5ab38');if(o.hurt)ctx.globalAlpha=Math.sin(time*45)>0?.35:1;
  ctx.drawImage(image,sx,sy,sw,sh,x-sw*u*entry.anchor,bottom-sh*u,sw*u,sh*u);ctx.restore();
  if(o.heart){ctx.save();ctx.fillStyle='#cf727c';ctx.font='24px system-ui';ctx.fillText('♥',x-8,bottom-118);ctx.restore();}
 }
 const actionFrames={idle:4,run:6,jump:4,melee:4,ranged:4,hurt:2,heart:4,death:4,celebrate:4};
 const sfxNames=['jump','land','melee','ranged','monsterHit','playerHurt','obstacle','heart','death','slime','zombie','poop','telegraph','kill','carrot','golden','star','buyCharacter','equip','upgrade','buyHeart','insufficient','button','quizCorrect','quizWrong','countdown','start','stage','clear','record'];
 class Audio{
  constructor(){this.settings={sound:false,bgm:.4,sfx:.7};this.ctx=null;this.voices=[];this.music=null;this.timer=null;this.theme=-1;this.energy={combo:0,tension:0,recovery:false};}
  configure(s){this.settings=s;if(this.music&&this.timer&&this.ctx&&s.sound)this.music.gain.gain.setTargetAtTime(.06*s.bgm,this.ctx.currentTime,.03);if(!s.sound){this.pause();return;}try{this.ctx??=new(window.AudioContext||window.webkitAudioContext)();this.ctx.resume();}catch{}}
  play(name,target,pitch=null){if(!this.settings.sound||!this.ctx)return;const index=sfxNames.indexOf(name);if(index<0)return;const priority=['death','clear','telegraph'].includes(name)?3:['playerHurt','obstacle','heart'].includes(name)?2:['melee','ranged','monsterHit','kill','golden'].includes(name)?1:0,now=this.ctx.currentTime;this.voices=this.voices.filter(v=>v.until>now);if(name==='carrot'&&pitch===null&&this.voices.some(v=>v.name===name))return;if(this.voices.length>=6){this.voices.sort((a,b)=>a.priority-b.priority);if(this.voices[0].priority>priority)return;const v=this.voices.shift();try{v.osc.stop();}catch{}}
   const osc=this.ctx.createOscillator(),gain=this.ctx.createGain(),duration=name==='death'?.55:.14,tonal=pitch!==null&&['carrot','golden','monsterHit'].includes(name),hz=tonal?523.25*Math.pow(2,Math.min(12,Math.max(0,pitch))/12):150+index*29+(target==='zombie'?37:target==='poop'?74:0);osc.type=['melee','obstacle','poop'].includes(name)?'triangle':'sine';osc.frequency.setValueAtTime(hz,now);osc.frequency.exponentialRampToValueAtTime(tonal?hz*1.015:name==='death'?80:260+index*25,now+duration);gain.gain.setValueAtTime(.08*this.settings.sfx,now);gain.gain.exponentialRampToValueAtTime(.001,now+duration);osc.connect(gain);gain.connect(this.ctx.destination);osc.start();osc.stop(now+duration);this.voices.push({name,osc,priority,until:now+duration});
  }
  setEnergy(value){this.energy={combo:Math.max(0,value.combo||0),tension:Math.min(1,Math.max(0,value.tension||0)),recovery:!!value.recovery};if(this.music&&this.timer&&this.ctx&&this.settings.sound)this.music.gain.gain.setTargetAtTime(.06*this.settings.bgm*(this.energy.recovery?.3:1+this.energy.tension*.2),this.ctx.currentTime,.12);}
  drum(at,kind,gain,strength){const o=this.ctx.createOscillator(),g=this.ctx.createGain(),duration=kind==='hat'?.035:.14;o.type=kind==='kick'?'sine':kind==='hat'?'square':'triangle';o.frequency.setValueAtTime(kind==='kick'?125:kind==='hat'?4300:210,at);o.frequency.exponentialRampToValueAtTime(kind==='kick'?42:kind==='hat'?2500:110,at+duration);g.gain.setValueAtTime(Math.max(.001,strength*(kind==='hat'?.16:1)),at);g.gain.exponentialRampToValueAtTime(.001,at+duration);o.connect(g);g.connect(gain);o.start(at);o.stop(at+duration);}
  bgm(theme){if(!this.settings.sound||!this.ctx)return;const key=theme==='main'?8:(theme-1)%8;if(this.theme===key&&this.timer)return;this.theme=key;if(key===8)this.energy={combo:0,tension:0,recovery:false};const old=this.music,now=this.ctx.currentTime;if(old){old.gain.gain.cancelScheduledValues(now);old.gain.gain.setValueAtTime(old.gain.gain.value,now);old.gain.gain.linearRampToValueAtTime(0,now+1);}if(this.timer)clearInterval(this.timer);const gain=this.ctx.createGain();gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.06*this.settings.bgm,now+1);gain.connect(this.ctx.destination);this.music={gain};const bpm=[90,100,110,115,105,120,135,140,90][key],notes=[0,4,7,11,9,7,4,2,0,7,12,11,7,4,2,0];let note=0,next=now;this.timer=setInterval(()=>{if(!this.ctx||this.ctx.state!=='running')return;while(next<this.ctx.currentTime+.15){const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=['sine','triangle','sine','triangle','sine','sine','triangle','triangle','sine'][key];o.frequency.value=220*Math.pow(2,(notes[note++%notes.length]+key%3)/12);g.gain.setValueAtTime(0,next);g.gain.linearRampToValueAtTime(1,next+.02);g.gain.exponentialRampToValueAtTime(.001,next+.4);o.connect(g);g.connect(gain);o.start(next);o.stop(next+.5);const beat=note-1,e=this.energy;if(!e.recovery&&key!==8){if(e.combo>=8){if(beat%2===0)this.drum(next,beat%4===0?'kick':'snare',gain,.32);this.drum(next,'hat',gain,.16);}else if(e.tension>.35&&beat%2===0)this.drum(next,'kick',gain,.12*e.tension);}next+=60/bpm/2;}},80);}
  stopMusic(){if(this.timer)clearInterval(this.timer);this.timer=null;if(this.music&&this.ctx)this.music.gain.gain.setValueAtTime(0,this.ctx.currentTime);for(const v of this.voices)try{v.osc.stop();}catch{}this.voices=[];}
  pause(){this.stopMusic();if(this.ctx)this.ctx.suspend().catch(()=>{});}
 }
 const worldArt=typeof require==='function'?require('./world-art.js'):root.PD1WorldArt;
 const api={...worldArt,prepareWorldArt:()=>worldArt?.ready()||false,palettes,emojis,background,character,monster:worldArt?.monster,dissolve:worldArt?.dissolve,actionFrames,rabbitFrames,rabbitFrame,rabbitAtlas,mouseFrames,mouseAtlas,skinAtlases,prepareSkin,characterAction,Audio,sfxNames,bgmCount:9};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PD1Art=api;
})(globalThis);
