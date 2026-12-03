import fs from 'node:fs';import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';import '../bunny-run/dist/qa/approved-spec.js';
// CommonJS exposure differs from Workers, so explicitly bind the spec for this test.
import spec from '../bunny-run/dist/qa/approved-spec.js';globalThis.PD1Spec=spec;
const {api,distanceAt}=await import('../server/api.mjs');const db=new DatabaseSync(':memory:');for(const stmt of fs.readFileSync('drizzle/0000_review_rankings.sql','utf8').split('--> statement-breakpoint'))if(stmt.trim())db.exec(stmt);
class Statement{constructor(sql){this.sql=sql;this.args=[];}bind(...args){this.args=args;return this;}async run(){return db.prepare(this.sql).run(...this.args)}async first(){return db.prepare(this.sql).get(...this.args)||null}async all(){return {results:db.prepare(this.sql).all(...this.args)}}}
const env={DB:{prepare:sql=>new Statement(sql),async batch(list){db.exec('BEGIN');try{const out=[];for(const s of list)out.push(await s.run());db.exec('COMMIT');return out}catch(e){db.exec('ROLLBACK');throw e}}}};
let cookie='';async function call(path,body){const r=await api(new Request('https://review.example'+path,{method:body?'POST':'GET',headers:{Cookie:cookie,Origin:'https://review.example'},body:body?JSON.stringify(body):undefined}),env);if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];return {r,data:await r.json()};}
assert.equal((await call('/api/health')).r.status,200);const start=await call('/api/run/start',{character:'rabbit',skill:0});assert.equal(start.r.status,200);db.prepare('UPDATE sessions SET created_at=?').run(Date.now()-70000);
const record={session:start.data.session,time:60,distance:distanceAt(60),nickname:'검수',hearts:0,hp:130,attacks:0,reason:'중도 포기',offline:false};assert.equal((await call('/api/run/finish',{...record,distance:99999})).r.status,400);assert.equal((await call('/api/run/finish',{...record,hearts:3})).r.status,400);assert.equal((await call('/api/run/finish',{...record,offline:true})).r.status,400);assert.equal((await call('/api/run/finish',record)).r.status,200);assert.equal((await call('/api/run/finish',record)).r.status,409);const ranks=await call('/api/rankings');assert.equal(ranks.data.rows.length,1);assert.equal(ranks.data.me.rank,1);assert.equal((await call('/api/rankings?character=rabbit')).data.rows.length,1);assert.equal((await call('/api/rankings?character=cat')).data.rows.length,0);
// Top 100 must retain a separate self row when the current player's best falls outside it.
const insert=db.prepare('INSERT INTO records VALUES(?,?,?,?,?,?,?,?)');
for(let i=0;i<105;i++)insert.run('other-'+i,'rabbit','경계'+i,5000-i,11,0,0,1000+i);
const outside=await call('/api/rankings');assert.equal(outside.data.rows.length,100);assert.equal(outside.data.me.rank,106);assert(!outside.data.rows.some(x=>x.nickname==='검수'));
// Equal distances preserve the earlier achievement/submission order; an extra character
// record for the same player contributes only one row to the overall table.
insert.run('tie-first','cat','먼저',6000,13,0,0,10);
insert.run('tie-later','cat','나중',6000,13,0,0,20);
insert.run('tie-first','mouse','중복친구',5500,12,0,0,30);
const ties=await call('/api/rankings');assert.deepEqual(ties.data.rows.slice(0,2).map(x=>x.nickname),['먼저','나중']);assert.equal(ties.data.rows.filter(x=>x.nickname==='중복친구').length,0);
assert.deepEqual((await call('/api/rankings?character=cat')).data.rows.map(x=>x.nickname),['먼저','나중']);
console.log('PASS: real SQLite schema, session identity, bounds, offline/duplicate rejection, top100 + outside self, tie order and per-player/per-character ranking; not complete anti-cheat');
