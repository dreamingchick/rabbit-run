const assert=require('node:assert/strict'),A=require('../bunny-run/dist/qa/art-audio.js');
const noop=()=>{},gradient=()=>({addColorStop:noop});
function context(){return new Proxy({createLinearGradient:gradient},{get(o,k){return k in o?o[k]:noop;}});}
let created=0,draws=0;global.document={createElement(tag){assert.equal(tag,'canvas');created++;return {width:0,height:0,getContext:context};}};
const ctx=context();ctx.drawImage=(tile,sx,sy,sw,sh,x,y,w,h)=>{assert(sx>=0&&sy>=0&&sw>0&&sh>0);assert(sx+sw<=tile.width);assert(sy+sh<=tile.height);assert.equal(w,720);assert.equal(h,400);assert([x,y,w,h].every(Number.isFinite));draws++;};
for(let stage=1;stage<=8;stage++)A.background(ctx,640,400,1000,stage);
assert.equal(created,24,'3 cached layers per theme including next-theme preparation');const first=created;
for(let frame=0;frame<120;frame++)A.background(ctx,640,400,frame*5,1);
assert.equal(created,first,'no bitmap/blur allocation while scrolling');assert(draws>0);
ctx.drawImage=noop;A.background(ctx,640,800,0,1);assert.equal(created,first+6,'resize drops old-size cache and prepares current + next');
console.log('PASS: Chacha half-resolution 24-layer cache, crop bounds, no per-frame baking and resize invalidation; real device memory/performance not measured');
