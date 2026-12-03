const fs=require('fs'),path=require('path'),crypto=require('crypto'),vm=require('vm');
const root=path.resolve(__dirname,'../..');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function inventory(dir){const out=[];function visit(p){for(const e of fs.readdirSync(p,{withFileTypes:true})){if(e.name==='.git'||e.name==='.sites-checkout')continue;const f=path.join(p,e.name);if(e.isDirectory())visit(f);else{const b=fs.readFileSync(f);out.push({path:path.relative(dir,f).replaceAll('\\','/'),bytes:b.length,sha256:hash(b)});}}}visit(dir);return out;}
const site=path.join(root,'baseline/site/.sites-checkout'),github=path.join(root,'baseline/github');
const siteFiles=inventory(site),gitFiles=inventory(github),sandbox={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(site,'dist/arcade-quiz.js'),'utf8'),sandbox);
const questions=sandbox.window.CHACHA_QUIZ_BANK;
const differences=siteFiles.filter(f=>f.path.startsWith('dist/')).map(f=>{const g=gitFiles.find(g=>g.path==='bunny-run/'+f.path);return {path:f.path,status:!g?'site-only':g.sha256===f.sha256?'identical':'differs'};});
const result={date:'2026-12-02',source:{site:'5a6928240a71e72d148edee6fd069f09779cf07b',github:'2fe1bf2d8589ab7acada3a753e341dddff50c985'},zip:{file:'PD1-bunnyrun_Codex_Handoff.zip',sha256:hash(fs.readFileSync('C:/Users/SMChoi/Downloads/PD1-bunnyrun_Codex_Handoff.zip'))},siteFiles,gitFiles,differences,quiz:{count:questions.length,uniqueIds:new Set(questions.map(q=>q.id)).size,valid:questions.every(q=>Array.isArray(q.options)&&q.answer>=0&&q.answer<q.options.length)},storageKeys:['bunny-run-best','bunny-run-traits-v2','bunny-run-economy-v1'],physics:{speed:300,gravity:1700,impulse:640,metresPerPixel:1/18,playerLeft:-17,playerRight:31,logicalWidth:48,flightSeconds:1280/1700,apex:640**2/(2*1700)},limitations:['No browser-local operating save exported','No online ranking endpoint/schema found in game source','Live served asset/source equality not yet captured']};
fs.mkdirSync(path.join(root,'backups'),{recursive:true});fs.mkdirSync(path.join(root,'development/reports'),{recursive:true});
fs.writeFileSync(path.join(root,'backups/source-manifest.json'),JSON.stringify(result,null,2));
fs.writeFileSync(path.join(root,'development/reports/phase0-evidence.json'),JSON.stringify(result,null,2));
// Reconstruct all source files into a separate restoration directory and compare hashes.
const restore=path.join(root,'backups/restore-source');for(const f of siteFiles){const dest=path.join(restore,f.path);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(site,f.path),dest);if(hash(fs.readFileSync(dest))!==f.sha256)throw Error('restore mismatch '+f.path);}
console.log(JSON.stringify({sourceFiles:siteFiles.length,restoredFiles:siteFiles.length,quiz:result.quiz,differences:differences.filter(x=>x.status!=='identical'),physics:result.physics,operatingDataBackup:'UNVERIFIED: no user save access'}));
