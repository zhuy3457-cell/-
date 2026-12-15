// Prepare source for an existing, NEW private Sites registration. No network or account access.
import {execFileSync} from 'node:child_process';
import {copyFileSync,existsSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,statSync,writeFileSync} from 'node:fs';
import {dirname,join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const source=fileURLToPath(new URL('../',import.meta.url));
const [id,out]=process.argv.slice(2);
assert.ok(/^appgprj_[a-zA-Z0-9_-]{12,100}$/.test(id) && out,'请提供新建的私有 Sites 项目 ID 和独立空目录。');
const target=resolve(out);
const manifest=JSON.parse(readFileSync(join(source,'.openai/hosting.json'),'utf8'));
assert.ok(id!==manifest.project_id,'不能使用源码中原有的项目编号。');
assert.ok(!target.startsWith(source) && resolve(source)!==target,'请选择仓库外的空目录。');
if(existsSync(target)) assert.equal(readdirSync(target).length,0,'只向空目录写入，保留现有项目。');
const git=(...args)=>execFileSync('git',args,{cwd:source,encoding:'utf8'}).trimEnd();
const revision=git('rev-parse','HEAD');
const names=git('ls-tree','-r','--name-only','-z',revision,'--','dist','drizzle','scripts','worker','MIGRATION.md','README.md','AGENTS.md').split('\0').filter(Boolean);
assert.ok(names.includes('dist/workspace.js') && names.includes('scripts/build-worker.mjs'));
for(const file of names) {
  if(file.startsWith('dist/server/') || file.startsWith('dist/.openai/')) continue;
  const path=join(target,file);
  mkdirSync(dirname(path),{recursive:true});
  // Pin to the committed tree. Never include other working files or private snapshots.
  writeFileSync(path,execFileSync('git',['show',revision+':'+file],{cwd:source,maxBuffer:16*1024*1024}),{flag:'wx'});
}
mkdirSync(join(target,'.openai'),{recursive:true});
const pinned=JSON.parse(git('show',revision+':.openai/hosting.json'));
assert.notEqual(id,pinned.project_id);
writeFileSync(join(target,'.openai/hosting.json'),JSON.stringify({...pinned,project_id:id},null,2)+'\n',{flag:'wx'});
const output=mkdtempSync(join(tmpdir(),'suxue-rebuild-'));
const node=(...args)=>execFileSync(process.execPath,args,{cwd:target,stdio:'inherit',env:{...process.env,SUXUE_BUILD_DIR:output}});
node('scripts/build-worker.mjs',output);
node('--test','scripts/test-worker.mjs','scripts/test-narrated-review.mjs','scripts/test-offline-edition.mjs','scripts/test-workspace-cloud.mjs');
node('scripts/test-browser-backup.mjs');
node('scripts/test-scratchpad.mjs');
mkdirSync(join(target,'dist/server'),{recursive:true});
copyFileSync(join(output,'dist/server/index.js'),join(target,'dist/server/index.js'));
assert.ok(statSync(join(target,'dist/server/index.js')).size>0);
console.log('已按 GitHub 版本 '+revision+' 构建独立副本。尚未发布，无个人记录。请核对目标工作区和新项目编号。');
