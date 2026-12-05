(function(root){'use strict';
 const MAX_LEVEL=5,GRAVITY=1700,HIGH_PATH=150;
 function level(n){if(!Number.isInteger(n)||n<0||n>MAX_LEVEL)throw Error('특성 레벨은 0~5여야 합니다.');return n;}
 function cost(n){level(n);return n===MAX_LEVEL?null:1000*2**n;}
 function effects(selected){return {speedFactor:1+level(selected.speed)*.1,jumpImpulse:640*Math.sqrt(1+level(selected.jump)*.1)};}
 function speed(distance,selected){if(!Number.isFinite(distance)||distance<0)throw Error('거리 오류');return Math.min(470,300+distance*.32)*effects(selected).speedFactor;}
 const api={MAX_LEVEL,GRAVITY,HIGH_PATH,level,cost,effects,speed};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BunnyGrowthSpec=api;
})(globalThis);
