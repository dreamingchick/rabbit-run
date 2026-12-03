(function(root){'use strict';
 const themes=['평화로운 들판','초록빛 숲','버섯의 숲','모래바람 사막','눈 덮인 설원','수정 동굴','불꽃 화산','달빛 마왕의 숲'];
 const characters=[
 ['rabbit','토끼',0,130,1,1,.7,1,1],['mouse','쥐',200,120,1,1,.7,1,1],['cat','고양이',250,130,1.15,.9,.7,1,1],['monkey','원숭이',200,120,1,1,.7,1.2,1],['pig','돼지',200,150,1,1,.7,.9,1],['dog','강아지',200,130,.95,.95,.63,1,1],['crab','꽃게',250,130,1.25,.8,.7,1,1],['turtle','거북',200,130,1,1,.7,.85,.8],['hamster','햄스터',250,115,1,1,.7,1,1],['guineaPig','기니피그',250,130,.9,.9,.7,1,1]
 ].map(([id,name,price,hp,melee,ranged,cooldown,jump,damage])=>Object.freeze({id,name,price,hp,melee,ranged,cooldown,jump,damage,carrot:id==='hamster'?1.2:1,heart:id==='guineaPig'?10:5}));
 const monsters=[{id:'slime',damage:10,approach:1.15,telegraph:1,period:3},{id:'zombie',damage:14,approach:1.3,telegraph:.8,period:2.5},{id:'poop',damage:12,approach:1.5,telegraph:.6,period:2}];
 function stage(distance){return Math.floor(Math.max(0,distance)/500)+1;}
 function stageInfo(n){const intervals=[null,[10,14],[9,13],[8,12],[7,11],[6,10],[5,9],[4,8],[3.5,7],[3,6],[3,5]];const weights=n===2?[100,0,0]:n===3?[60,40,0]:n<=5?[40,35,25]:n<=7?[30,40,30]:[20,40,40];return {stage:n,theme:themes[(n-1)%8],scale:1+Math.min(7,n-1)*.05,monsterLevel:n===1?0:Math.min(7,n-1),interval:n===1?null:intervals[Math.min(n,11)-1],cap:n===1?0:n<=3?1:2,weights:n===1?[0,0,0]:weights};}
 function attack(l){if(!Number.isInteger(l)||l<0||l>20)throw Error('skill level');return {melee:l===0?20:30+4*(l-1),ranged:l===0?15:25+4*(l-1),cost:l===0?0:100*(l+1)};}
 // Raw exact spec formulas only. Integer rounding and hitbox policy await approval.
 function combatRaw(c,l,m,level){const a=attack(l);return {melee:a.melee*c.melee,ranged:a.ranged*c.ranged,incoming:(m.damage+3*(level-1))*c.damage,monsterHP:120+15*(level-1),cooldown:c.cooldown,reward:(15+5*(level-1))*c.carrot};}
 const api={themes,characters,monsters,stage,stageInfo,attack,combatRaw};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PD1Spec=api;
})(globalThis);
