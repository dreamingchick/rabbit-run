(function(root){'use strict';
 const MAX_LEVEL=5,GRAVITY=1700,HIGH_PATH=150;
 function level(n){if(!Number.isInteger(n)||n<0||n>MAX_LEVEL)throw Error('특성 레벨은 0~5여야 합니다.');return n;}
 function cost(n){level(n);return n===MAX_LEVEL?null:1000*2**n;}
 function effects(selected){return {speedFactor:1+level(selected.speed)*.1,jumpImpulse:640*Math.sqrt(1+level(selected.jump)*.1)};}
 function speed(distance,selected){if(!Number.isFinite(distance)||distance<0)throw Error('거리 오류');return Math.min(470,300+distance*.32)*effects(selected).speedFactor;}
 function impulse(selected,characterJump=1){return effects(selected).jumpImpulse*Math.sqrt(characterJump);}
 function maxHeight(selected,characterJump=1){return impulse(selected,characterJump)**2/(2*GRAVITY);}
 function platformLevel(characterJump=1){for(let jump=0;jump<=5;jump++)if(maxHeight({speed:0,jump},characterJump)>=HIGH_PATH)return jump;return null;}
 function distanceAt(time,selected){if(!Number.isFinite(time)||time<0)throw Error('시간 오류');const f=effects(selected).speedFactor,h=1/60,q=1+.32*f*h/18,cap=(470-300)/.32,n=Math.ceil(Math.log(1+cap/937.5)/Math.log(q)),steps=Math.floor(time/h+1e-7),k=Math.min(steps,n);let d=937.5*Math.expm1(k*Math.log(q));if(steps>n)d+=(steps-n)*470*f*h/18;const rest=Math.max(0,time-steps*h);return d+rest*Math.min(470,300+d*.32)*f/18;}
 function camera(height,y){const sceneHeight=Math.max(height,700),ground=sceneHeight*.78,shift=height*.78-ground+Math.max(0,y+150-height*.78);return {sceneHeight,ground,shift};}
 const api={MAX_LEVEL,GRAVITY,HIGH_PATH,level,cost,effects,speed,impulse,maxHeight,platformLevel,distanceAt,camera,RULES:'growth-v1'};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BunnyGrowthSpec=api;
})(globalThis);
