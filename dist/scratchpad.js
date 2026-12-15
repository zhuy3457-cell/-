// Question-specific, in-memory sketches. Only strokes are retained, never canvas bitmaps.
function scratchButton(q) {
  return '<study-pad data-id="'+esc(q.id)+'"></study-pad>';
}

if (typeof customElements!=='undefined') {
  const sketches=new Map();
  const paths={
    pad:'M11 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-6 M9 15l1-4 9-9 3 3-9 9-4 1Z M16 5l3 3',
    pen:'M3 21l1.5-6.5L17 2a1.5 1.5 0 0 1 2 0l3 3a1.5 1.5 0 0 1 0 2L9.5 19.5 3 21Zm2-7 5 5m4-14 5 5',
    line:'M4 17a2 2 0 1 0 0 4 2 2 0 1 0 0-4 M20 3a2 2 0 1 0 0 4 2 2 0 1 0 0-4 M5.5 17.5 18.5 6.5',
    erase:'M7 20l-5-5L14 3a1 1 0 0 1 1.4 0l5.6 5.6a1 1 0 0 1 0 1.4L11 20Zm1-11 7 7M6 20h16',
    undo:'M3 9h11a6 6 0 0 1 0 12h-3M9 3 3 9l6 6',
    redo:'M21 9H10a6 6 0 0 0 0 12h3M15 3l6 6-6 6',
    clear:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
    read:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
    close:'M5 5l14 14M19 5 5 19'
  };
  const glyph=name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
  const tools=[['blue','蓝笔'],['red','红笔'],['line','直线'],['erase','橡皮'],['undo','撤销'],['redo','重做'],['clear','清空']];
  const colors={blue:'#1d4c98',red:'#c33d63'};
  const style=`
    :host{display:inline-flex;vertical-align:middle;font:inherit}
    :host([hidden]),dialog:not([open]){display:none}
    *{box-sizing:border-box}
    button,summary{cursor:pointer;font:inherit;font-weight:600;font-size:.92rem;color:#265884;-webkit-tap-highlight-color:transparent}
    button{background:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:42px;min-height:42px;padding:6px 10px;border:none;border-radius:12px;white-space:nowrap;touch-action:manipulation}
    button:disabled{color:#899bb1;cursor:default}
    button:focus-visible,summary:focus-visible,aside:focus-visible{outline:3px solid #337cc4;outline-offset:-3px}
    button[aria-pressed=true],button[aria-expanded=true]{background:#dbedff;color:#164e88}
    button[data-action=red]{color:#b33258}
    button[data-action=red][aria-pressed=true]{background:#ffdfeb}
    @media(hover:hover){button:enabled:hover{background:#eaf3ff;box-shadow:inset 0 0 0 1px #a1caee}}
    svg{width:20px;height:20px;flex:none}
    .launch{min-height:40px;padding:6px 11px;border:1px solid #bdd9f3;background:#eef7ff;color:#18598e}
    .launch svg{width:17px;height:17px}
    .launch.ink:after{content:"";width:6px;height:6px;background:#167566;border-radius:50%}
    dialog{margin:auto;padding:0;border:none;border-radius:22px;width:min(96vw,1180px);max-width:none;height:min(92vh,850px);height:min(92dvh,850px);max-height:none;overflow:hidden;color:#1e3e59;background:#f2f8ff;box-shadow:0 14px 64px #0d345747;text-align:left;white-space:normal;font:400 1rem/1.55 "PingFang SC","Microsoft YaHei",sans-serif}
    dialog[open]{display:flex;flex-direction:column}
    dialog::backdrop{background:rgb(16 38 65 / .55)}
    header,.bar{display:flex;gap:6px;align-items:center;background:white;flex:none}
    header{border-bottom:1px solid #d9e7f4;padding:9px 14px 9px 20px}
    header strong{display:flex;align-items:center;gap:8px;font-size:1.08rem;margin-right:auto}
    .work{display:flex;flex:1;min-height:0;overflow:hidden}
    aside{flex:0 0 clamp(238px,30%,365px);padding:18px;overflow:auto;overscroll-behavior:contain;overflow-wrap:anywhere;min-width:0}
    aside p{font-size:1.03rem;font-weight:600;margin:0 0 8px;white-space:pre-line}
    ol{padding:0 0 0 1.7em;margin:12px 0}
    li{margin-bottom:6px}
    .reading-material{margin-top:8px}
    .reading-material>div{white-space:pre-wrap}
    .reading-material summary{padding:7px 0}
    .material-table-scroll{overflow:auto}
    table{width:100%;border-collapse:collapse;white-space:normal;background:white;font-size:.94rem;min-width:260px}
    th,td{border:1px solid #b9d5ed;padding:4px}
    th,.material-cell-shaded{background:#d9e9fa}
    figure{margin:8px 0}
    img,svg.diagram{width:100%;height:auto}
    figcaption{font-size:.9rem}
    .number-line{padding:35px 14px}
    .number-line-axis{display:block;position:relative;border-top:2px solid}
    .number-line-axis:after{content:'';position:absolute;right:0;top:-5px;width:7px;height:7px;border-top:2px solid;border-right:2px solid;transform:rotate(45deg)}
    .number-line-mark{position:absolute;top:-6px;width:2px;height:10px;background:currentColor}
    .number-line-mark span{position:absolute;left:50%;transform:translateX(-50%);font-size:.9rem;white-space:nowrap}
    .number-line-above{bottom:11px}.number-line-below{top:11px}
    .board{flex:1;min-height:0;min-width:0;display:flex;flex-direction:column;background:white}
    .bar{border-bottom:1px solid #d9e7f4;gap:2px;padding:6px;justify-content:center}
    [data-action=undo]{margin-left:auto}
    .sheet{position:relative;min-height:0;flex:1;background-image:linear-gradient(#dbe9f8 1px,transparent 1px),linear-gradient(90deg,#dbe9f8 1px,transparent 1px)}
    canvas{position:absolute;inset:0;width:100%;height:100%;cursor:crosshair;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
    footer{font-size:.875rem;color:#446480;text-align:center;padding:6px;flex:none;background:#f2f8ff}
    @media(max-width:990px){.bar button{padding:6px;min-width:0;flex:1}.bar button span{display:none}}
    @media(max-width:740px),(max-height:520px){
      dialog{width:100%;height:100vh;height:100dvh;border-radius:0;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
      aside{padding:10px 14px;flex-basis:35%}
      header{padding:4px 12px 4px 14px}
      header button{padding:5px}
      .bar{padding:3px 5px}
      footer{padding:4px}
    }
    @media(max-width:620px),(orientation:portrait) and (max-width:900px){
      .work{flex-direction:column}
      aside{flex:0 1 auto;max-height:35%;min-height:0}
      aside:has(.diagram){max-height:40%}
      aside svg.diagram{display:block;height:min(17vh,138px);height:min(17dvh,138px)}
      .board{flex:1 0 40%}
    }
    @media(max-width:350px){header strong svg{display:none}}
  `;
  // Reuse only pre-answer material. A diagram uses its stated starting conditions.
  function reference(q){
    const options=q.options?.map(o=>'<li>'+esc(o)+'</li>').join('');
    const steps=q.steps?.map(s=>'<li>'+esc(s.label)+' ____ '+esc(s.unit??'')+'</li>').join('');
    const g=figureByQuestion.get(q.id);
    let picture='';
    if (g && !hasQuestionVisual(q)){
      const m=g.setup(q,false,'pad');
      const {svg}=m.draw(m.controls.map(c=>c.value));
      picture=`<svg class="diagram" role="img" aria-label="${esc(g.title)}" viewBox="${m.viewBox??'0 0 360 220'}">${svg}</svg>`;
    }
    return '<p>'+esc(q.prompt)+'</p>'+picture+readingMaterial(q,true)+
      (steps?'<ol>'+steps+'</ol>':'')+(options?'<ol type="A">'+options+'</ol>':'');
  }

  // The canvas always has square units. Fit existing ink after rotation without
  // stretching geometry, and use the same inverse transform for pen and eraser.
  function fit(strokes,width,height){
    let left=0,top=0,right=0,bottom=0;
    for (const stroke of strokes) for (const [x,y] of stroke.points){
      left=Math.min(x,left); top=Math.min(y,top); right=Math.max(x,right); bottom=Math.max(y,bottom);
    }
    const scale=Math.min(1,width/(right-left+3),height/(bottom-top+3));
    return {scale,x:-left*scale,y:-top*scale};
  }

  customElements.define('study-pad',class extends HTMLElement {
    connectedCallback(){
      const q=questionById.get(this.dataset.id);
      if (!q || this.shadowRoot) return;
      const root=this.attachShadow({mode:'open'});
      root.innerHTML=`<style>${style}</style>
        <button class="launch" type="button" aria-haspopup="dialog" aria-controls="pad">${glyph('pad')}草稿纸</button>
        <dialog id="pad" aria-labelledby="title" aria-describedby="note">
          <header><strong id="title">${glyph('pad')}随手草稿纸</strong>
            <button type="button" aria-expanded="true" aria-controls="source">${glyph('read')}原题</button>
            <button type="button" class="close" autofocus>${glyph('close')}关闭</button>
          </header>
          <div class="work">
            <aside id="source" aria-label="原题" tabindex="0"></aside>
            <div class="board">
              <div class="bar" role="group" aria-label="画笔与编辑工具">
                ${tools.map(([action,label],index)=>`<button type="button" title="${label}" aria-label="${label}" data-action="${action}"
                 ${index<4?'aria-pressed="'+(index===0)+'"':''}>${glyph(colors[action]?'pen':action)}<span>${label}</span></button>`).join('')}
              </div>
              <div class="sheet"><canvas role="img" aria-label="可用手指或笔在方格纸上书写"></canvas></div>
              <footer id="note"><strong aria-live="polite"></strong> · 笔迹仅留在本页，刷新后清空</footer>
            </div>
          </div>
        </dialog>`;
      const find=s=>root.querySelector(s);
      this.launch=find('.launch');
      this.modal=find('dialog');
      if (!this.modal.showModal){this.hidden=true;return;}
      this.canvas=find('canvas');
      this.bar=find('.bar');
      this.mode='blue';
      this.log=sketches.get(q.id) ?? {actions:[],end:0};
      this.update();
      this.launch.onclick=()=>{
        const source=find('aside');
        if (!source.hasChildNodes()) source.innerHTML=reference(q);
        this.modal.showModal();
        this.resize();
        if (typeof ResizeObserver!=='undefined'){
          this.observer=new ResizeObserver(()=>this.resize());
          this.observer.observe(this.canvas);
        } else window.addEventListener('resize',this.resize);
      };
      find('.close').onclick=()=>this.modal.close();
      find('[aria-controls=source]').onclick=e=>{
        const panel=find('aside');
        panel.hidden=!panel.hidden;
        e.currentTarget.setAttribute('aria-expanded',String(!panel.hidden));
        this.resize();
      };
      this.modal.onclose=()=>{
        if (this.modal.open) return;
        this.detach();
        if (this.isConnected) this.launch.focus({preventScroll:true});
      };
      this.modal.onkeydown=e=>{
        e.stopPropagation();
        if ((e.metaKey || e.ctrlKey) && ['z','y'].includes(e.key.toLowerCase())){
          e.preventDefault();
          this.action(e.shiftKey || e.key.toLowerCase()==='y'?'redo':'undo');
        }
      };
      this.bar.onclick=e=>{
        const tool=e.target.closest('button');
        if (tool && !tool.disabled) this.action(tool.dataset.action);
      };
      this.canvas.onpointerdown=e=>this.start(e);
      this.canvas.onpointermove=e=>this.move(e);
      this.canvas.onpointerup=e=>{this.move(e); this.end(e)};
      this.canvas.onpointercancel=this.canvas.onlostpointercapture=e=>this.end(e);
    }
    disconnectedCallback(){
      if (this.modal?.open) this.modal.close();
      if (this.canvas) this.detach();
    }
    detach(){
      this.observer?.disconnect();
      window.removeEventListener('resize',this.resize);
      this.end();
      this.canvas.width=this.canvas.height=1;
    }

    visible(){
      const {actions,end}=this.log;
      let from=end;
      while (from && actions[from-1]) from--;
      return actions.slice(from,end);
    }
    update(){
      const {actions,end}=this.log;
      const ink=!!actions[end-1];
      this.launch.classList.toggle('ink',ink);
      this.launch.setAttribute('aria-label',ink?'草稿纸，已有笔迹':'草稿纸');
      this.shadowRoot.querySelector('footer strong').textContent=tools.find(([key])=>key===this.mode)[1];
      const disabled={undo:end===0,redo:end===actions.length,clear:!ink};
      for (const b of this.bar.querySelectorAll('button')){
        const a=b.dataset.action;
        if (a in disabled) b.disabled=disabled[a];
        else b.setAttribute('aria-pressed',String(this.mode===a));
      }
    }
    record(stroke){
      const log=this.log;
      log.actions.length=log.end;
      log.actions[log.end++]=stroke;
      sketches.set(this.dataset.id,log);
      this.update();
    }
    action(a){
      this.end();
      if (a==='undo') this.log.end=Math.max(0,this.log.end-1);
      else if (a==='redo') this.log.end=Math.min(this.log.actions.length,this.log.end+1);
      else if (a==='clear') this.record(null);
      else {
        this.mode=a;
        this.update();
        return;
      }
      this.update();
      this.resize();
    }
    resize=()=>{
      if (!this.modal.open) return;
      const canvas=this.canvas,{width,height}=canvas.getBoundingClientRect();
      if (!width || !height) return;
      this.end();
      const dpr=Math.min(window.devicePixelRatio || 1,2.5);
      canvas.width=Math.round(width*dpr);
      canvas.height=Math.round(height*dpr);
      const visible=this.visible();
      const {x,y,scale}=this.transform=fit(visible,width,height);
      canvas.parentElement.style.backgroundSize=(24*scale)+'px '+(24*scale)+'px';
      canvas.parentElement.style.backgroundPosition=x+'px '+y+'px';
      const ctx=this.ctx=canvas.getContext('2d');
      ctx.setTransform(dpr*scale,0,0,dpr*scale,dpr*x,dpr*y);
      ctx.lineCap=ctx.lineJoin='round';
      for (const stroke of visible) this.draw(stroke);
    };
    draw(stroke,from=0){
      const {color,size,points}=stroke,c=this.ctx;
      c.globalCompositeOperation=color?'source-over':'destination-out';
      c.lineWidth=size;
      c.fillStyle=c.strokeStyle=color || '#000';
      c.beginPath();
      const [x,y]=points[from];
      if (points.length===1){
        c.arc(x,y,size/2,0,Math.PI*2);
        c.fill();
      } else {
        c.moveTo(x,y);
        for (let i=from+1;i<points.length;i++) c.lineTo(...points[i]);
        c.stroke();
      }
    }
    point(e,rect){
      const {x,y,scale}=this.transform;
      return [(Math.max(0,Math.min(rect.width,e.clientX-rect.left))-x)/scale,
              (Math.max(0,Math.min(rect.height,e.clientY-rect.top))-y)/scale];
    }
    start(e){
      if (!e.isPrimary || this.pending || (e.button!==0 && e.button!==5) || !this.ctx) return;
      e.preventDefault();
      this.canvas.setPointerCapture(e.pointerId);
      const erase=this.mode==='erase' || e.button===5;
      this.idDown=e.pointerId;
      this.pending={color:erase?null:colors[this.mode]??colors.blue,size:(erase?24:2.5)/this.transform.scale,
        points:[this.point(e,this.canvas.getBoundingClientRect())]};
      this.draw(this.pending);
    }
    move(e){
      if (!this.pending || e.pointerId!==this.idDown) return;
      const stroke=this.pending,pts=stroke.points;
      const rect=this.canvas.getBoundingClientRect();
      if (this.mode==='line' && stroke.color){
        pts[1]=this.point(e,rect);
        const c=this.ctx;
        c.save();
        c.resetTransform();
        c.clearRect(0,0,this.canvas.width,this.canvas.height);
        c.restore();
        for (const previous of this.visible()) this.draw(previous);
        this.draw(stroke);
        return;
      }
      const from=pts.length-1;
      const events=e.getCoalescedEvents?.();
      for (const sample of events?.length?events:[e]){
        const [a,b]=pts[pts.length-1],p=this.point(sample,rect);
        if (Math.hypot(p[0]-a,p[1]-b)*this.transform.scale>.4) pts.push(p);
      }
      if (pts.length>from+1) this.draw(stroke,from);
    }
    end(e){
      if (!this.pending || (e && e.pointerId!==this.idDown)) return;
      this.record(this.pending);
      this.pending=null;
    }
  });
}
