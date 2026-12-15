import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtemp, readFile, readdir, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {test} from 'node:test';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {offlineEditionHtml} from '../worker/offline-edition.mjs';

const output = process.env.SUXUE_BUILD_DIR;
assert.ok(output,'Build the Worker and set SUXUE_BUILD_DIR to its output directory.');
const {default:worker} = await import(pathToFileURL(join(output,'dist','server','index.js')).href);
const endpoint = 'https://practice.example.test/api/offline-edition';
const request = (method,headers={},query='')=>worker.fetch(
  new Request(endpoint+query,{method,headers}),
  {get DB() { throw new Error('The offline edition must not read the database.'); }}
);
const marker = '<script id="suxue-snapshot" type="application/json"></script>';

test('download is exactly the CLI edition, self-contained and unrelated to any account',async t=>{
  const temp = await mkdtemp(join(tmpdir(),'suxue-offline-'));
  t.after(()=>rm(temp,{recursive:true,force:true}));
  const target = join(temp,'test.html');
  execFileSync(process.execPath,[fileURLToPath(new URL('./build-offline.mjs',import.meta.url)),target]);
  const bytes = await readFile(target);
  const response = await request('GET',{
    'oai-authenticated-user-id':'synthetic-account',cookie:'session=synthetic-cookie',
    'X-Suxue-Account':'synthetic-id'
  },'?user=synthetic-query');
  assert.equal(response.status,200);
  assert.equal(response.headers.get('Content-Type'),'text/plain; charset=utf-8');
  assert.equal(response.headers.get('Content-Disposition'),'attachment; filename="suxue-offline.html"');
  assert.equal(response.headers.get('Cache-Control'),'no-store');
  assert.equal(response.headers.get('X-Content-Type-Options'),'nosniff');
  assert.ok(bytes.equals(Buffer.from(await response.arrayBuffer())),'CLI and authenticated download differ');
  assert.ok(bytes.equals(Buffer.from(await (await request('GET')).arrayBuffer())),'Anonymous download differs');
  const html = bytes.toString('utf8');
  assert.ok(html.includes('<html data-offline lang='));
  assert.ok(html.includes('<body>'+marker));
  assert.equal(html.split(marker).length,2);
  assert.ok(!/<script\s[^>]*src=|<link rel="stylesheet"/.test(html));
  assert.ok(html.includes('data:image/webp;base64,'));
  const dist = new URL('../dist/',import.meta.url);
  const videos = (await readdir(dist)).filter(name=>name.startsWith('explain-') && name.endsWith('.mp4'));
  assert.ok(videos.length>0);
  for (const file of videos) {
    const encoded = await readFile(new URL(file,dist),'base64');
    assert.ok(html.includes('data:video/mp4;base64,'+encoded),'Missing '+file);
  }
});

test('offline HEAD sends headers only, other methods are refused',async ()=>{
  const head = await request('HEAD');
  assert.equal(head.status,200);
  assert.equal(head.body,null);
  assert.equal(head.headers.get('Cache-Control'),'no-store');
  assert.equal(head.headers.get('Content-Disposition'),'attachment; filename="suxue-offline.html"');
  for (const method of ['POST','PUT','DELETE']) {
    const denied = await request(method);
    assert.equal(denied.status,405);
    assert.equal(denied.headers.get('Allow'),'GET, HEAD');
  }
});

test('offline script and media substitution preserves literal text and optional private tracks',()=>{
  const files = {
    'index.html':'<html lang="zh-CN"><head><link rel="stylesheet" href="styles.css"><script defer src="app.js"></script></head><body></body></html>',
    'styles.css':'body{background:url(a.webp)}',
    'app.js':'const listeningAudioUrls = new Map(); const value = "$&</script>中文";'
  };
  const build = tracks=>offlineEditionHtml(name=>files[name],()=> 'YQ==',tracks);
  const local = build([[2,'data:audio/mpeg;base64,Yg==']]);
  assert.ok(local.includes('url(data:image/webp;base64,YQ==)'));
  assert.ok(local.includes('<script>\nconst listeningAudioUrls = new Map([[2,"data:audio/mpeg;base64,Yg=="]])'));
  assert.ok(local.includes('$&<\\/script>中文'));
  assert.equal(local.split('</script>').length,3);
  assert.ok(!build().includes('data:audio/mpeg;base64,Yg=='));
});
