from pathlib import Path
root=Path(__file__).resolve().parent.parent;p=root/'bunny-run/dist/qa/app.js';s=p.read_text(encoding='utf-8')
def change(a,b):
    global s
    if a not in s:raise RuntimeError('Missing UI anchor '+a[:60])
    s=s.replace(a,b,1)
change('S=PD1Spec,A=PD1Art,','S=PD1Spec,G=BunnyGrowthSpec,A=PD1Art,')
helpers=""" function traitOptions(d,kind){return Array.from({length:d.growth.levels[kind]+1},(_,n)=>`<option value="${n}" ${d.growth.selected[kind]===n?'selected':''}>Lv.${n} · +${n*10}%</option>`).join('');}
 function growthShop(d){return `<section class="level-box"><h2>달리기 특성 강화</h2><p>당근으로 영구 강화하고 시작 전 적용 레벨을 골라요.</p>${['speed','jump'].map(k=>{const n=d.growth.levels[k],cost=G.cost(n);return `<div class="trait-upgrade"><strong>${k==='speed'?'이동속도':'점프 높이'} Lv.${n} / 5 · +${n*10}%</strong><button data-growth="${k}" ${cost===null?'disabled':''}>${cost===null?'최고 레벨 달성':cost.toLocaleString()+'당근 · 강화'}</button></div>`}).join('')}</section>`;}
"""
change(' function render(){',helpers+' function render(){')
change('<button id="startGame" class="main-start">','<div class="growth-selection"><label>이동속도 적용<select id="growthSpeed">${traitOptions(d,\'speed\')}</select></label><label>점프 높이 적용<select id="growthJump">${traitOptions(d,\'jump\')}</select></label></div><p class="note">높은 당근 길: ${c.name} 점프 Lv.${G.platformLevel(c.jump)}부터 도달 가능<br>캐릭터 점프 배율 ${Math.round(c.jump*100)}% × 강화 높이 +${d.growth.selected.jump*10}%</p><button id="startGame" class="main-start">')
change("if(page==='shop')html+=`", "if(page==='shop')html+=growthShop(d)+`")
change('id="showCharacters">캐릭터별</button>', 'id="showCharacters">캐릭터별</button><button id="showPrevious">이전 규칙 기록</button>')
change('<label>구분<select id="rankKind">','<label>기록 규칙<select id="rankRules"><option value="growth-v1">성장 통합 기록</option><option value="adventure-v1">기존 V1 모험 기록 · 보존</option></select></label><label>구분<select id="rankKind">')
change("if(page==='home'){$('#startGame').onclick=requestStart;drawAvatar();}","if(page==='home'){$('#startGame').onclick=requestStart;for(const [id,k]of [['growthSpeed','speed'],['growthJump','jump']])$('#'+id).onchange=()=>attempt(()=>store.selectTrait(k,Number($('#'+id).value)));drawAvatar();}\n  document.querySelectorAll('[data-growth]').forEach(b=>b.onclick=()=>{const k=b.dataset.growth,cost=G.cost(store.data.growth.levels[k]);if(confirm((k==='speed'?'이동속도':'점프 높이')+'를 '+cost+'당근으로 강화할까요?'))attempt(()=>store.purchase('trait',k));});")
change("$('#showCharacters').onclick=()=>recordView('characters');", "$('#showCharacters').onclick=()=>recordView('characters');$('#showPrevious').onclick=()=>recordView('previous');")
change("if(page==='rankings'){$('#rankKind').onchange=loadRanks;", "if(page==='rankings'){$('#rankRules').onchange=loadRanks;$('#rankKind').onchange=loadRanks;")
change("if(kind==='recent')html=", "if(kind==='previous'){const old=d.previousRules;html=old?`<h2>기존 V1 모험 기록</h2><p>최고 ${Math.floor(old.best)}m · 성장 통합 기록과 별도 보존</p><table><tr><th>친구</th><th>최고 거리</th></tr>${S.characters.map(c=>`<tr><td>${c.name}</td><td>${Math.floor(old.characters?.[c.id]?.best||0)}m</td></tr>`).join('')}</table>`:'이전 규칙 기록이 없어요.';}else if(kind==='recent')html=")
change('일반당근:r.normal,황금당근:r.golden,','일반당근:r.normal,황금당근:r.golden,거리보너스:r.distanceBonus,')
change("fetch('/api/rankings'+(kind?'?character='+kind:''),", "fetch('/api/rankings?rules='+$('#rankRules').value+(kind?'&character='+kind:''),")
change('character:store.data.equipped,skill:store.data.skill}', "character:store.data.equipped,skill:store.data.skill,rules:G.RULES,traits:session.world.traits}")
change('const body={session:onlineSession,', 'const body={rules:G.RULES,session:onlineSession,')
change('for(const o of r.obstacles){const x=o.x-r.scroll;', "for(const p of r.platforms){const x=p.x-r.scroll;ctx.fillStyle='#6f8c50';ctx.fillRect(x,ground-p.h,p.w,9);ctx.fillStyle='#a78553';ctx.fillRect(x,ground-p.h+9,p.w,13);ctx.fillStyle='#fff7df';ctx.fillRect(x+12,ground-p.h-30,160,25);ctx.fillStyle='#49683c';ctx.font='13px system-ui';ctx.fillText('높은 당근 길 · Lv.'+G.platformLevel(r.character.jump),x+20,ground-p.h-12);}for(const o of r.obstacles){const x=o.x-r.scroll;")
change("r.y>0?'jump':'running'", "r.y>0&&!r.support?'jump':'running'")
change('640*Math.sqrt(r.character.jump)-r.vy)/(1280*Math.sqrt(r.character.jump))','r.jumpImpulse()-r.vy)/(2*r.jumpImpulse())')
change("$('#distance').textContent=Math.floor(r.distance)+'m';", "$('#distance').textContent=Math.floor(r.distance)+'m';$('#activeGrowth').textContent='속도 Lv.'+r.traits.speed+' · 점프 Lv.'+r.traits.jump;")
p.write_text(s,encoding='utf-8')
p=root/'bunny-run/dist/qa/review.html';s=p.read_text(encoding='utf-8').replace('<strong id="distance">0m</strong>','<strong id="distance">0m</strong><small id="activeGrowth"></small>');p.write_text(s,encoding='utf-8')
p=root/'bunny-run/dist/qa/shell.css';s=p.read_text(encoding='utf-8')+'\n.growth-selection{display:grid;grid-template-columns:1fr 1fr;gap:12px;text-align:left}.trait-upgrade{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 0}.play-head #activeGrowth{font-size:12px;display:block}\n';p.write_text(s,encoding='utf-8')
print('Integrated main selection, two-trait shop, prior-rule records, ranking filter, platform renderer and active traits HUD.')
