const S=globalThis.PD1Spec;
const reply=(data,status=200,headers={})=>Response.json(data,{status,headers:{'Cache-Control':'no-store',...headers}});
const person=request=>/pd1_review_player=([a-f0-9-]{36})/.exec(request.headers.get('Cookie')||'')?.[1];
function distanceAt(t){let metres=0;for(let st=1;st<=8;st++){const target=Math.min(1.35,1+(st-1)*.05),prior=st===1?1:1+(st-2)*.05;if(st===1){const elapsed=Math.min(t,30);metres+=elapsed*300/18;t-=elapsed;if(!t)return metres;}else{const ramp=Math.min(t,1),pixels=300*(prior*ramp+(target-prior)*ramp*ramp/2);metres+=pixels/18;t-=ramp;if(!t)return metres;const span=(9000-300*(prior+target)/2)/(300*target),elapsed=Math.min(t,span);metres+=elapsed*300*target/18;t-=elapsed;if(!t)return metres;}}return metres+t*405/18;}
export {distanceAt};
export async function api(request,env){
 const url=new URL(request.url),route=url.pathname;if(!env.DB)return reply({error:'검수 DB 연결을 확인하지 못했습니다.'},503);
 let id=person(request),cookie={};if(!id){id=crypto.randomUUID();cookie={'Set-Cookie':`pd1_review_player=${id}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=31536000`};}
 if(route==='/api/health')return reply({environment:'review-only',liveWrites:false,validation:'session + time/distance/stat bounds; local ownership and survival are not authoritative'},200,cookie);
 if(route==='/api/rankings'&&request.method==='GET'){
  const character=url.searchParams.get('character');if(character&&!S.characters.some(c=>c.id===character))return reply({error:'캐릭터 오류'},400,cookie);
  const source=character?'SELECT * FROM records WHERE character=?':`SELECT * FROM (SELECT *, ROW_NUMBER() OVER(PARTITION BY player_id ORDER BY distance DESC,accepted_at ASC,character ASC) AS own FROM records) WHERE own=1`;
  const ranked=`WITH ranked AS(SELECT *,ROW_NUMBER() OVER(ORDER BY distance DESC,accepted_at ASC,player_id ASC) AS rank FROM (${source})) `;
  const binds=character?[character]:[];const rows=await env.DB.prepare(ranked+'SELECT nickname,character,distance,stage,skill,hearts,rank FROM ranked ORDER BY rank LIMIT 100').bind(...binds).all();
  const me=await env.DB.prepare(ranked+'SELECT nickname,character,distance,stage,skill,hearts,rank FROM ranked WHERE player_id=?').bind(...binds,id).first();return reply({rows:rows.results,me:me||null,environment:'review',validationLimit:'로컬 장착·강화 소유권과 실제 생존의 완전한 서버 검증은 아님'},200,cookie);
 }
 if(request.method!=='POST'||!['/api/run/start','/api/run/finish'].includes(route))return reply({error:'없는 API'},404,cookie);
 if(request.headers.get('Origin')&&request.headers.get('Origin')!==url.origin)return reply({error:'origin'},403,cookie);
 if(Number(request.headers.get('Content-Length')||0)>65536)return reply({error:'요청 크기 초과'},413,cookie);
 const text=await request.text();if(text.length>65536)return reply({error:'요청 크기 초과'},413,cookie);let body;try{body=JSON.parse(text);}catch{return reply({error:'JSON 오류'},400,cookie);}
 if(route.endsWith('start')){
  if(!S.characters.some(c=>c.id===body.character)||!Number.isInteger(body.skill)||body.skill<0||body.skill>20)return reply({error:'시작 능력치 오류'},400,cookie);
  const session=crypto.randomUUID(),seed=crypto.getRandomValues(new Uint32Array(1))[0];await env.DB.prepare('INSERT INTO sessions(id,player_id,seed,character,skill,created_at,used) VALUES(?,?,?,?,?,?,0)').bind(session,id,seed,body.character,body.skill,Date.now()).run();return reply({session,seed},200,cookie);
 }
 const run=await env.DB.prepare('SELECT * FROM sessions WHERE id=? AND player_id=?').bind(body.session,id).first();if(!run)return reply({error:'등록된 온라인 시작 없음'},400,cookie);if(run.used)return reply({error:'이미 제출된 판'},409,cookie);
 const c=S.characters.find(c=>c.id===run.character),t=body.time;
 if(body.offline||typeof body.nickname!=='string'||!body.nickname.trim()||body.nickname.trim().length>20||!Number.isFinite(t)||t<=0||t>(Date.now()-run.created_at)/1000+1||!Number.isFinite(body.distance)||Math.abs(body.distance-distanceAt(t))>1.5||!Number.isInteger(body.hearts)||body.hearts<0||body.hearts>2||!Number.isFinite(body.hp)||body.hp<0||body.hp>c.hp+body.hearts*c.heart||!Number.isInteger(body.attacks)||body.attacks<0||body.attacks>Math.floor(t/c.cooldown)+1||!['사망','중도 포기','다시 시작'].includes(body.reason))return reply({error:'기록 범위 검증 실패 또는 오프라인 기록'},400,cookie);
 const at=Date.now();await env.DB.batch([
  env.DB.prepare(`INSERT INTO records(player_id,character,nickname,distance,stage,skill,hearts,accepted_at) SELECT ?,?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM sessions WHERE id=? AND player_id=? AND used=0) ON CONFLICT(player_id,character) DO UPDATE SET nickname=excluded.nickname,distance=excluded.distance,stage=excluded.stage,skill=excluded.skill,hearts=excluded.hearts,accepted_at=excluded.accepted_at WHERE excluded.distance>records.distance`).bind(id,run.character,body.nickname.trim(),body.distance,Math.floor(body.distance/500)+1,run.skill,body.hearts,at,run.id,id),
  env.DB.prepare('UPDATE sessions SET used=1 WHERE id=? AND player_id=? AND used=0').bind(run.id,id)
 ]);return reply({accepted:true,status:'서버 범위검사 통과',ownershipVerified:false,survivalVerified:false},200,cookie);
}
