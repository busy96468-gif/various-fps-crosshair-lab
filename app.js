(() => {
  const COLORS = ['#ffffff', '#9ca3af', '#dc2626', '#6e1026', '#d97724', '#00f0ff', '#22c55e'];
  const YAW = { val: 0.07, cs: 0.022, apex: 0.022, ow: 0.0066, pubg: 0.0022 };
  const SAVE_KEY = 'varfps_atk_split_v1';
  const $ = (id) => document.getElementById(id);

  let state = { color: '#ffffff', outline: true, outT: 1, dot: 1, lenX: 5, lenY: 5, thick: 2, gap: 3, alpha: 1, tShape: false, moveErr: false, fireErr: false };
  let zoom = 1, map = 'range', dummy = true, toastTimer = null;
  let rollPages = [], pageIdx = -1, selectedRollIdx = -1;

  const notify = (msg) => {
    const el = $('liveToast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 1400);
  };
  const codeOf = (s) => `0;P;c;${Math.max(0, COLORS.indexOf(s.color))};h;${s.dot ? 1 : 0};0t;${s.outline ? s.outT : 0};0l;${s.lenX};0v;${s.lenY};0o;${s.gap};0a;${s.alpha};1m;${s.moveErr ? 1 : 0};1f;${s.fireErr ? 1 : 0};s;${s.tShape ? 1 : 0}`;
  const pxSizeOf = (s) => {
    const spanX = (s.gap + s.lenX) * 2 + s.thick;
    const spanY = (s.gap + s.lenY) * (s.tShape ? 1 : 2) + s.thick;
    return Math.max(s.dot ? 3 : 2, spanX, spanY);
  };

  function draw(ctx, w, h, s, sc, bgMap, showDummy, transparent, isMini = false) {
    ctx.clearRect(0, 0, w, h);
    if (!transparent) {
      ctx.fillStyle = bgMap === 'light' ? '#eef0f4' : bgMap === 'gray' ? '#525660' : bgMap === 'dark' ? '#0c0d10' : '#1f2126';
      ctx.fillRect(0, 0, w, h);
      if (showDummy) {
        const botScale = isMini ? 0.68 : 1;
        const cx = w / 2;
        const cy = h / 2 + 39 * botScale;
        const dark = bgMap !== 'light';
        const armor = dark ? 'rgba(20, 22, 28, 0.92)' : 'rgba(31, 35, 44, 0.86)';
        const trim = dark ? 'rgba(255, 255, 255, 0.34)' : 'rgba(17, 24, 39, 0.45)';

        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(botScale, botScale);

        // Torso & angled shoulder pads
        ctx.fillStyle = armor;
        ctx.beginPath();
        ctx.moveTo(-34, 56);
        ctx.lineTo(-28, -4);
        ctx.lineTo(-11, -16);
        ctx.lineTo(11, -16);
        ctx.lineTo(28, -4);
        ctx.lineTo(34, 56);
        ctx.closePath();
        ctx.fill();

        // Chest core & collar trim
        ctx.strokeStyle = trim;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = 'rgba(185, 28, 52, 0.45)';
        ctx.fillRect(-5, 6, 10, 18);

        // Neck & Range Bot head shell
        ctx.fillStyle = armor;
        ctx.fillRect(-8, -26, 16, 12);
        ctx.beginPath();
        ctx.moveTo(-15, -48);
        ctx.lineTo(0, -58);
        ctx.lineTo(15, -48);
        ctx.lineTo(13, -25);
        ctx.lineTo(-13, -25);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Glowing eye/visor slit
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(-10, -42, 20, 5);

        // Headshot hitbox ring (centered on crosshair)
        ctx.strokeStyle = dark ? 'rgba(217, 119, 36, 0.85)' : 'rgba(185, 28, 52, 0.72)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(0, -39, 21, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }
    const cx = w / 2, cy = h / 2, g = s.gap * sc, t = Math.max(1, s.thick * sc), o = s.outline ? s.outT * sc : 0;
    const rect = (x, y, rw, rh) => {
      if (rw <= 0 || rh <= 0) return;
      if (o > 0) { ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillRect(x - o, y - o, rw + o * 2, rh + o * 2); }
      ctx.globalAlpha = s.alpha; ctx.fillStyle = s.color; ctx.fillRect(x, y, rw, rh); ctx.globalAlpha = 1;
    };
    if (!s.tShape) rect(cx - t / 2, cy - g - s.lenY * sc, t, s.lenY * sc);
    rect(cx - t / 2, cy + g, t, s.lenY * sc);
    rect(cx - g - s.lenX * sc, cy - t / 2, s.lenX * sc, t);
    rect(cx + g, cy - t / 2, s.lenX * sc, t);
    if (s.dot) rect(cx - sc * 1.5, cy - sc * 1.5, sc * 3, sc * 3);
  }

  function makeRollBatch() {
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    return Array.from({ length: 12 }, (_, i) => {
      const lx = Math.floor(Math.random() * 10);
      return {
        color: pick(COLORS), outline: true, outT: pick([0, 1, 2]), dot: pick([0, 1]),
        lenX: lx, lenY: pick([lx, Math.floor(Math.random() * 10)]), thick: pick([1, 2, 3]),
        gap: Math.floor(Math.random() * 8), alpha: pick([0.85, 1]),
        tShape: Math.random() < 0.25, moveErr: false, fireErr: false, label: `Roll #${i + 1}`
      };
    });
  }

  function renderRollPage() {
    const items = rollPages[pageIdx] || [];
    const grid = $('rollGrid'); grid.innerHTML = '';
    $('pageInfo').textContent = `Page ${pageIdx + 1} / ${rollPages.length}`;
    $('prevPageBtn').disabled = pageIdx <= 0;
    $('nextPageBtn').disabled = pageIdx >= rollPages.length - 1;

    items.forEach((item, i) => {
      const card = document.createElement('div');
      card.className = `card${i === selectedRollIdx ? ' active' : ''}`;
      const cv = document.createElement('canvas'); cv.width = 160; cv.height = 84;
      draw(cv.getContext('2d'), 160, 84, item, 1, 'range', true, false, true);
      const meta = document.createElement('div'); meta.className = 'card-meta';
      meta.innerHTML = `<span>${item.label}</span><span class="px-badge">${pxSizeOf(item)} px</span>`;
      card.append(cv, meta);
      card.addEventListener('click', () => {
        selectedRollIdx = i;
        state = Object.assign({}, item);
        sync();
        renderRollPage();
        notify(`Loaded ${item.label}`);
      });
      grid.append(card);
    });
  }

  function renderRoll() {
    rollPages.push(makeRollBatch());
    pageIdx = rollPages.length - 1;
    selectedRollIdx = -1;
    renderRollPage();
  }

  function renderEditor() {
    const defs = [['lenX','Len X',0,14],['lenY','Len Y',0,14],['thick','Thick',1,6],['gap','Gap',0,12],['outT','Outline',0,3]];
    $('editorSliders').innerHTML = defs.map(([k,l,min,max]) => `<div class="field"><label><span>${l}</span><span>${state[k]}</span></label><input type="range" min="${min}" max="${max}" value="${state[k]}" data-k="${k}" /></div>`).join('');
    $('editorSliders').querySelectorAll('input').forEach((inp) => inp.addEventListener('input', (e) => { state[e.target.dataset.k] = Number(e.target.value); sync(); }));
    $('swatchRow').innerHTML = COLORS.map((c) => `<button type="button" class="swatch ${state.color === c ? 'active' : ''}" style="background:${c}" data-c="${c}"></button>`).join('');
    $('swatchRow').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { state.color = b.dataset.c; sync(); }));
  }

  function updateSens() {
    const dpi = Math.max(1, Number($('dpiInp').value) || 400);
    const s = Math.max(0, Number($('sensInp').value) || 0);
    const deg = s * (YAW[$('fromGame').value] || 0.07);
    $('sensOut').textContent = (deg / (YAW[$('toGame').value] || 0.022)).toFixed(3);
    $('edpiOut').textContent = (dpi * (deg / YAW.val)).toFixed(0);
    $('cmOut').textContent = deg > 0 ? ((360 / (dpi * deg)) * 2.54).toFixed(1) : '-';
  }

  function sync() {
    const cv = $('previewCanvas');
    draw(cv.getContext('2d'), cv.width, cv.height, state, zoom, map, dummy, false, false);
    $('codeOut').textContent = codeOf(state);
    $('chkOutline').checked = state.outline; $('chkT').checked = state.tShape; $('chkMove').checked = state.moveErr; $('chkFire').checked = state.fireErr;
    renderEditor();
  }

  function copy(text, msg) {
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).then(() => notify(msg)).catch(() => notify('Copy blocked')); return; }
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); notify(msg); } catch (_) { notify('Copy blocked'); }
    ta.remove();
  }

  const pfp = $('pfpImg');
  pfp.addEventListener('error', () => { if (!pfp.dataset.tried) { pfp.dataset.tried = '1'; pfp.src = './garou.jpg'; } });

  document.querySelectorAll('.nav-btn').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach((x) => x.classList.remove('active')); b.classList.add('active');
    ['roll','editor','sens','saved','decode'].forEach((p) => $('pane-' + p).classList.toggle('hidden', p !== b.dataset.tab));
    if (b.dataset.tab === 'saved') {
      const list = JSON.parse(localStorage.getItem(SAVE_KEY) || '[]');
      $('savedGrid').innerHTML = list.length ? list.map((_, idx) => `<div class="card" data-i="${idx}">Saved #${idx + 1}</div>`).join('') : '<div style="color:var(--dim);font-size:0.84rem;">No saved presets yet.</div>';
      $('savedGrid').querySelectorAll('[data-i]').forEach((el) => el.addEventListener('click', () => { state = Object.assign({}, list[el.dataset.i]); sync(); notify('Loaded'); }));
    }
  }));

  document.querySelectorAll('#zoomGroup button').forEach((b) => b.addEventListener('click', () => { document.querySelectorAll('#zoomGroup button').forEach((x) => x.classList.remove('active')); b.classList.add('active'); zoom = Number(b.dataset.zoom); sync(); }));
  document.querySelectorAll('#mapGroup [data-map]').forEach((b) => b.addEventListener('click', () => { document.querySelectorAll('#mapGroup [data-map]').forEach((x) => x.classList.remove('active')); b.classList.add('active'); map = b.dataset.map; sync(); }));
  $('dummyBtn').addEventListener('click', () => { dummy = !dummy; $('dummyBtn').textContent = `Bot: ${dummy ? 'ON' : 'OFF'}`; sync(); });
  $('chkOutline').addEventListener('change', (e) => { state.outline = e.target.checked; sync(); });
  $('chkT').addEventListener('change', (e) => { state.tShape = e.target.checked; sync(); });
  $('chkMove').addEventListener('change', (e) => { state.moveErr = e.target.checked; sync(); });
  $('chkFire').addEventListener('change', (e) => { state.fireErr = e.target.checked; sync(); });
  $('rollTopBtn').addEventListener('click', () => { renderRoll(); notify('Rolled 12'); });
  $('rollInlineBtn').addEventListener('click', () => { renderRoll(); notify('Rolled 12'); });
  $('prevPageBtn').addEventListener('click', () => { if (pageIdx > 0) { pageIdx--; selectedRollIdx = -1; renderRollPage(); } });
  $('nextPageBtn').addEventListener('click', () => { if (pageIdx < rollPages.length - 1) { pageIdx++; selectedRollIdx = -1; renderRollPage(); } });
  $('copyCodeBtn').addEventListener('click', () => copy(codeOf(state), 'Code copied'));
  $('copyLinkBtn').addEventListener('click', () => copy(`${location.href.split('#')[0]}#code=${encodeURIComponent(codeOf(state))}`, 'Link copied'));
  $('saveBtn').addEventListener('click', () => { const list = JSON.parse(localStorage.getItem(SAVE_KEY) || '[]'); list.unshift(Object.assign({}, state)); localStorage.setItem(SAVE_KEY, JSON.stringify(list.slice(0, 18))); notify('Saved'); });
  $('pngBtn').addEventListener('click', () => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; draw(c.getContext('2d'), 256, 256, state, 2, 'range', false, true); const a = document.createElement('a'); a.download = 'various-crosshair.png'; a.href = c.toDataURL(); a.click(); });
  $('decodeBtn').addEventListener('click', () => {
    const p = $('decodeInp').value.trim().split(';');
    if (!p.includes('P')) { $('decodeMsg').textContent = 'Invalid code.'; return; }
    const n = (k, d) => { const i = p.indexOf(k); return i > -1 && !Number.isNaN(Number(p[i + 1])) ? Number(p[i + 1]) : d; };
    state = Object.assign({}, state, { color: COLORS[n('c',0) % COLORS.length], dot: n('h',0), outT: n('0t',1), lenX: n('0l',5), lenY: n('0v',5), gap: n('0o',3), alpha: n('0a',1), moveErr: !!n('1m',0), fireErr: !!n('1f',0), tShape: !!n('s',0) });
    sync(); $('decodeMsg').textContent = 'Applied.'; notify('Code applied');
  });
  ['fromGame','toGame','dpiInp','sensInp'].forEach((id) => $(id).addEventListener('input', updateSens));

  renderRoll(); sync(); updateSens();
})();