(() => {
  const VAL_COLORS = [
    { name: 'White', hex: '#ffffff' },
    { name: 'Green', hex: '#00ff88' },
    { name: 'Yellow Green', hex: '#88ff00' },
    { name: 'Green Yellow', hex: '#d4ff00' },
    { name: 'Yellow', hex: '#ffff00' },
    { name: 'Cyan', hex: '#00f0ff' },
    { name: 'Pink', hex: '#ff66cc' },
    { name: 'Red', hex: '#ff3b5c' }
  ];
  const YAW = { val: 0.07, cs: 0.022, apex: 0.022, ow: 0.0066, pubg: 0.0022 };
  const SAVE_KEY = 'varfps_atk_split_v4';
  const $ = (id) => document.getElementById(id);

  // Publicly listed pro codes (kept verbatim when selected so edits don't alter them)
  const VERIFIED_PRESETS = [
    { label: 'TenZ', code: '0;s;1;P;c;5;h;0;m;1;0l;4;0o;2;0a;1;0f;0;1b;0;S;c;4;o;1' },
    { label: 'Demon1', code: '0;P;c;0;h;0;f;0;0l;3;0o;2;0a;1;0f;0;1b;0' },
    { label: 'ScreaM', code: '0;P;c;5;o;0.286;d;1;f;0;0t;0;0l;0;0o;0;0a;1;0f;0;1b;0' },
    { label: 'Less', code: '0;P;o;0;f;0;0t;1;0l;2;0o;0;0a;1;0f;0;1b;0' },
    { label: 'Zekken', code: '0;P;h;0;f;0;0t;1;0l;3;0o;1;0a;1;0f;0;1b;0' },
    { label: 'Jinggg', code: '0;s;1;P;c;1;o;1;0t;1;0l;2;0o;2;0a;1;0f;0;1b;0;S;c;5' },
    { label: 'aspas', code: '0;P;c;5;o;1;d;1;z;3;f;0;0b;0;1b;0' },
    { label: 'yay', code: '0;P;h;0;f;0;0l;4;0o;0;0a;1;0f;0;1b;0' },
    { label: 'n4rrate', code: '0;P;c;1;o;1;0t;1;0l;5;0o;2;0a;1;0f;0;1b;0' },
    { label: 'Sayf', code: '0;P;c;5;h;0;0l;2;0o;2;0a;1;0f;0;1b;0' },
    { label: 'Boaster', code: '0;P;c;1;o;1;d;1;0l;0;0o;2;0a;1;0f;0;1t;0;1l;0;1o;0;1a;0' },
    { label: 'Sacy', code: '0;P;h;0;f;0;0t;1;0l;4;0o;1;0a;1;0f;0;1t;3;1o;2;1a;1;1m;0;1f;0' },
    { label: 'Cryocells', code: '0;P;h;0;f;0;0l;4;0o;0;0a;1;0f;0;1b;0' },
    { label: 'Derke', code: '0;P;o;1;d;1;f;0;s;0;0t;0;0l;1;0o;0;0a;1;0f;0;1t;0;1l;1;1o;0;1a;1;1m;0;1f;0' },
    { label: 'f0rsakeN', code: '0;P;o;1;f;0;0t;1;0l;1;0o;4;0a;1;0f;0;1t;1;1l;1;1o;3;1a;0;1m;0;1f;0' }
  ];

  const clamp = (n, min, max) => Math.max(min, Math.min(max, Number.isFinite(n) ? n : min));
  const fmtOp = (n) => {
    const v = clamp(n, 0, 1);
    return Number(v.toFixed(3)).toString();
  };

  // Builds a standard 0;P; code for Custom & Random rolls.
  // T-shape sets top inner/outer lengths (0l/1l) to 0 instead of using a non-standard flag.
  function buildValCode(s) {
    const c = clamp(Math.round(s.colorIdx ?? 0), 0, VAL_COLORS.length - 1);
    const dot = s.dot ? 1 : 0;
    const dotT = clamp(Math.round(s.dotT ?? 2), 1, 6);
    const outB = s.outline ? 1 : 0;
    const outT = s.outline ? clamp(Math.round(s.outT ?? 1), 1, 6) : 0;
    const lenY = clamp(Math.round(s.lenY ?? 5), 0, 20);
    const topL = s.tShape ? 0 : lenY;
    const lenX = clamp(Math.round(s.lenX ?? 5), 0, 20);
    const gap = clamp(Math.round(s.gap ?? 3), 0, 20);
    const alpha = fmtOp(s.alpha ?? 1);
    const move = s.moveErr ? 1 : 0;
    const fire = s.fireErr ? 1 : 0;

    return [
      '0;P',
      `c;${c}`,
      `h;${dot}`,
      `d;${dot}`,
      `t;${dotT}`,
      `z;${dotT}`,
      `f;0`,
      `0b;${outB}`,
      `0t;${outT}`,
      `0l;${topL}`,
      `0v;${lenX}`,
      `0o;${gap}`,
      `0a;${alpha}`,
      `0m;${move}`,
      `0f;${fire}`,
      `1b;0`,
      `1t;0`,
      `1l;0`,
      `1v;0`,
      `1o;0`,
      `1a;0`,
      `1m;${move}`,
      `1f;${fire}`
    ].join(';');
  }

  function parseValCode(raw, label = 'Custom', source = 'CUSTOM') {
    const code = String(raw || '').trim();
    const parts = code.split(';');
    const pIdx = parts.indexOf('P');
    if (parts[0] !== '0' || pIdx === -1) return null;

    const kv = {};
    for (let i = pIdx + 1; i < parts.length - 1; i += 2) {
      if (parts[i] === 'S' || parts[i] === 'A') break;
      kv[parts[i]] = parts[i + 1];
    }
    const num = (k, d) => {
      const v = Number(kv[k]);
      return Number.isFinite(v) ? v : d;
    };

    const colorIdx = clamp(Math.round(num('c', 0)), 0, VAL_COLORS.length - 1);
    const outOp = num('0b', 1);
    const lenY = clamp(num('0l', 5), 0, 20);
    const lenX = clamp(num('0v', lenY), 0, 20);
    const outerOp = num('1b', 0);

    return {
      label,
      source,
      rawCode: code,
      colorIdx,
      color: VAL_COLORS[colorIdx].hex,
      outline: outOp > 0,
      outT: clamp(num('0t', 1), 0, 6),
      dot: num('h', num('d', 0)) ? 1 : 0,
      dotT: clamp(num('t', num('z', 2)), 1, 6),
      lenX,
      lenY,
      thick: clamp(num('0t', 2), 1, 10),
      gap: clamp(num('0o', 3), 0, 20),
      alpha: clamp(num('0a', 1), 0, 1),
      tShape: lenY === 0 && lenX > 0,
      moveErr: num('0m', 0) === 1 || num('1m', 0) === 1,
      fireErr: num('0f', 0) === 1 || num('1f', 0) === 1,
      showOuter: outerOp > 0,
      outerLenX: clamp(num('1v', 2), 0, 20),
      outerLenY: clamp(num('1l', 2), 0, 20),
      outerGap: clamp(num('1o', 10), 0, 40),
      outerThick: clamp(num('1t', 2), 1, 10),
      outerAlpha: clamp(num('1a', 0.35), 0, 1)
    };
  }

  const VERIFIED_ITEMS = VERIFIED_PRESETS
    .map((p) => parseValCode(p.code, p.label, 'PRO'))
    .filter(Boolean);

  let state = Object.assign({}, VERIFIED_ITEMS[0]);
  let zoom = 1, map = 'range', dummy = true, toastTimer = null;
  let rollPages = [], pageIdx = -1, selectedRollIdx = -1;

  const notify = (msg) => {
    const el = $('liveToast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 1400);
  };

  const activeCodeOf = (s) => (s.source === 'PRO' && s.rawCode ? s.rawCode : buildValCode(s));

  const pxSizeOf = (s) => {
    const spanX = (s.gap + s.lenX) * 2 + s.thick;
    const spanY = (s.gap + s.lenY) * (s.tShape ? 1 : 2) + s.thick;
    return Math.round(Math.max(s.dot ? s.dotT : 2, spanX, spanY));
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

        ctx.strokeStyle = trim;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = 'rgba(185, 28, 52, 0.45)';
        ctx.fillRect(-5, 6, 10, 18);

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

        ctx.fillStyle = '#e11d48';
        ctx.fillRect(-10, -42, 20, 5);

        ctx.strokeStyle = dark ? 'rgba(217, 119, 36, 0.85)' : 'rgba(185, 28, 52, 0.72)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(0, -39, 21, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }

    const cx = w / 2, cy = h / 2;
    const g = s.gap * sc, t = Math.max(1, s.thick * sc);
    const o = s.outline ? Math.max(1, s.outT) * sc : 0;
    const spread = (s.moveErr ? 2 * sc : 0) + (s.fireErr ? 3 * sc : 0);

    const rect = (x, y, rw, rh, alpha) => {
      if (rw <= 0 || rh <= 0) return;
      if (o > 0) {
        ctx.globalAlpha = Math.min(1, alpha * 0.9);
        ctx.fillStyle = 'rgba(0,0,0,0.9)';
        ctx.fillRect(x - o, y - o, rw + o * 2, rh + o * 2);
      }
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.fillRect(x, y, rw, rh);
      ctx.globalAlpha = 1;
    };

    if (!s.tShape && s.lenY > 0) rect(cx - t / 2, cy - g - spread - s.lenY * sc, t, s.lenY * sc, s.alpha);
    if (s.lenY > 0) rect(cx - t / 2, cy + g + spread, t, s.lenY * sc, s.alpha);
    if (s.lenX > 0) {
      rect(cx - g - spread - s.lenX * sc, cy - t / 2, s.lenX * sc, t, s.alpha);
      rect(cx + g + spread, cy - t / 2, s.lenX * sc, t, s.alpha);
    }
    if (s.showOuter && s.outerAlpha > 0) {
      const og = s.outerGap * sc + spread, ot = Math.max(1, s.outerThick * sc);
      if (!s.tShape && s.outerLenY > 0) rect(cx - ot / 2, cy - og - s.outerLenY * sc, ot, s.outerLenY * sc, s.outerAlpha);
      if (s.outerLenY > 0) rect(cx - ot / 2, cy + og, ot, s.outerLenY * sc, s.outerAlpha);
      if (s.outerLenX > 0) {
        rect(cx - og - s.outerLenX * sc, cy - ot / 2, s.outerLenX * sc, ot, s.outerAlpha);
        rect(cx + og, cy - ot / 2, s.outerLenX * sc, ot, s.outerAlpha);
      }
    }
    if (s.dot) {
      const dSize = Math.max(2, (s.dotT || 2) * sc);
      rect(cx - dSize / 2, cy - dSize / 2, dSize, dSize, s.alpha);
    }
  }

  function makeRandomItem(idx) {
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const colorIdx = Math.floor(Math.random() * VAL_COLORS.length);
    const tShape = Math.random() < 0.22;
    const lenX = pick([0, 2, 3, 4, 5, 6, 7]);
    const lenY = tShape ? Math.max(3, pick([lenX, 4, 5, 6])) : pick([lenX, 0, 3, 4, 5, 6]);
    const item = {
      label: `Rand #${idx + 1}`,
      source: 'RANDOM',
      rawCode: null,
      colorIdx,
      color: VAL_COLORS[colorIdx].hex,
      outline: Math.random() < 0.85,
      outT: pick([1, 1, 2]),
      dot: pick([0, 1]),
      dotT: pick([1, 2, 3]),
      lenX,
      lenY,
      thick: pick([1, 2, 2, 3]),
      gap: pick([0, 1, 2, 3, 4, 5]),
      alpha: pick([0.85, 1, 1]),
      tShape,
      moveErr: false,
      fireErr: false,
      showOuter: false,
      outerLenX: 0,
      outerLenY: 0,
      outerGap: 0,
      outerThick: 0,
      outerAlpha: 0
    };
    item.rawCode = buildValCode(item);
    return item;
  }

  // Mixes pro presets with fresh random 0;P; rolls on every page
  function makeRollBatch() {
    const pros = VERIFIED_ITEMS.slice().sort(() => Math.random() - 0.5).slice(0, 6);
    const rands = Array.from({ length: 6 }, (_, i) => makeRandomItem(i));
    return pros.concat(rands).sort(() => Math.random() - 0.5).map((item) => Object.assign({}, item));
  }

  function renderRollPage() {
    const items = rollPages[pageIdx] || [];
    const grid = $('rollGrid'); grid.innerHTML = '';
    $('pageInfo').textContent = `Page ${pageIdx + 1} / ${rollPages.length} (Pro + Random)`;
    $('prevPageBtn').disabled = pageIdx <= 0;
    $('nextPageBtn').disabled = pageIdx >= rollPages.length - 1;

    items.forEach((item, i) => {
      const card = document.createElement('div');
      card.className = `card${i === selectedRollIdx ? ' active' : ''}`;
      const cv = document.createElement('canvas'); cv.width = 160; cv.height = 84;
      draw(cv.getContext('2d'), 160, 84, item, 1, 'range', true, false, true);
      const meta = document.createElement('div'); meta.className = 'card-meta';
      meta.innerHTML = `<span>${item.label}</span><span class="px-badge">${item.source} · ${pxSizeOf(item)}px</span>`;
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
    const defs = [
      ['lenX', 'Len X', 0, 14],
      ['lenY', 'Len Y', 0, 14],
      ['thick', 'Thick', 1, 6],
      ['gap', 'Gap', 0, 12],
      ['outT', 'Outline', 0, 4]
    ];
    $('editorSliders').innerHTML = defs
      .map(([k, l, min, max]) => `<div class="field"><label><span>${l}</span><span>${state[k]}</span></label><input type="range" min="${min}" max="${max}" value="${state[k]}" data-k="${k}" /></div>`)
      .join('');
    $('editorSliders').querySelectorAll('input').forEach((inp) =>
      inp.addEventListener('input', (e) => {
        state[e.target.dataset.k] = Number(e.target.value);
        state.source = 'CUSTOM';
        state.label = 'Custom';
        state.rawCode = buildValCode(state);
        sync();
      })
    );
    $('swatchRow').innerHTML = VAL_COLORS.map(
      (c, idx) => `<button type="button" title="${c.name}" class="swatch ${state.colorIdx === idx ? 'active' : ''}" style="background:${c.hex}" data-idx="${idx}"></button>`
    ).join('');
    $('swatchRow').querySelectorAll('button').forEach((b) =>
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.idx);
        state.colorIdx = idx;
        state.color = VAL_COLORS[idx].hex;
        state.source = 'CUSTOM';
        state.label = 'Custom';
        state.rawCode = buildValCode(state);
        sync();
      })
    );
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
    const code = activeCodeOf(state);
    const tag = state.source === 'PRO' ? '[PRO]' : state.source === 'RANDOM' ? '[RAND · TEST]' : '[CUSTOM]';
    $('codeOut').textContent = `${tag} ${code}`;
    $('chkOutline').checked = state.outline;
    $('chkT').checked = state.tShape;
    $('chkMove').checked = state.moveErr;
    $('chkFire').checked = state.fireErr;
    renderEditor();
  }

  function copy(text, msg) {
    if (!text) { notify('No code to copy'); return; }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => notify(msg)).catch(() => notify('Copy blocked'));
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); notify(msg); } catch (_) { notify('Copy blocked'); }
    ta.remove();
  }

  const pfp = $('pfpImg');
  pfp.addEventListener('error', () => {
    if (!pfp.dataset.tried) { pfp.dataset.tried = '1'; pfp.src = './garou.jpg'; }
  });

  document.querySelectorAll('.nav-btn').forEach((b) =>
    b.addEventListener('click', () => {
      document.querySelectorAll('.nav-btn').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      ['roll', 'editor', 'sens', 'saved', 'decode'].forEach((p) =>
        $('pane-' + p).classList.toggle('hidden', p !== b.dataset.tab)
      );
      if (b.dataset.tab === 'saved') {
        const list = JSON.parse(localStorage.getItem(SAVE_KEY) || '[]');
        $('savedGrid').innerHTML = list.length
          ? list.map((item, idx) => `<div class="card" data-i="${idx}">${item.label || `Saved #${idx + 1}`}</div>`).join('')
          : '<div style="color:var(--dim);font-size:0.84rem;">No saved presets yet.</div>';
        $('savedGrid').querySelectorAll('[data-i]').forEach((el) =>
          el.addEventListener('click', () => {
            state = Object.assign({}, list[el.dataset.i]);
            sync();
            notify('Loaded');
          })
        );
      }
    })
  );

  document.querySelectorAll('#zoomGroup button').forEach((b) =>
    b.addEventListener('click', () => {
      document.querySelectorAll('#zoomGroup button').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      zoom = Number(b.dataset.zoom);
      sync();
    })
  );
  document.querySelectorAll('#mapGroup [data-map]').forEach((b) =>
    b.addEventListener('click', () => {
      document.querySelectorAll('#mapGroup [data-map]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      map = b.dataset.map;
      sync();
    })
  );
  $('dummyBtn').addEventListener('click', () => { dummy = !dummy; $('dummyBtn').textContent = `Bot: ${dummy ? 'ON' : 'OFF'}`; sync(); });
  $('chkOutline').addEventListener('change', (e) => { state.outline = e.target.checked; state.source = 'CUSTOM'; state.rawCode = buildValCode(state); sync(); });
  $('chkT').addEventListener('change', (e) => { state.tShape = e.target.checked; state.source = 'CUSTOM'; state.rawCode = buildValCode(state); sync(); });
  $('chkMove').addEventListener('change', (e) => { state.moveErr = e.target.checked; state.source = 'CUSTOM'; state.rawCode = buildValCode(state); sync(); });
  $('chkFire').addEventListener('change', (e) => { state.fireErr = e.target.checked; state.source = 'CUSTOM'; state.rawCode = buildValCode(state); sync(); });
  $('rollTopBtn').addEventListener('click', () => { renderRoll(); notify('Rolled Pro + Random'); });
  $('rollInlineBtn').addEventListener('click', () => { renderRoll(); notify('Rolled Pro + Random'); });
  $('prevPageBtn').addEventListener('click', () => { if (pageIdx > 0) { pageIdx--; selectedRollIdx = -1; renderRollPage(); } });
  $('nextPageBtn').addEventListener('click', () => { if (pageIdx < rollPages.length - 1) { pageIdx++; selectedRollIdx = -1; renderRollPage(); } });
  $('copyCodeBtn').addEventListener('click', () => copy(activeCodeOf(state), `${state.source} code copied`));
  $('copyLinkBtn').addEventListener('click', () => {
    const code = activeCodeOf(state);
    copy(`${location.href.split('#')[0]}#code=${encodeURIComponent(code)}`, 'Link copied');
  });
  $('saveBtn').addEventListener('click', () => {
    const list = JSON.parse(localStorage.getItem(SAVE_KEY) || '[]');
    const copyItem = Object.assign({}, state, { rawCode: activeCodeOf(state) });
    list.unshift(copyItem);
    localStorage.setItem(SAVE_KEY, JSON.stringify(list.slice(0, 18)));
    notify('Saved');
  });
  $('pngBtn').addEventListener('click', () => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    draw(c.getContext('2d'), 256, 256, state, 2, 'range', false, true);
    const a = document.createElement('a'); a.download = 'various-crosshair.png'; a.href = c.toDataURL(); a.click();
  });
  $('decodeBtn').addEventListener('click', () => {
    const parsed = parseValCode($('decodeInp').value, 'Imported', 'CUSTOM');
    if (!parsed) { $('decodeMsg').textContent = 'Invalid 0;P; Valorant code.'; return; }
    state = parsed;
    sync();
    $('decodeMsg').textContent = 'Loaded.';
    notify('Code loaded');
  });
  ['fromGame', 'toGame', 'dpiInp', 'sensInp'].forEach((id) => $(id).addEventListener('input', updateSens));

  const hashMatch = location.hash.match(/code=([^&]+)/);
  if (hashMatch) {
    const decoded = parseValCode(decodeURIComponent(hashMatch[1]), 'Shared', 'CUSTOM');
    if (decoded) state = decoded;
  }

  renderRoll(); sync(); updateSens();
})();