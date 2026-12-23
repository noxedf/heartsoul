/* Painel do Mestre único: alterna entre HeartSoul e Shinigamis & Hollows.
   Os cargos continuam independentes (hsUsers.role e users.role): cada aba só abre para quem é mestre naquele sistema.
   Cada painel só começa a ler dados na primeira vez em que a aba é aberta. */
(function () {
  const $ = id => document.getElementById(id);
  const KEY = 'hsMasterSystem';
  const NAMES = { hs: 'HeartSoul', sh: 'Shinigamis & Hollows' };

  guardPage(null, async (user, profile) => {
    renderTopbar(profile);
    const can = { hs: profile.role === 'master', sh: false };
    try { can.sh = (await db.collection('users').doc(user.uid).get()).data()?.role === 'master'; } catch (e) { /* sem perfil espiritual */ }

    if (!can.hs && !can.sh) {
      $('sysDenied').hidden = false;
      document.querySelector('.page-head p').hidden = true;
      return;
    }

    const sw = $('sysSwitch'), note = $('sysNote'), started = {};
    const panels = { hs: $('sysHS'), sh: $('sysSH') };
    const btns = { hs: $('sysBtnHS'), sh: $('sysBtnSH') };
    sw.hidden = false;
    Object.keys(btns).forEach(k => {
      if (!can[k]) {
        btns[k].setAttribute('aria-disabled', 'true');
        btns[k].title = 'Sem cargo de mestre em ' + NAMES[k];
        btns[k].insertAdjacentHTML('beforeend', '<em class="sys-lock">sem acesso</em>');
      }
    });

    function pill(sys) {
      const b = btns[sys];
      sw.style.setProperty('--x', b.offsetLeft + 'px');
      sw.style.setProperty('--w', b.offsetWidth + 'px');
    }

    function show(sys, fromHash) {
      if (!can[sys]) {
        note.hidden = false;
        note.textContent = 'Esta conta não tem o cargo de mestre em ' + NAMES[sys] + '.';
        return;
      }
      note.hidden = true;
      document.documentElement.dataset.masterSys = sys;
      Object.keys(panels).forEach(k => {
        panels[k].hidden = k !== sys;
        btns[k].setAttribute('aria-selected', String(k === sys));
      });
      pill(sys);
      try { localStorage.setItem(KEY, sys); } catch (e) { /* ok */ }
      if (!fromHash) history.replaceState(null, '', sys === 'sh' ? '#espiritual' : '#hs');
      if (!started[sys]) {
        started[sys] = true;
        (sys === 'hs' ? window.startHSMaster : window.startSpiritMaster)(user, profile);
      }
    }

    sw.addEventListener('click', e => {
      const b = e.target.closest('button[data-sys]');
      if (b) show(b.dataset.sys);
    });
    sw.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const cur = btns.sh.getAttribute('aria-selected') === 'true' ? 'sh' : 'hs';
      const next = cur === 'hs' ? 'sh' : 'hs';
      show(next); btns[next].focus();
    });
    const fromUrl = () => {
      const h = location.hash.slice(1);
      return h === 'espiritual' || h === 'sh' ? 'sh' : h === 'hs' ? 'hs' : '';
    };
    addEventListener('hashchange', () => { const s = fromUrl(); if (s) show(s, true); });
    addEventListener('resize', () => pill(btns.sh.getAttribute('aria-selected') === 'true' ? 'sh' : 'hs'));

    let saved = ''; try { saved = localStorage.getItem(KEY) || ''; } catch (e) { /* ok */ }
    let first = fromUrl() || (can[saved] ? saved : '') || (can.hs ? 'hs' : 'sh');
    if (!can[first]) first = can.hs ? 'hs' : 'sh';
    show(first, true);
    const current = () => btns.sh.getAttribute('aria-selected') === 'true' ? 'sh' : 'hs';
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => pill(current()));
  });
})();
