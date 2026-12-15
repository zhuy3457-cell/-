import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {offlineEditionHtml} from '../worker/offline-edition.mjs';
import {readFile, readdir, writeFile} from 'node:fs/promises';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const [, , output, track2, track4] = process.argv;
assert.ok(output, '用法: node scripts/build-offline.mjs <输出.html> [第2套听力路径|-] [第4套听力路径|-]');
const web = fileURLToPath(new URL('../dist/', import.meta.url));
const files = await readdir(web);
assert.ok(!files.some(file=>resolve(output)===resolve(web,file)), '输出文件不能覆盖题库源文件');

const tracks = [];
for (const [index,path] of [track2,track4].entries()) {
  if (!path || path==='-') continue;
  const type = path.toLowerCase().endsWith('.mp3') ? 'audio/mpeg' : 'audio/mp4';
  tracks.push([index===0 ? 2 : 4,'data:'+type+';base64,'+(await readFile(path)).toString('base64')]);
}
const html = offlineEditionHtml(
  file=>readFileSync(join(web,file),'utf8'),
  file=>readFileSync(join(web,file),'base64'),
  tracks
);
await writeFile(output,html,{flag:'wx',mode:0o600});
console.log('离线 HTML 已生成：'+output);
