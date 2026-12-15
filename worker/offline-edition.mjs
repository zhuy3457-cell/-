// Both builders supply the same local assets. Only the CLI may add private listening tracks.
export function offlineEditionHtml(text, base64, tracks=[]) {
  const page = text('index.html');
  const pattern = /<script defer src="([\w.-]+\.js)"><\/script>/g;
  const media = source => source.replace(/\b(?:[\w-]+\.webp|explain-[a-z-]+\.mp4)\b/g,
    name=>'data:'+(name.endsWith('.webp') ? 'image/webp' : 'video/mp4')+';base64,'+base64(name));
  const scripts = [];
  for (const [,file] of page.matchAll(pattern)) {
    let source = media(text(file));
    if (file==='app.js' && tracks.length) {
      const marker = 'const listeningAudioUrls = new Map();';
      if (!source.includes(marker)) throw new Error('无法嵌入本地听力。');
      source = source.replace(marker,()=> 'const listeningAudioUrls = new Map('+JSON.stringify(tracks)+');');
    }
    scripts.push('<script>\n'+source.replace(/<\/script/gi,'<\\/script')+'\n</script>');
  }
  const snapshot = '<script id="suxue-snapshot" type="application/json"></script>';
  const sheet = '<link rel="stylesheet" href="styles.css">';
  if (!scripts.length || !page.includes(sheet) || !page.includes('<body>') || !page.includes('</body>') ||
      !page.includes('<html lang=') || page.includes(snapshot) || /<script\b[^>]+\bsrc=/i.test(page.replace(pattern,''))) {
    throw new Error('离线版页面结构已变更，请检查构建脚本。');
  }
  return media(page.replace(pattern,'').replace('<html lang=', '<html data-offline lang=')
    .replace(sheet,()=>'<style>\n'+text('styles.css')+'\n</style>'))
    .replace('<body>','<body>'+snapshot)
    .replace('</body>',()=>scripts.join('\n')+'\n</body>');
}

// No request data, cookies, owner, or DB feed into the download.
export function offlineEditionResponse(method, assets) {
  const headers = {'Content-Type':'text/plain; charset=utf-8', 'Cache-Control':'no-store',
    'X-Content-Type-Options':'nosniff'};
  if (method!=='GET' && method!=='HEAD') {
    return new Response(null,{status:405,headers:{...headers,Allow:'GET, HEAD'}});
  }
  headers['Content-Disposition'] = 'attachment; filename="suxue-offline.html"';
  if (method==='HEAD') return new Response(null,{headers});
  const base64 = name=>assets['/'+name].body;
  const decoder = new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
  const text = name=>{
    const data = base64(name);
    if (Uint8Array.fromBase64) return decoder.decode(Uint8Array.fromBase64(data));
    const raw = atob(data);
    const bytes = new Uint8Array(raw.length);
    for (let i=0;i<raw.length;i++) bytes[i] = raw.charCodeAt(i);
    return decoder.decode(bytes);
  };
  return new Response(offlineEditionHtml(text,base64),{headers});
}
