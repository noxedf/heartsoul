/* Recorte local de imagens enviadas ao perfil e à ficha. */
(function () {
  "use strict";

  let fila = Promise.resolve();
  const limitar = (valor, minimo, maximo) => Math.max(minimo, Math.min(maximo, valor));

  function enquadramento(largura, altura, proporcao, zoom, horizontal, vertical) {
    const w = Math.min(largura, altura * proporcao) / zoom;
    const h = w / proporcao;
    return [(largura - w) * horizontal, (altura - h) * vertical, w, h];
  }

  function desenhar(canvas, imagem, area, lado, quadrado) {
    const [x, y, origemW, origemH] = area;
    const escala = Math.min(1, lado / Math.max(origemW, origemH));
    const w = Math.max(1, Math.round(origemW * escala));
    const h = Math.max(1, Math.round(origemH * escala));
    canvas.width = quadrado ? lado : w;
    canvas.height = quadrado ? lado : h;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(imagem, x, y, origemW, origemH, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
  }

  function exportar(imagem, area, opcoes, inteira) {
    const canvas = document.createElement("canvas");
    let lado = opcoes.lado;
    let qualidade = 0.82;
    let url;
    for (let tentativa = 0; tentativa < 5; tentativa++) {
      desenhar(canvas, imagem, area, lado, inteira && opcoes.quadrado);
      url = canvas.toDataURL("image/jpeg", qualidade);
      if (url.length <= opcoes.alvo) break;
      qualidade = Math.max(0.5, qualidade - 0.08);
      lado = Math.round(lado * 0.82);
    }
    if (url.length > 290000 || !url.startsWith("data:image/jpeg;")) {
      throw new Error("A imagem ainda está grande demais. Escolha um recorte menor.");
    }
    return url;
  }

  function abrirEditor(imagem, opcoes) {
    const dialogo = document.createElement("dialog");
    const foco = document.activeElement;
    dialogo.className = "sh-crop";
    dialogo.setAttribute("aria-labelledby", "shCropTitulo");
    dialogo.innerHTML = `
      <h2 id="shCropTitulo">Recortar imagem</h2>
      <p>Arraste a imagem ou use os controles para ajustar o enquadramento.</p>
      <div class="sh-crop-previa"><canvas role="img" aria-label="Prévia do recorte"></canvas></div>
      <div class="sh-crop-controles">
        <label>Formato<select name="formato">
          <option value="original">Proporção original</option>
          <option value="1">Quadrado</option>
          <option value="1.7777777778">Horizontal (16:9)</option>
          <option value="0.75">Vertical (3:4)</option>
        </select></label>
        <label>Zoom<input name="zoom" type="range" min="100" max="400" value="100"></label>
        <label>Posição horizontal<input name="horizontal" type="range" min="0" max="100" step="0.1" value="50"></label>
        <label>Posição vertical<input name="vertical" type="range" min="0" max="100" step="0.1" value="50"></label>
      </div>
      <p class="sh-crop-erro" role="status"></p>
      <div class="sh-crop-acoes">
        <button type="button" data-acao="cancelar">Cancelar</button>
        <button type="button" data-acao="inteira">Usar imagem inteira</button>
        <button type="button" data-acao="recorte">Aplicar recorte</button>
      </div>`;
    const canvas = dialogo.querySelector("canvas");
    const campo = nome => dialogo.querySelector('[name="' + nome + '"]');
    const [formato, zoom, horizontal, vertical] = ["formato", "zoom", "horizontal", "vertical"].map(campo);
    const largura = imagem.naturalWidth;
    const altura = imagem.naturalHeight;
    const original = [0, 0, largura, altura];
    const erro = dialogo.querySelector(".sh-crop-erro");
    let area, arraste, resultado = null;
    formato.value = opcoes.quadrado ? "1" : "original";
    formato.disabled = Boolean(opcoes.quadrado);

    function mostrar() {
      const proporcao = formato.value === "original" ? largura / altura : Number(formato.value);
      area = enquadramento(largura, altura, proporcao, Number(zoom.value) / 100,
        Number(horizontal.value) / 100, Number(vertical.value) / 100);
      desenhar(canvas, imagem, area, 720, false);
    }
    dialogo.addEventListener("input", mostrar);
    canvas.addEventListener("pointerdown", e => {
      if (arraste || e.button !== 0) return;
      arraste = {
        id: e.pointerId, x: e.clientX, y: e.clientY, h: Number(horizontal.value), v: Number(vertical.value),
        w: area[2], a: area[3], vista: canvas.getBoundingClientRect()
      };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", e => {
      if (!arraste || e.pointerId !== arraste.id) return;
      const mover = (atual, inicio, posicao, recorte, dimensao, vista) => {
        const sobra = dimensao - recorte;
        return sobra > 0 && vista > 0 ?
          limitar(posicao - (atual - inicio) * recorte * 100 / (vista * sobra), 0, 100) : posicao;
      };
      horizontal.value = mover(e.clientX, arraste.x, arraste.h, arraste.w, largura, arraste.vista.width);
      vertical.value = mover(e.clientY, arraste.y, arraste.v, arraste.a, altura, arraste.vista.height);
      mostrar();
    });
    canvas.addEventListener("lostpointercapture", () => { arraste = null; });

    return new Promise((resolve, reject) => {
      function fechar() { dialogo.close(); }
      window.addEventListener("hashchange", fechar);
      dialogo.addEventListener("close", () => {
        window.removeEventListener("hashchange", fechar);
        dialogo.remove();
        if (foco && foco.isConnected) foco.focus();
        resolve(resultado);
      }, { once: true });
      dialogo.addEventListener("click", e => {
        const acao = e.target.dataset.acao;
        if (!acao) return;
        if (acao !== "cancelar") {
          try {
            resultado = exportar(imagem, acao === "inteira" ? original : area, opcoes, acao === "inteira");
          } catch (falha) {
            erro.textContent = falha.message;
            return;
          }
        }
        fechar();
      });
      document.body.appendChild(dialogo);
      try {
        mostrar();
        dialogo.showModal();
      } catch (falha) {
        window.removeEventListener("hashchange", fechar);
        dialogo.remove();
        reject(falha);
      }
    });
  }

  async function selecionar(file, opcoes) {
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) throw new Error("Use PNG, JPG ou WebP.");
    if (opcoes.valida && !opcoes.valida()) return null;
    const url = URL.createObjectURL(file);
    try {
      const imagem = await new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => reject(new Error("Não consegui abrir essa imagem."));
        im.src = url;
      });
      if (opcoes.valida && !opcoes.valida()) return null;
      return await abrirEditor(imagem, opcoes);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  window.SHRecorte = {
    escolher(file, opcoes) {
      const tarefa = fila.then(() => selecionar(file, opcoes));
      fila = tarefa.catch(() => {});
      return tarefa;
    }
  };
})();

