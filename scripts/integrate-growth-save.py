from pathlib import Path
p=Path(__file__).resolve().parent.parent/'bunny-run/dist/qa/save-system.js';s=p.read_text(encoding='utf-8')
def change(a,b):
    global s
    if a not in s:raise RuntimeError('Missing anchor '+a[:60])
    s=s.replace(a,b,1)
change("const KEY=", "const G=node?require('./growth/spec.js'):root.BunnyGrowthSpec;\n const KEY=")
change("classic:null,run:null", "classic:null,growth:{version:1,levels:{speed:0,jump:0},selected:{speed:0,jump:0}},previousRules:null,rules:'growth-v1',run:null")
change("return v;}\n function pack", "if(v.growth){if(v.growth.version!==1||!v.growth.levels||!v.growth.selected||!['speed','jump'].every(k=>Number.isInteger(v.growth.levels[k])&&v.growth.levels[k]>=0&&v.growth.levels[k]<=5&&Number.isInteger(v.growth.selected[k])&&v.growth.selected[k]>=0&&v.growth.selected[k]<=v.growth.levels[k]))throw Error('성장 특성 데이터 오류');}if(v.previousRules&&(!Number.isFinite(v.previousRules.best)||v.previousRules.best<0))throw Error('이전 규칙 기록 오류');return v;}\n function pack")
change("else this.migrate();}catch(e)", "else this.migrate();this.upgradeGrowth();}catch(e)")
change("const next=fresh(),old=", "const next=fresh();delete next.growth;const old=")
anchor="  snapshot(){return clone(this.data);}"
method="""  upgradeGrowth(){
   if(this.data.growth)return;
   const next=this.snapshot(),raw=this.storage.getItem('bunny-run-traits-v2')??next.classic?.raw?.['bunny-run-traits-v2'];
   let levels={speed:0,jump:0},selected={speed:0,jump:0};
   if(raw){const old=JSON.parse(raw);if(!old.levels||!old.selected||!['speed','jump'].every(k=>Number.isInteger(old.levels[k])&&old.levels[k]>=0&&old.levels[k]<=5&&Number.isInteger(old.selected[k])&&old.selected[k]>=0&&old.selected[k]<=old.levels[k]))throw Error('기존 특성 레벨을 확인하지 못했습니다.');levels={...old.levels};selected={...old.selected};}
   const before=this.storage.getItem(KEY),backupKey=KEY+':pre-growth-v1';if(before&&!this.storage.getItem(backupKey)){this.storage.setItem(backupKey,before);if(this.storage.getItem(backupKey)!==before)throw Error('성장 이전 복구 사본 확인 실패');}
   next.previousRules={rules:'adventure-v1',best:next.best,characters:clone(next.characters),recent:clone(next.recent)};next.best=0;next.characters={};next.recent=null;next.rules='growth-v1';next.growth={version:1,levels,selected};this.commit(next);
  }
  selectTrait(kind,level){return this.transaction(d=>{if(d.run||!['speed','jump'].includes(kind))throw Error('메인에서 특성을 선택해주세요.');G.level(level);if(level>d.growth.levels[kind])throw Error('먼저 해당 레벨까지 강화해주세요.');d.growth.selected[kind]=level;});}
"""
change(anchor,method+anchor)
change("if(kind==='character'){", "if(kind==='trait'){if(!['speed','jump'].includes(value))throw Error('특성 종류 오류');const cost=G.cost(d.growth.levels[value]);if(cost===null)throw Error('최고 레벨');if(BigInt(d.carrots)<BigInt(cost))throw Error('당근 부족');d.carrots=String(BigInt(d.carrots)-BigInt(cost));d.growth.levels[value]++;d.growth.selected[value]=d.growth.levels[value];}else if(kind==='character'){")
change("d.lastFinished=id;d.recent=", "const bonus=BigInt(Math.round(Math.floor(record.distance/3)*S.characters.find(c=>c.id===record.character).carrot));d.carrots=String(BigInt(d.carrots)+bonus);d.run.carrots=String(BigInt(d.run.carrots)+bonus);d.lastFinished=id;d.recent=")
change("const next=clone(unpack(text));next.run=null;return this.replace(next);", "const next=clone(unpack(text));next.run=null;this.replace(next);this.upgradeGrowth();return this.snapshot();")
p.write_text(s,encoding='utf-8');print('Integrated trait ownership/selection, pre-growth snapshot, preserved assets and rule-separated best records, atomic distance bonus.')
