/* Originais temporários, limitados a 32 MiB. Só o recorte vai para a ficha. */
(() => {
  const cache = new Map();
  window.enquadrar = async function(source, tipo, proporcao) {
    const anterior = cache.get(source);
    const file = anterior?.file || source;
    const local = file instanceof Blob;
    if (local ? !/^image\/(png|jpeg|webp)$/.test(file.type) : !/^data:image\/(png|jpeg|webp);base64,/.test(file))
      throw Error("Escolha uma imagem PNG, JPG ou WebP.");
    const img = new Image();
    img.src = local ? URL.createObjectURL(file) : file;
    try { await img.decode(); }
    catch { throw Error("Não foi possível abrir essa imagem."); }
    finally { if (local) URL.revokeObjectURL(img.src); }

    const perfil = tipo === 'Perfil', fixo = perfil || tipo === 'Retrato', hab = tipo === 'Habilidade';
    const dialog = document.createElement('dialog');
    dialog.id = 'enquadrar';
    dialog.setAttribute('aria-labelledby','eqTitulo');
    dialog.innerHTML = `
      <header><strong id="eqTitulo">Enquadrar imagem</strong><span></span></header>
      <div class="eqArea"><div class="eqQuadro"><canvas tabindex="0" aria-label="Mover imagem com as setas ou arrastando"></canvas></div></div>
      <p>Arraste para mover. Use a pinça ou a roda do mouse para ajustar o zoom.</p>
      <label>Zoom <input type="range" min="10" max="600" step="1"><output></output></label>
      <div class="eqOp"><select aria-label="Formato do recorte">
        <option value="0">Original</option><option value="1">Quadrado 1:1</option>
        <option value="0.8">Retrato 4:5</option><option value="1.333333">Foto 4:3</option>
        <option value="1.777778">Amplo 16:9</option><option value="3">Faixa 3:1</option>
      </select><button id="eqGirar">Girar 90°</button><button id="eqReset">Restaurar</button></div>
      <div class="eqOp"><button id="eqFit">Imagem inteira</button><button id="eqFill">Preencher</button></div>
      <footer><button id="eqCancel">Cancelar</button><button id="eqOk">Aplicar recorte</button></footer>`;
    const el = s => dialog.querySelector(s), canvas = el('canvas'), range = el('input'), sel = el('select');
    el('header span').textContent = tipo;
    if (perfil) el('.eqQuadro').classList.add('eqRound');
    sel.hidden = fixo;
    if (proporcao) sel.add(new Option('Capa atual',proporcao));
    const initial = fixo ? (perfil ? '1' : '0.8') : proporcao ? String(proporcao) : '0';
    let angle, x, y, zoom, w, h, iw, ih, fit, fill;
    function paint(c) {
      const ctx = c.getContext('2d');
      ctx.save();
      ctx.fillStyle = '#090910'; ctx.fillRect(0,0,c.width,c.height);
      ctx.scale(c.width/w,c.height/h);
      ctx.translate(w*(.5+x),h*(.5+y));
      ctx.rotate(angle*Math.PI/2);
      ctx.imageSmoothingQuality = 'high';
      ctx.scale(fit*zoom,fit*zoom);
      ctx.drawImage(img,-img.width/2,-img.height/2);
      ctx.restore();
    }
    function draw(){
      const limit = (v,n) => Math.min(n,Math.max(-n,v));
      x = limit(x,.5 + iw*fit*zoom*.4/w);
      y = limit(y,.5 + ih*fit*zoom*.4/h);
      range.value = Math.round(zoom*100);
      el('output').textContent = range.value+'%';
      paint(canvas);
    }
    function frame(){
      iw = angle%2 ? img.height : img.width; ih = angle%2 ? img.width : img.height;
      const ratio = +sel.value || iw/ih;
      w = canvas.width = Math.max(1,Math.round(1000*Math.min(1,ratio)));
      h = canvas.height = Math.max(1,Math.round(1000*Math.min(1,1/ratio)));
      fit = Math.min(w/iw,h/ih); fill = Math.max(w/iw,h/ih)/fit;
      range.max = Math.max(600,Math.ceil(fill*150));
      x = y = 0; zoom = fixo || proporcao && +sel.value===proporcao ? fill : 1;
      draw();
    }
    function reset(){ angle=0; sel.value=initial; frame(); }
    reset();
    if (anterior && anterior.tipo===tipo){
      angle=anterior.angle; sel.value=anterior.format;
      if (sel.selectedIndex<0) sel.value=initial;
      frame(); ({x,y,zoom}=anterior); draw();
    }
    sel.onchange=frame;
    el('#eqReset').onclick=reset;
    el('#eqGirar').onclick=()=>{angle=(angle+1)%4; frame();};
    el('#eqFit').onclick=()=>{x=y=0;zoom=1;draw();};
    el('#eqFill').onclick=()=>{x=y=0;zoom=fill;draw();};
    function scale(z, cx=0, cy=0){
      z=Math.min(range.max/100,Math.max(.1,z));
      x=cx+(x-cx)*z/zoom; y=cy+(y-cy)*z/zoom; zoom=z; draw();
    }
    range.oninput=()=>scale(range.value/100);
    canvas.onwheel=e=>{
      e.preventDefault();
      const b=canvas.getBoundingClientRect();
      scale(zoom*Math.exp(-e.deltaY*.0015),(e.clientX-b.left)/b.width-.5,(e.clientY-b.top)/b.height-.5);
    };
    canvas.onkeydown=e=>{
      if (!e.key.startsWith('Arrow')) return;
      e.preventDefault();
      x+=.01*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));
      y+=.01*((e.key==='ArrowDown')-(e.key==='ArrowUp')); draw();
    };
    const pointers=new Map();
    function gesture(){
      const [a,b=a]=pointers.values();
      return [(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)];
    }
    canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);};
    canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>pointers.delete(e.pointerId);
    canvas.onpointermove=e=>{
      if(!pointers.has(e.pointerId)) return;
      const [a,b,d]=gesture(), rect=canvas.getBoundingClientRect();
      pointers.set(e.pointerId,e);
      const [u,v,l]=gesture();
      x+=(u-a)/rect.width;y+=(v-b)/rect.height;
      scale(d ? zoom*l/d : zoom,(u-rect.left)/rect.width-.5,(v-rect.top)/rect.height-.5);
    };
    function exportar(){
      const c=document.createElement('canvas');
      let lado=perfil?192:fixo?300:hab?640:900, out;
      for(let i=0;i<5;i++){
        c.width=Math.max(1,Math.round(w*lado/1000)); c.height=Math.max(1,Math.round(h*lado/1000));
        paint(c); out=c.toDataURL('image/jpeg',.82-i*.08);
        if(out.length<=(hab?65000:190000)) break;
        lado=Math.round(lado*.82);
      }
      if(!out.startsWith('data:image/jpeg') || out.length>290000) throw Error('Não foi possível salvar o recorte.');
      if(local){
        cache.set(out,{file,tipo,x,y,zoom,angle,format:sel.value});
        while(cache.size>20 || [...cache.values()].reduce((n,v)=>n+v.file.size,0)>33554432)
          cache.delete(cache.keys().next().value);
      }
      return out;
    }
    document.body.append(dialog);
    try {
      const ok=await new Promise(resolve=>{
        dialog.onclose=()=>resolve(dialog.returnValue==='ok');
        el('#eqCancel').onclick=()=>dialog.close();
        el('#eqOk').onclick=()=>dialog.close('ok');
        dialog.showModal();
      });
      return ok ? exportar() : null;
    } finally {dialog.remove();}
  };
  window.enquadrar.limpar = () => cache.clear();
})();
