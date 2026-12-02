const assert=require('node:assert/strict'),A=require('../bunny-run/dist/qa/art-audio.js'),S=require('../bunny-run/dist/qa/approved-spec.js');
// Exercise every renderer state with strict geometry validation, independently of Canvas availability.
const methods=['save','restore','translate','rotate','scale','beginPath','moveTo','lineTo','bezierCurveTo','fillRect','stroke','arc','fillText','closePath','rect','clip'];
const ctx={createLinearGradient(){return {addColorStop(position,color){assert(position>=0&&position<=1);assert.equal(typeof color,'string');}};},fill(){},ellipse(x,y,rx,ry,angle){assert([x,y,rx,ry,angle].every(Number.isFinite));assert(rx>=0&&ry>=0);}};
for(const name of methods)ctx[name]=(...args)=>{for(const a of args)if(typeof a==='number')assert(Number.isFinite(a),name);};
const poses=[['ready',{}],['running',{}],['jump',{}],['running',{attack:true,attackKind:'melee'}],['running',{attack:true,attackKind:'ranged'}],['running',{hurt:true}],['running',{heart:true}],['running',{dead:true}],['running',{celebrate:true}]];
for(const ch of S.characters)for(const [phase,opts]of poses)for(const t of [0,.05,.2,.49,1])A.character(ctx,ch.id,100,200,phase,t,opts);
assert.equal(Object.values(A.actionFrames).reduce((a,b)=>a+b,0),36);assert.equal(ctx.storyOutline,undefined);
for(const ch of S.monsters)for(const mode of ['approach','windup','active','recover','passed'])A.monster(ctx,{type:ch.id,x:240,hp:120,maxHP:120,level:1,mode,attackUntil:.2,flashUntil:.1},200,.1);
for(const t of [0,.1,.49])A.dissolve(ctx,240,200,t);for(let stage=1;stage<=16;stage++)A.background(ctx,480,640,1234,stage);
class Param{constructor(){this.value=0;}setValueAtTime(v){this.value=v;}setTargetAtTime(v){this.value=v;}linearRampToValueAtTime(v){this.value=v;}exponentialRampToValueAtTime(v){this.value=v;}cancelScheduledValues(){}}
class Context{constructor(){this.currentTime=0;this.state='running';this.destination={};}resume(){return Promise.resolve();}suspend(){this.state='suspended';return Promise.resolve();}createGain(){return {gain:new Param(),connect(){}};}createOscillator(){return {frequency:new Param(),connect(){},start(){},stop(){this.stopped=true;}};}}
global.window={AudioContext:Context};const audio=new A.Audio();audio.play('death');assert.equal(audio.ctx,null);audio.configure({sound:true,bgm:.4,sfx:.7});
for(const name of ['jump','land','button','carrot','melee','ranged'])audio.play(name);assert.equal(audio.voices.length,6);audio.play('telegraph');assert.equal(audio.voices.length,6);assert(audio.voices.some(v=>v.name==='telegraph'));audio.stopMusic();assert.equal(audio.voices.length,0);audio.configure({sound:false,bgm:.4,sfx:.7});assert.equal(audio.ctx.state,'suspended');
console.log('PASS: 10x9 renderer poses, 3x5 monster modes, 16 stages, finite geometry, default silence, SFX 6-voice priority and stop guards; perceptual/device quality not tested');
