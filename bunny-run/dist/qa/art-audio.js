(function(root){'use strict';
 const palettes=[['#dcead3','#a8c78c','#789e58'],['#cfe1bf','#70985a','#4d783e'],['#e9d9e9','#a48aa8','#705f87'],['#fae7bd','#dbb77c','#b68b56'],['#e3eff4','#c1d7dd','#8baab3'],['#dedcf0','#a69fcb','#706e9e'],['#edc9b4','#bd8067','#774f47'],['#303c5a','#4e5d7c','#334357']];
 const emojis={rabbit:'🐰',mouse:'🐭',cat:'🐱',monkey:'🐵',pig:'🐷',dog:'🐶',crab:'🦀',turtle:'🐢',hamster:'🐹',guineaPig:'🐹'};
 function oval(ctx,x,y,rx,ry,color,angle=0){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2);ctx.fill();if(ctx.storyOutline){ctx.strokeStyle=ctx.storyOutline;ctx.lineWidth=1.25;ctx.stroke();}}
 // World-space repeats keep every layer continuous when the viewport changes.
 const backgroundThemes=[
  {sky:['#90cddd','#eff6d8'],far:'#a5cdaa',mid:'#8cb978',near:'#709b66',soil:'#bcab7b',edge:'#d6df9a',accent:'#f2bdba'},
  {sky:['#a9c8af','#e0e9c7'],far:'#91b29b',mid:'#6f947c',near:'#507b60',soil:'#a59e79',edge:'#c7d59d',accent:'#e7d79e'},
  {sky:['#c3b3d3','#ede3d2'],far:'#b1a4c0',mid:'#8d98a1',near:'#748878',soil:'#b6a38e',edge:'#d5cba2',accent:'#cb7b80'},
  {sky:['#eac49a','#fae8c7'],far:'#d9b797',mid:'#d2a479',near:'#bd966c',soil:'#dfc69d',edge:'#f1dcb4',accent:'#749a85'},
  {sky:['#adcddc','#edf4ee'],far:'#b5cbd2',mid:'#96b4be',near:'#7d9eaa',soil:'#c3d3d6',edge:'#f7faf2',accent:'#e9f1e9'},
  {sky:['#42465f','#9cacc0'],far:'#686987',mid:'#757f9b',near:'#5b6e83',soil:'#99a7b0',edge:'#c3d3cf',accent:'#9fded9'},
  {sky:['#b57978','#f0c5a0'],far:'#b78d93',mid:'#a77e7a',near:'#906f68',soil:'#bea38a',edge:'#dfc3a0',accent:'#ecb077'},
  {sky:['#27364e','#7a8f9d'],far:'#5d7085',mid:'#4e6876',near:'#3c5862',soil:'#94a5a2',edge:'#bdd1bc',accent:'#b0dfcd'}
 ];
 function polygon(ctx,points,color){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);ctx.closePath();ctx.fill();}
 function repeatScene(width,scroll,ratio,period,draw){const offset=((scroll*ratio)%period+period)%period;for(let x=-period-offset;x<width+period;x+=period)draw(x);}
 function cloud(ctx,x,y,size,color='#ffffff9c'){oval(ctx,x,y,size*1.1,size*.23,color);oval(ctx,x-size*.32,y-size*.16,size*.42,size*.3,color);oval(ctx,x+size*.25,y-size*.2,size*.5,size*.32,color);}
 function hill(ctx,x,y,w,h,color){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+w*.25,y-h,x+w*.72,y-h,x+w,y);ctx.lineTo(x+w,y+180);ctx.lineTo(x,y+180);ctx.closePath();ctx.fill();}
 function tree(ctx,x,y,h,crown,trunk='#84745d',pine=false){
  ctx.fillStyle=trunk;ctx.beginPath();ctx.moveTo(x-6,y);ctx.lineTo(x-3,y-h*.77);ctx.lineTo(x+4,y-h*.77);ctx.lineTo(x+9,y);ctx.fill();
  if(pine){for(let i=0;i<3;i++){const yy=y-h+i*h*.22,half=h*(.18+i*.06);polygon(ctx,[[x,yy],[x+half,yy+h*.49],[x-half,yy+h*.49]],crown);}}
  else{oval(ctx,x-22,y-h*.73,h*.23,h*.26,crown,-.25);oval(ctx,x+19,y-h*.76,h*.25,h*.25,crown,.3);oval(ctx,x,y-h*.92,h*.24,h*.2,crown);ctx.strokeStyle=trunk;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+1,y-h*.42);ctx.lineTo(x-16,y-h*.7);ctx.moveTo(x+1,y-h*.5);ctx.lineTo(x+19,y-h*.72);ctx.stroke();}
 }
 function mushroom(ctx,x,y,h,color){ctx.fillStyle='#e9d9bb';ctx.beginPath();ctx.moveTo(x-h*.1,y);ctx.bezierCurveTo(x+h*.03,y-h*.3,x-h*.18,y-h*.56,x-h*.04,y-h*.8);ctx.lineTo(x+h*.08,y-h*.8);ctx.bezierCurveTo(x,y-h*.4,x+h*.24,y-h*.2,x+h*.15,y);ctx.fill();oval(ctx,x,y-h*.72,h*.46,h*.13,'#dbc8b6');ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x-h*.49,y-h*.75);ctx.bezierCurveTo(x-h*.35,y-h*1.16,x+h*.22,y-h*1.3,x+h*.5,y-h*.75);ctx.bezierCurveTo(x+h*.18,y-h*.65,x-h*.24,y-h*.65,x-h*.49,y-h*.75);ctx.fill();for(const [dx,dy,r]of [[-.21,-.85,.06],[.05,-.98,.075],[.26,-.81,.05]])oval(ctx,x+h*dx,y+h*dy,h*r,h*r*.55,'#f3e8d5');}
 function crystal(ctx,x,y,h,color){polygon(ctx,[[x,y-h],[x+h*.24,y-h*.7],[x+h*.18,y],[x-h*.2,y],[x-h*.25,y-h*.68]],color);polygon(ctx,[[x,y-h],[x,y],[x+h*.18,y],[x+h*.24,y-h*.7]],'#ffffff38');ctx.strokeStyle='#e8fafb73';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y-h+4);ctx.lineTo(x,y-5);ctx.stroke();}
 function flower(ctx,x,y,color,scale=1){ctx.strokeStyle='#79926a';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+1,y-10*scale);ctx.stroke();for(let j=0;j<5;j++){const a=j*Math.PI*.4;oval(ctx,x+Math.cos(a)*3*scale,y-11*scale+Math.sin(a)*3*scale,2.6*scale,2.6*scale,color);}oval(ctx,x,y-11*scale,1.7*scale,1.7*scale,'#ecd9a0');}
 function background(ctx,width,height,scroll,stage,alpha=1){
  const index=((stage-1)%8+8)%8,p=backgroundThemes[index],ground=height*.78;
  ctx.save();ctx.globalAlpha=alpha;ctx.beginPath();ctx.rect(0,0,width,height);ctx.clip();
  const sky=ctx.createLinearGradient(0,0,0,ground);sky.addColorStop(0,p.sky[0]);sky.addColorStop(1,p.sky[1]);ctx.fillStyle=sky;ctx.fillRect(0,0,width,height);
  // Far / middle / near / ground = 10 / 30 / 60 / 100 percent.
  if(index===7){repeatScene(width,scroll,.1,720,x=>{oval(ctx,x+485,Math.min(120,ground*.24),48,48,'#eadfb5');oval(ctx,x+470,Math.min(120,ground*.24)-10,48,48,p.sky[0]);for(let i=0;i<14;i++){const xx=x+(i*137)%720,yy=25+(i*67)%Math.max(40,ground*.48);oval(ctx,xx,yy,1+(i%3)*.4,1+(i%3)*.4,'#e9e6caa0');}});}
  else if(index!==5){repeatScene(width,scroll,.1,900,x=>{if(index!==1&&index!==2)oval(ctx,x+650,Math.min(100,ground*.22),index===6?33:39,index===6?33:39,index===6?'#f4c8a0':'#fff3cc');cloud(ctx,x+145,ground*.2,58,index===6?'#e0b9ad77':'#ffffff87');cloud(ctx,x+440,ground*.35,38,index===6?'#e0b9ad77':'#ffffff87');});}
  repeatScene(width,scroll,.1,720,x=>{
   if(index===4){polygon(ctx,[[x-20,ground-100],[x+160,ground-300],[x+340,ground-100],[x+515,ground-255],[x+740,ground-100],[x+740,ground+50],[x-20,ground+50]],p.far);polygon(ctx,[[x+160,ground-300],[x+101,ground-235],[x+145,ground-247],[x+177,ground-224],[x+198,ground-246],[x+221,ground-232]],'#f2f6ed');polygon(ctx,[[x+515,ground-255],[x+466,ground-205],[x+510,ground-218],[x+537,ground-192],[x+559,ground-210]],'#e7f1eb');}
   else if(index===6){hill(ctx,x-60,ground-62,520,170,p.far);polygon(ctx,[[x+145,ground-55],[x+290,ground-260],[x+349,ground-260],[x+510,ground-55]],p.far);polygon(ctx,[[x+276,ground-240],[x+290,ground-260],[x+349,ground-260],[x+365,ground-240],[x+339,ground-245],[x+320,ground-231],[x+302,ground-246]],'#e8a18b');cloud(ctx,x+310,ground-280,42,'#d6b7b180');hill(ctx,x+330,ground-55,470,180,p.far);}
   else if(index===5){for(let i=0;i<6;i++)polygon(ctx,[[x+i*125-20,0],[x+i*125+55,105+(i%3)*23],[x+i*125+130,0]],'#363d5260');hill(ctx,x,ground-65,720,175,p.far);}
   else{hill(ctx,x-160,ground-80,540,index===3?95:145,p.far);hill(ctx,x+240,ground-80,490,index===3?65:115,p.far);}
  });
  repeatScene(width,scroll,.3,640,x=>{
   hill(ctx,x-70,ground-35,430,index===3?75:100,p.mid);hill(ctx,x+270,ground-35,410,index===3?56:95,p.mid);
   if(index===1||index===7){for(let i=0;i<4;i++)tree(ctx,x+i*180,ground-65,155+(i%2)*45,p.mid,index===7?'#536777':'#82917b');}
   if(index===2){mushroom(ctx,x+90,ground-63,126,'#af8da7');mushroom(ctx,x+420,ground-55,180,'#b593a9');}
   if(index===3){polygon(ctx,[[x+115,ground-69],[x+130,ground-145],[x+178,ground-151],[x+194,ground-69]],'#c3a18a');ctx.fillStyle='#e5c5a0';ctx.fillRect(x+126,ground-132,58,5);}
   if(index===4){for(let i=0;i<4;i++)tree(ctx,x+i*180,ground-50,115+(i%2)*35,p.mid,'#99a8a4',true);}
   if(index===5){crystal(ctx,x+95,ground-48,133,'#929ac1');crystal(ctx,x+139,ground-48,87,'#9bb6cb');crystal(ctx,x+445,ground-45,112,'#9b90ba');}
  });
  // Decorative silhouettes stop behind a quiet strip next to the playable lane.
  repeatScene(width,scroll,.6,720,x=>{
   const y=ground-27;
   if(index===0){hill(ctx,x+100,y+12,220,24,'#93b47b');for(let i=0;i<9;i++)flower(ctx,x+45+i*76,y-2-(i%3)*5,i%3?'#f3ded0':'#c3bedb',.8);}
   if(index===1){tree(ctx,x+60,y,190,'#6d966f');tree(ctx,x+485,y-7,235,'#658e6b');tree(ctx,x+632,y+3,139,'#7a9f73');for(let i=0;i<5;i++)oval(ctx,x+130+i*28,y-9-(i%2)*4,24,13,'#89a57a');}
   if(index===2){mushroom(ctx,x+85,y,114,'#c18185');mushroom(ctx,x+530,y-2,159,'#a68caf');mushroom(ctx,x+591,y+2,65,'#c69b82');for(let i=0;i<6;i++)oval(ctx,x+200+i*11,y-6,7,18,'#93ab91',-.5+i*.2);}
   if(index===3){ctx.strokeStyle='#7f9d86';ctx.lineWidth=12;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x+110,y);ctx.lineTo(x+110,y-78);ctx.moveTo(x+110,y-35);ctx.lineTo(x+88,y-35);ctx.lineTo(x+88,y-56);ctx.moveTo(x+110,y-48);ctx.lineTo(x+131,y-48);ctx.lineTo(x+131,y-67);ctx.stroke();oval(ctx,x+480,y-7,34,15,'#c4aa90');oval(ctx,x+505,y-13,20,15,'#d2b799');}
   if(index===4){tree(ctx,x+65,y,167,'#86a6ab','#879695',true);tree(ctx,x+550,y-5,210,'#7e9fa7','#879695',true);for(const [xx,hh]of [[65,167],[550,210]])for(let i=0;i<3;i++){const yy=y-hh+i*hh*.22;polygon(ctx,[[x+xx,yy],[x+xx+hh*(.12+i*.04),yy+hh*.31],[x+xx-8,yy+hh*.25],[x+xx-hh*(.12+i*.04),yy+hh*.31]],'#e9f1e9');}oval(ctx,x+305,y,65,14,'#dfeae7');}
   if(index===5){crystal(ctx,x+75,y,104,'#8dc1c8');crystal(ctx,x+110,y,68,'#bcc0df');crystal(ctx,x+560,y,142,'#acb2d4');crystal(ctx,x+603,y,84,'#98d3d2');for(let i=0;i<8;i++)oval(ctx,x+210+i*31,y-36-(i%3)*29,1.8,1.8,'#e4f4eeaa');}
   if(index===6){polygon(ctx,[[x+75,y],[x+81,y-57],[x+109,y-80],[x+138,y-48],[x+151,y]],'#957c75');polygon(ctx,[[x+490,y],[x+501,y-93],[x+540,y-103],[x+560,y]],'#a48b80');for(let i=0;i<5;i++)oval(ctx,x+200+i*56,y-62-(i%3)*41,1.5,2.4,'#f4cf9b90');}
   if(index===7){tree(ctx,x+65,y,195,'#496a70','#53666d');tree(ctx,x+530,y,230,'#45636e','#52636c');for(let i=0;i<6;i++){const xx=x+180+i*24;flower(ctx,xx,y-2,'#aed7cb',.75);oval(ctx,xx+6,y-28-(i%3)*9,1.6,1.6,'#d1e8bf');}}
  });
  const lane=ctx.createLinearGradient(0,ground-26,0,ground);lane.addColorStop(0,'#ffffff00');lane.addColorStop(1,p.edge+'88');ctx.fillStyle=lane;ctx.fillRect(0,ground-26,width,26);
  ctx.fillStyle=p.soil;ctx.fillRect(0,ground,width,height-ground);ctx.fillStyle=p.edge;ctx.fillRect(0,ground,width,7);ctx.fillStyle='#ffffff25';ctx.fillRect(0,ground+7,width,2);
  repeatScene(width,scroll,1,240,x=>{for(let i=0;i<8;i++){const xx=x+i*31,yy=ground+18+(i*19)%54;ctx.strokeStyle=index===4?'#e6efeb88':'#f0e3c44d';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx+8,yy-1);ctx.stroke();}if(index===0||index===1||index===2||index===7){for(let i=0;i<3;i++){const xx=x+40+i*78;ctx.strokeStyle=index===7?'#bbd1ba66':'#7e996966';ctx.beginPath();ctx.moveTo(xx,ground+19);ctx.lineTo(xx-3,ground+13);ctx.moveTo(xx,ground+19);ctx.lineTo(xx+4,ground+12);ctx.stroke();}}});
  ctx.restore();return ground;
 }
 function character(ctx,id,x,bottom,phase,time,{attack=false,attackKind='melee',hurt=false,heart=false,dead=false,celebrate=false}={}){
  const oldOutline=ctx.storyOutline;ctx.storyOutline='#8a725a99';ctx.save();ctx.translate(x,bottom);const run=phase==='running'&&!attack&&!dead&&!heart&&!celebrate?Math.sin(time*18):Math.sin(time*3)*.2;ctx.translate(0,run*2);if(dead)ctx.rotate(Math.min(1,time)*-.7);if(hurt)ctx.globalAlpha=Math.sin(time*45)>0?.35:1;if(phase==='jump'){ctx.rotate(-.12);ctx.scale(1.02,.98);}if(celebrate)ctx.translate(0,-Math.abs(Math.sin(time*8))*10);if(heart){ctx.scale(1+Math.sin(time*20)*.03,1+Math.sin(time*20)*.03);}if(attack&&attackKind==='melee'){const lean={rabbit:.22,mouse:.15,cat:.25,monkey:.3,pig:.4,dog:.2,crab:0,turtle:.12,hamster:.18,guineaPig:.12}[id];ctx.rotate(lean);}if(hurt&&id==='turtle')ctx.scale(.92,.8);if(heart)oval(ctx,0,-30,48,52,'#ffe2ab70');oval(ctx,0,3,34,6,'#24452b25');
  const colors={rabbit:'#fff7e7',mouse:'#babfc3',cat:'#e0a368',monkey:'#b8895e',pig:'#e8afa5',dog:'#c39d74',crab:'#dd8b68',turtle:'#8da779',hamster:'#dfb584',guineaPig:'#c9ac95'},c=colors[id];
  if(id==='rabbit')oval(ctx,-34,-30,12,12,'#fffbed');if(['mouse','cat','monkey','dog','pig'].includes(id)){ctx.strokeStyle=c;ctx.lineWidth=id==='monkey'?8:6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-25,-25);ctx.bezierCurveTo(-55,-22,-53,-58,-36,-49+Math.sin(time*8)*5);ctx.stroke();}if(id==='guineaPig'){for(let i=0;i<12;i++)oval(ctx,-22+i*4,-42+Math.sin(i*3)*4,7,9,c);}
  if(id==='turtle'){oval(ctx,-8,-26,34,25,'#647f59');ctx.strokeStyle='#9db080';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-30,-30);ctx.lineTo(13,-30);ctx.moveTo(-8,-50);ctx.lineTo(-8,-4);ctx.stroke();}
  else oval(ctx,-5,-26,29,24,c);
  oval(ctx,-24,-8,14,7,c,-run*.2);oval(ctx,19,-8,14,7,c,run*.2);if(id==='crab'){for(const side of [-1,1]){ctx.strokeStyle=c;ctx.lineWidth=5;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(side*20,-15);ctx.lineTo(side*(37+i*4),-3-i*7);ctx.stroke();}oval(ctx,side*39,-35,13,13,c);}}
  if(id==='rabbit'){oval(ctx,9,-66,7,26,c,-.2);oval(ctx,26,-67,7,27,c,.15);oval(ctx,9,-68,3,18,'#e9b6b0',-.2);oval(ctx,26,-69,3,18,'#e9b6b0',.15);}
  if(['mouse','monkey','hamster'].includes(id)){oval(ctx,1,-55,13,14,c);oval(ctx,28,-55,13,14,c);oval(ctx,1,-55,7,8,'#d8aaa2');oval(ctx,28,-55,7,8,'#d8aaa2');}
  if(id==='cat'){ctx.fillStyle=c;for(const x of [0,25]){ctx.beginPath();ctx.moveTo(x-9,-48);ctx.lineTo(x,-70);ctx.lineTo(x+12,-48);ctx.fill();}}
  if(id==='dog'){oval(ctx,-1,-43,8,21,'#8c6c52',.2);oval(ctx,32,-43,8,21,'#8c6c52',-.2);}
  if(id==='pig'||id==='guineaPig'){oval(ctx,-1,-52,9,10,c,-.4);oval(ctx,28,-52,9,10,c,.4);}
  oval(ctx,17,-37,23,20,c);oval(ctx,6,-34,6,4,'#e8b3a0');oval(ctx,32,-43,3,4,'#344632');oval(ctx,33,-44,1,1,'#fff');oval(ctx,40,-35,id==='pig'?8:4,id==='pig'?6:3,'#b98479');
  if(id==='hamster'||id==='guineaPig'){oval(ctx,0,-33,10,10,'#f3dfc3');oval(ctx,30,-33,10,10,'#f3dfc3');oval(ctx,30,-43,3,4,'#344632');}
  ctx.fillStyle='#cc8052';ctx.fillRect(3,-26,24,7);if(attack&&attackKind==='melee'){oval(ctx,49,-18,16,8,c,-.3);ctx.strokeStyle='#fff1aa';ctx.lineWidth=7;ctx.beginPath();ctx.arc(35,-34,32,-1.1,1.1);ctx.stroke();}if(attack&&attackKind==='ranged'){oval(ctx,37,-26,14,7,c);ctx.fillStyle='#eca054';ctx.beginPath();ctx.moveTo(45,-32);ctx.lineTo(60,-25);ctx.lineTo(45,-20);ctx.fill();}if(heart){ctx.fillStyle='#cf727c';ctx.font='26px system-ui';ctx.fillText('♥',-17,-83+Math.sin(time*9)*5);}if(celebrate){ctx.strokeStyle='#f0cb68';for(let i=0;i<5;i++){const a=i*1.256+time;ctx.beginPath();ctx.moveTo(Math.cos(a)*43,-40+Math.sin(a)*43);ctx.lineTo(Math.cos(a)*49,-40+Math.sin(a)*49);ctx.stroke();}}ctx.restore();ctx.storyOutline=oldOutline;
 }
 function monster(ctx,m,ground,time){ctx.save();ctx.translate(m.x,ground);const bounce=Math.sin(time*9)*2;if(m.mode==='active'){ctx.translate(-12*Math.sin((m.attackUntil-time)/.2*Math.PI),0);ctx.rotate(-.2);}if(time<m.flashUntil)ctx.globalAlpha=.45;if(m.mode==='passed')ctx.scale(-1,1);const color=m.type==='slime'?'#8bb59a':m.type==='zombie'?'#a4ad8f':'#a78167';oval(ctx,0,-24+bounce,25,25,color);if(m.type==='poop'){oval(ctx,0,-43+bounce,16,14,color);oval(ctx,2,-56+bounce,8,9,color);}if(m.type==='zombie'){ctx.fillStyle='#788c7b';ctx.fillRect(-19,-12,38,12);ctx.fillRect(-32,-32,22,8);}oval(ctx,-8,-31,3,4,'#39433b');oval(ctx,9,-31,3,4,'#39433b');ctx.fillStyle='#39433b';ctx.fillRect(-6,-18,15,3);ctx.restore();if(m.mode==='windup'){ctx.fillStyle='#a34a35';ctx.font='bold 25px system-ui';ctx.fillText('!',m.x-4,ground-76);}ctx.fillStyle='#fff7df';ctx.fillRect(m.x-29,ground-66,58,7);ctx.fillStyle='#ba6650';ctx.fillRect(m.x-28,ground-65,56*m.hp/m.maxHP,5);ctx.fillStyle='#354631';ctx.font=(14/(ctx.uiScale||1))+'px system-ui';ctx.fillText('Lv.'+m.level+' '+m.hp+'/'+m.maxHP,m.x-30,ground-73);}
 function dissolve(ctx,x,ground,age){ctx.save();ctx.globalAlpha=Math.max(0,1-age/.5);for(let i=0;i<7;i++){const a=i*Math.PI*2/7;oval(ctx,x+Math.cos(a)*age*70,ground-28+Math.sin(a)*age*65-age*15,7-age*8,7-age*8,i%2?'#fff1b1':'#d2d6cb');}ctx.restore();}
 const actionFrames={idle:4,run:6,jump:4,melee:4,ranged:4,hurt:2,heart:4,death:4,celebrate:4};
 const sfxNames=['jump','land','melee','ranged','monsterHit','playerHurt','obstacle','heart','death','slime','zombie','poop','telegraph','kill','carrot','golden','star','buyCharacter','equip','upgrade','buyHeart','insufficient','button','quizCorrect','quizWrong','countdown','start','stage','clear','record'];
 class Audio{
  constructor(){this.settings={sound:false,bgm:.4,sfx:.7};this.ctx=null;this.voices=[];this.music=null;this.timer=null;this.theme=-1;}
  configure(s){this.settings=s;if(this.music&&this.ctx&&s.sound)this.music.gain.gain.setTargetAtTime(.06*s.bgm,this.ctx.currentTime,.03);if(!s.sound){this.pause();return;}try{this.ctx??=new(window.AudioContext||window.webkitAudioContext)();this.ctx.resume();}catch{}}
  play(name,target){if(!this.settings.sound||!this.ctx)return;const index=sfxNames.indexOf(name);if(index<0)return;const priority=['death','clear','telegraph'].includes(name)?3:['playerHurt','obstacle','heart'].includes(name)?2:['melee','ranged','monsterHit','kill','golden'].includes(name)?1:0,now=this.ctx.currentTime;this.voices=this.voices.filter(v=>v.until>now);if(name==='carrot'&&this.voices.some(v=>v.name===name))return;if(this.voices.length>=6){this.voices.sort((a,b)=>a.priority-b.priority);if(this.voices[0].priority>priority)return;const v=this.voices.shift();try{v.osc.stop();}catch{}}
   const osc=this.ctx.createOscillator(),gain=this.ctx.createGain(),duration=name==='death'?.55:.14;osc.type=['melee','obstacle','poop'].includes(name)?'triangle':'sine';osc.frequency.setValueAtTime(150+index*29+(target==='zombie'?37:target==='poop'?74:0),now);osc.frequency.exponentialRampToValueAtTime(name==='death'?80:260+index*25,now+duration);gain.gain.setValueAtTime(.08*this.settings.sfx,now);gain.gain.exponentialRampToValueAtTime(.001,now+duration);osc.connect(gain);gain.connect(this.ctx.destination);osc.start();osc.stop(now+duration);this.voices.push({name,osc,priority,until:now+duration});
  }
  bgm(theme){if(!this.settings.sound||!this.ctx)return;const key=theme==='main'?8:(theme-1)%8;if(this.theme===key&&this.timer)return;this.theme=key;const old=this.music,now=this.ctx.currentTime;if(old){old.gain.gain.cancelScheduledValues(now);old.gain.gain.setValueAtTime(old.gain.gain.value,now);old.gain.gain.linearRampToValueAtTime(0,now+1);}if(this.timer)clearInterval(this.timer);const gain=this.ctx.createGain();gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.06*this.settings.bgm,now+1);gain.connect(this.ctx.destination);this.music={gain};const bpm=[90,100,110,115,105,120,135,140,90][key],notes=[0,4,7,11,9,7,4,2,0,7,12,11,7,4,2,0];let note=0,next=now;this.timer=setInterval(()=>{if(!this.ctx||this.ctx.state!=='running')return;while(next<this.ctx.currentTime+.15){const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=['sine','triangle','sine','triangle','sine','sine','triangle','triangle','sine'][key];o.frequency.value=220*Math.pow(2,(notes[note++%notes.length]+key%3)/12);g.gain.setValueAtTime(0,next);g.gain.linearRampToValueAtTime(1,next+.02);g.gain.exponentialRampToValueAtTime(.001,next+.4);o.connect(g);g.connect(gain);o.start(next);o.stop(next+.5);next+=60/bpm/2;}},80);}
  stopMusic(){if(this.timer)clearInterval(this.timer);this.timer=null;if(this.music&&this.ctx)this.music.gain.gain.setValueAtTime(0,this.ctx.currentTime);for(const v of this.voices)try{v.osc.stop();}catch{}this.voices=[];}
  pause(){if(this.timer)clearInterval(this.timer);this.timer=null;for(const v of this.voices)try{v.osc.stop();}catch{}this.voices=[];if(this.ctx){this.ctx.suspend().catch(()=>{});} }
 }
 const api={palettes,emojis,background,character,monster,dissolve,actionFrames,Audio,sfxNames,bgmCount:9};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PD1Art=api;
})(globalThis);
