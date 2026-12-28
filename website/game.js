/* The pixel chapter. Everything is drawn in code, no image files. */
(() => {
  const $ = (i) => document.getElementById(i === 'g' ? 'game' : 'g_' + i),
    T = 24,
    W = 34,
    H = 24,
    c = $('c'),
    x = c.getContext('2d'),
    K = '#2b2b4a',
    KM = L.route('kphb', 'hitec').km;
  const hr = [3, 9, 15, 21],
    vr = [3, 10, 18, 26, 31],
    isR = (i, j) =>
      i >= 0 &&
      j >= 0 &&
      i < W &&
      j < H &&
      ((hr.includes(j) && i >= 3 && i <= 31) || (vr.includes(i) && j >= 3 && j <= 21));
  let sd = 9;
  const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const mk = (w, h, f) => {
    const k = document.createElement('canvas');
    k.width = w;
    k.height = h;
    const g = k.getContext('2d');
    f((a, b, w, h, col) => {
      g.fillStyle = col;
      g.fillRect(a, b, w, h);
    }, g);
    return k;
  };
  /* sprites, drawn pixel by pixel */
  const tree = (a, b, d) =>
    mk(26, 32, (r) => {
      r(4, 28, 18, 3, '#0003');
      r(11, 19, 4, 11, '#7a4a3a');
      r(11, 19, 1, 11, K);
      r(14, 19, 1, 11, K);
      for (const [X, Y, w, h] of [
        [6, 1, 14, 20],
        [3, 4, 20, 14],
        [1, 7, 24, 8],
      ])
        r(X - 1, Y - 1, w + 2, h + 2, K);
      for (const [X, Y, w, h] of [
        [6, 1, 14, 20],
        [3, 4, 20, 14],
        [1, 7, 24, 8],
      ])
        r(X, Y, w, h, a);
      r(3, 13, 20, 5, b);
      r(7, 18, 12, 3, b);
      for (const [X, Y] of [
        [7, 4],
        [12, 6],
        [17, 4],
        [5, 9],
        [10, 11],
        [16, 9],
        [20, 11],
      ]) {
        r(X, Y, 3, 2, d);
      }
    });
  const gul = tree('#f0563f', '#b93445', '#ffb35a'),
    neem = tree('#5bb870', '#358a63', '#a6e07e'),
    bou = tree('#f279b2', '#bb4a94', '#ffc1dc');
  const house = (w, rf, rd, wl) =>
    mk(w, 46, (r) => {
      r(2, 42, w - 2, 4, '#0003');
      r(3, 16, w - 6, 27, K);
      r(4, 17, w - 8, 25, wl);
      r(4, 17, w - 8, 3, '#0002');
      r(0, 1, w, 19, K);
      r(1, 2, w - 2, 17, rf);
      for (let y = 6; y < 18; y += 4) r(1, y, w - 2, 1, rd);
      for (let i = 5; i < w - 4; i += 8) r(i, 2, 1, 17, rd);
      const m = (w / 2) | 0;
      r(m - 5, 28, 10, 14, K);
      r(m - 4, 29, 8, 13, '#8a5240');
      r(m + 1, 35, 2, 2, '#ffd35c');
      for (const X of [8, w - 17]) {
        r(X, 24, 9, 9, K);
        r(X + 1, 25, 7, 7, '#8fdcf5');
        r(X + 1, 25, 3, 3, '#fff');
      }
    });
  const HS = [
    house(46, '#4c8fe0', '#3569b8', '#fff3d6'),
    house(46, '#e8685a', '#b8434a', '#ffe9c9'),
    house(56, '#f2b33d', '#c98425', '#fff6e2'),
    house(46, '#56b8a4', '#368a82', '#ffeede'),
  ];
  const tower = (w, h, a, b, s) =>
    mk(w, h, (r) => {
      r(3, h - 4, w - 3, 4, '#0003');
      r(0, 4, w, h - 6, K);
      r(1, 5, w - 2, h - 8, a);
      r(1, 5, 5, h - 8, b);
      r(5, 0, w - 10, 6, K);
      r(6, 1, w - 12, 4, s);
      for (let y = 11; y < h - 18; y += 8)
        for (let X = 9; X < w - 6; X += 8) {
          r(X, y, 5, 5, '#dff6ff');
          r(X, y + 3, 5, 2, '#8cc9ee');
        }
      r((w / 2 - 7) | 0, h - 16, 14, 13, K);
      r((w / 2 - 6) | 0, h - 15, 12, 12, '#8fdcf5');
      r((w / 2) | 0, h - 15, 1, 12, K);
    });
  const TW = [
    tower(48, 96, '#4a7fe0', '#355fb8', '#ff7a59'),
    tower(42, 78, '#8a6fe0', '#654bb8', '#ffd35c'),
    tower(50, 112, '#2fa8c8', '#1f7f9f', '#fff'),
  ];
  const char = mk(72, 84, (r) => {
    const A = '#ffe2a6',
      B = '#e0b268',
      D = '#b98748';
    r(4, 78, 68, 5, '#0003');
    r(8, 34, 56, 46, K);
    r(9, 35, 54, 44, A);
    r(9, 35, 54, 4, B);
    for (const X of [2, 56]) {
      r(X, 8, 14, 72, K);
      r(X + 1, 9, 12, 70, A);
      r(X + 9, 9, 4, 70, B);
      for (const y of [20, 34, 50]) (r(X - 1, y, 16, 4, K), r(X, y + 1, 14, 2, B));
      r(X + 2, 2, 10, 8, K);
      r(X + 3, 3, 8, 6, B);
      r(X + 6, 0, 2, 3, K);
    }
    r(24, 52, 24, 28, K);
    r(27, 48, 18, 5, K);
    r(25, 54, 22, 26, '#7a4a5a');
    r(28, 50, 16, 6, '#7a4a5a');
    r(20, 40, 32, 3, D);
    for (let X = 20; X < 52; X += 6) r(X, 25, 4, 10, K);
    r(18, 24, 36, 4, K);
    r(19, 25, 34, 2, B);
    r(33, 14, 6, 11, K);
    r(34, 15, 4, 9, A);
  });
  const stop = mk(30, 30, (r) => {
    r(1, 26, 28, 3, '#0003');
    r(0, 4, 30, 6, K);
    r(1, 5, 28, 4, '#e8473a');
    r(3, 9, 2, 18, K);
    r(25, 9, 2, 18, K);
    r(5, 18, 20, 3, '#f0a35e');
  });
  const car = (a, b) => [
    mk(16, 24, (r) => {
      r(1, 2, 14, 21, '#0003');
      r(0, 4, 2, 5, K);
      r(14, 4, 2, 5, K);
      r(0, 15, 2, 5, K);
      r(14, 15, 2, 5, K);
      r(1, 0, 14, 23, K);
      r(2, 1, 12, 21, a);
      r(2, 18, 12, 4, b);
      r(3, 5, 10, 4, '#c9f1ff');
      r(3, 17, 10, 2, '#7db9d6');
      r(3, 9, 10, 8, a);
      r(4, 10, 3, 6, '#fff5');
      r(2, 1, 3, 2, '#ffe98a');
      r(11, 1, 3, 2, '#ffe98a');
    }),
    mk(26, 18, (r) => {
      r(1, 14, 24, 3, '#0003');
      r(4, 13, 5, 4, K);
      r(17, 13, 5, 4, K);
      r(5, 0, 14, 8, K);
      r(0, 5, 26, 10, K);
      r(6, 1, 12, 6, '#c9f1ff');
      r(11, 1, 2, 6, a);
      r(6, 1, 12, 1, a);
      r(1, 6, 24, 8, a);
      r(1, 11, 24, 3, b);
      r(23, 7, 2, 3, '#ffe98a');
      r(1, 7, 1, 3, '#ff6a5a');
      r(5, 14, 3, 2, '#ccc');
      r(18, 14, 3, 2, '#ccc');
    }),
    mk(16, 24, (r) => {
      r(1, 2, 14, 21, '#0003');
      r(1, 0, 14, 23, K);
      r(2, 1, 12, 21, a);
      r(3, 3, 10, 2, '#7db9d6');
      r(3, 12, 10, 5, '#c9f1ff');
      r(3, 5, 10, 7, a);
      r(4, 6, 3, 5, '#fff5');
      r(2, 18, 12, 4, b);
      r(2, 20, 3, 2, '#ffe98a');
      r(11, 20, 3, 2, '#ffe98a');
    }),
  ];
  const MY = car('#2f7df6', '#1c50b8'),
    NP = [car('#fff', '#c8c8d8'), car('#ffcf3d', '#d6962a'), car('#e8685a', '#a83a46'), car('#56b8a4', '#368a82')];
  const FR = [
    {
      n: 'Meera',
      hair: '#3a2540',
      sk: '#d99a6c',
      cl: '#f279b2',
      at: [10, 12],
      say: 'HITEC City? Me too! Is that seat free?',
    },
    {
      n: 'Imran',
      hair: '#1f1f2e',
      sk: '#c98858',
      cl: '#56b8a4',
      at: [18, 6],
      say: 'Same road, same time. Split the petrol?',
    },
    { n: 'Teja', hair: '#5a3528', sk: '#e8b080', cl: '#ffcf3d', at: [23, 15], say: 'Shotgun! That makes four of us.' },
  ];
  const face = (g, f) => {
    const r = (a, b, w, h, col) => {
        g.fillStyle = col;
        g.fillRect(a, b, w, h);
      },
      H = f.hair,
      t = f.st ?? -1,
      W = t >= 10,
      s = t % 10;
    if (t < 0) {
      r(3, 1, 10, 14, K);
      r(2, 3, 12, 10, K);
      r(3, 2, 10, 10, H);
      r(4, 5, 8, 7, f.sk);
      r(5, 7, 2, 2, K);
      r(9, 7, 2, 2, K);
      r(6, 10, 4, 1, '#8a3a3a');
      r(2, 13, 12, 3, K);
      r(3, 13, 10, 3, f.cl);
      return;
    }
    if (W) {
      if (s === 1) {
        r(5, 0, 6, 3, K);
        r(6, 0, 4, 2, H);
      }
      r(3, 1, 10, 12, K);
      r(2, 3, 12, s === 1 ? 8 : 12, K);
      r(3, 2, 10, s === 1 ? 8 : 12, H);
      r(4, 5, 8, 7, f.sk);
      if (s === 0) {
        r(4, 5, 4, 1, H);
        r(4, 6, 1, 1, H);
      }
      if (s === 2) {
        r(4, 5, 8, 1, H);
        r(7, 5, 2, 1, f.sk);
        r(7, 3, 2, 1, '#d63a2e');
      }
      if (s === 3) {
        r(8, 5, 4, 1, H);
        r(3, 13, 2, 1, H);
        r(11, 13, 2, 1, H);
      }
    } else {
      r(3, 1, 10, 12, K);
      r(2, 6, 12, 4, K);
      r(3, 7, 10, 2, f.sk);
      r(4, 4, 8, 8, f.sk);
      if (s === 0) r(4, 2, 8, 3, H);
      if (s === 1) {
        r(4, 0, 8, 1, K);
        r(4, 1, 8, 3, H);
        r(4, 4, 2, 1, H);
        r(7, 4, 2, 1, H);
        r(10, 4, 2, 1, H);
      }
      if (s === 2) {
        r(4, 2, 8, 3, H);
        r(9, 5, 3, 1, H);
        r(4, 5, 1, 2, H);
      }
      if (s === 3) {
        r(4, 2, 8, 2, f.cl);
        r(3, 4, 11, 1, K);
      }
      if (s === 4) {
        r(4, 2, 8, 3, H);
        r(4, 9, 8, 3, H);
        r(6, 10, 4, 1, f.sk);
      }
    }
    r(5, 7, 2, 2, '#fff');
    r(9, 7, 2, 2, '#fff');
    r(6, 7, 1, 2, K);
    r(9, 7, 1, 2, K);
    if (f.gl) {
      r(4, 6, 8, 1, K);
      r(4, 9, 3, 1, K);
      r(9, 9, 3, 1, K);
      r(7, 7, 2, 1, K);
    }
    r(6, 10, 4, 1, W ? '#c2334d' : '#8a3a3a');
    r(2, 13, 12, 3, K);
    r(3, 13, 10, 3, f.cl);
    if (W) r(7, 13, 2, 2, f.sk);
    else {
      r(6, 13, 4, 1, '#fffbe8');
    }
  };
  const man = (f) =>
    mk(16, 26, (r, g) => {
      r(3, 23, 10, 3, '#0003');
      face(g, f);
      r(3, 13, 10, 8, K);
      r(4, 13, 8, 7, f.cl);
      r(4, 20, 3, 4, K);
      r(9, 20, 3, 4, K);
    });
  FR.forEach((f) => (f.s = man(f)));
  const ME = { hair: '#26304f', sk: '#d99a6c', cl: '#2f7df6' };
  /* world */
  const things = [];
  const world = mk(W * T, H * T, (r, g) => {
    r(0, 0, W * T, H * T, '#f7d794');
    for (let i = 0; i < 1500; i++)
      r((R() * W * T) | 0, (R() * H * T) | 0, R() < 0.5 ? 2 : 3, 1, R() < 0.5 ? '#edc278' : '#ffe7b4');
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++)
        if (isR(i, j)) {
          const X = i * T,
            Y = j * T;
          r(X - 4, Y - 4, T + 8, T + 8, '#fff1cf');
        }
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++)
        if (isR(i, j)) {
          const X = i * T,
            Y = j * T,
            l = isR(i - 1, j),
            rr = isR(i + 1, j),
            u = isR(i, j - 1),
            d = isR(i, j + 1);
          r(X - 1, Y - 1, T + 2, T + 2, '#5d6a94');
        }
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++)
        if (isR(i, j)) {
          const X = i * T,
            Y = j * T,
            l = isR(i - 1, j),
            rr = isR(i + 1, j),
            u = isR(i, j - 1),
            d = isR(i, j + 1);
          r(X, Y, T, T, '#6f7dab');
          if (l && rr && !u && !d) r(X + 6, Y + 11, 12, 2, '#ffe98a');
          if (u && d && !l && !rr) r(X + 11, Y + 6, 2, 12, '#ffe98a');
          if ((l || rr) && (u || d) && ((l && rr) || (u && d)));
        }
    /* lake */ r(19 * T + 14, 10 * T + 14, 6 * T + 16, 3 * T + 12, '#fff1cf');
    r(19 * T + 16, 10 * T + 16, 6 * T + 12, 3 * T + 8, '#3f9fdc');
    r(19 * T + 16, 10 * T + 16, 6 * T + 12, 5, '#2b7fc0');
  });
  const put = (s, X, Y) => things.push({ s, X, Y: Y - s.height, b: Y });
  const B = (bi, bj) =>
    [
      [4, 10],
      [11, 18],
      [19, 26],
      [27, 31],
    ][bi].concat(
      [
        [4, 9],
        [10, 15],
        [16, 21],
      ][bj],
    );
  put(char, 13 * T + 12, 14 * T + 14);
  for (const [a, b] of [
    [11, 11],
    [11, 14],
    [17, 11],
    [17, 14],
  ])
    put(gul, a * T, b * T + 22);
  for (let bi = 0; bi < 4; bi++)
    for (let bj = 0; bj < 3; bj++) {
      const [a, b, cc, d] = B(bi, bj),
        w = (b - a) * T;
      if ((bi === 1 && bj === 1) || (bi === 2 && bj === 1)) continue;
      for (let q = 0; q < 2; q++) {
        let X = a * T + 8;
        while (X < b * T - 46) {
          const y = (q ? d : cc + 2) * T + (q ? -10 : 6),
            k = R();
          if (bi === 3 && bj === 0 && !q) break;
          if (k < 0.6) {
            const h = HS[(R() * 4) | 0];
            if (X + h.width > b * T - 6) break;
            put(h, X, y);
            X += h.width + 8;
          } else {
            put([gul, neem, bou][(R() * 3) | 0], X, y);
            X += 30;
          }
        }
      }
    }
  put(TW[0], 27 * T + 4, 8 * T + 12);
  put(TW[2], 29 * T + 4, 8 * T + 8);
  put(TW[1], 32 * T + 4, 8 * T);
  put(TW[1], 27 * T + 6, 2 * T + 6);
  for (let i = 0; i < W; i += 1) {
    if (R() < 0.6) put([gul, neem, bou][(R() * 3) | 0], i * T, 2 * T - 4 + R() * 10);
    if (R() < 0.7) put([gul, neem][(R() * 2) | 0], i * T, 23 * T + 18 + R() * 6);
  }
  for (let j = 4; j < 22; j += 2) put([neem, gul][(j / 2) % 2], 0 + R() * 30, j * T);
  for (const [a, b] of [
    [19, 14.9],
    [25, 11.3],
    [25, 15],
  ])
    put(neem, a * T - 2, b * T);
  for (const f of FR) {
    const j = f.at[1],
      i = f.at[0];
    f.X = isR(i, j - 1) && isR(i, j + 1) ? i * T + 26 : i * T + 4;
    f.Y = isR(i, j - 1) && isR(i, j + 1) ? j * T : j * T - 24;
    put(stop, f.X - (f.X > i * T + 20 ? -14 : -18), f.Y + 22);
  }
  const G = [29, 9],
    DX = [0, 1, 0, -1],
    DY = [-1, 0, 1, 0],
    still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let vw,
    vh,
    z,
    p,
    crew,
    play = 0,
    talk = null,
    keys = [],
    npc = [];
  function size() {
    const r = $('g').getBoundingClientRect();
    z = Math.max(2, Math.round(Math.min(r.width / (r.width < 700 ? 170 : 340), r.height / 190)));
    vw = Math.ceil(r.width / z);
    vh = Math.ceil(r.height / z);
    c.width = vw;
    c.height = vh;
    c.style.width = vw * z + 'px';
    c.style.height = vh * z + 'px';
  }
  const reset = () => {
    p = { i: 3, j: 15, d: 1, u: 0, mv: 0 };
    crew = [ME];
    FR.forEach((f) => (f.in = 0));
    hud();
  };
  for (let i = 0; i < 9; i++) {
    npc.push({ i: vr[i % 5], j: hr[i % 4], d: i % 4, u: R(), c: NP[i % 4], v: 0.02 + R() * 0.015 });
  }
  function hud() {
    $('fare').textContent = 'Rs ' + L.fare(KM, crew.length);
    $('crew').innerHTML = '';
    for (let i = 0; i < 4; i++) {
      const k = mk(16, 16, (r, g) =>
        crew[i] ? face(g, crew[i]) : (r(2, 2, 12, 12, '#d9c9a0'), r(4, 4, 8, 8, '#fffbe8')),
      );
      k.className = 'fc';
      $('crew').append(k);
    }
  }
  let ty;
  function speak(f) {
    talk = f;
    $('say').innerHTML = '';
    $('say').style.display = 'grid';
    $('say').append(mk(16, 16, (r, g) => face(g, f)));
    const s = document.createElement('span');
    s.innerHTML = `<b>${f.n}</b><span></span>`;
    $('say').append(s);
    let n = 0;
    clearInterval(ty);
    ty = setInterval(
      () => {
        s.lastChild.textContent = f.say.slice(0, ++n);
        if (n >= f.say.length) clearInterval(ty);
      },
      still ? 0 : 28,
    );
  }
  function next() {
    if (!talk) return;
    const f = talk,
      sp = $('say').lastChild.lastChild;
    if (sp.textContent.length < f.say.length) {
      clearInterval(ty);
      sp.textContent = f.say;
      return;
    }
    talk = null;
    f.in = 1;
    crew.push(f);
    $('say').style.display = 'none';
    hud();
  }
  function fin() {
    play = 0;
    keys = [];
    $('g').classList.remove('play');
    $('ti').style.display = 'none';
    const n = crew.length,
      t = L.total(KM);
    $('eh').textContent = n === 4 ? 'Full car!' : n > 1 ? 'You made it!' : 'You drove alone';
    $('e1').textContent =
      n > 1
        ? `${crew
            .slice(1)
            .map((f) => f.n)
            .join(', ')} and you each paid`
        : 'And paid for all of the petrol';
    $('ef').textContent = 'Rs ' + L.fare(KM, n);
    $('e2').textContent =
      n === 4
        ? `Alone it costs Rs ${t}. This is just your ride to work.`
        : 'Pick up all three friends to get it down to Rs ' + L.fare(KM, 4) + '.';
    $('end').style.display = 'grid';
  }
  const st = () => {
    reset();
    $('end').style.display = 'none';
    $('ti').style.display = '';
    $('g').classList.add('play');
    play = 1;
    $('go').blur();
  };
  $('go').onclick = st;
  $('ag').onclick = st;
  $('say').onclick = next;
  const km = { ArrowUp: 0, w: 0, ArrowRight: 1, d: 1, ArrowDown: 2, s: 2, ArrowLeft: 3, a: 3 };
  addEventListener('keydown', (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && talk && window.__gameOn) {
      e.preventDefault();
      if (!e.repeat) next();
      return;
    }
    const d = km[e.key];
    if (d === undefined || !play || !window.__gameOn) return;
    e.preventDefault();
    if (!keys.includes(d)) keys.unshift(d);
  });
  addEventListener('keyup', (e) => {
    const d = km[e.key];
    keys = keys.filter((k) => k !== d);
  });
  addEventListener('blur', () => (keys = []));
  document.querySelectorAll('#g_pad button').forEach((b) => {
    const d = +b.dataset.d,
      off = () => (keys = keys.filter((k) => k !== d));
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId);
      keys = [d];
    };
    b.onpointerup = b.onpointercancel = off;
  });
  const ok = (i, j, d) => isR(i + DX[d], j + DY[d]);
  function step() {
    if (play && !talk) {
      if (!p.mv) {
        const d = keys.find((k) => ok(p.i, p.j, k));
        if (d !== undefined) {
          p.d = d;
          p.mv = 1;
          p.u = 0;
        }
      }
      if (p.mv) {
        p.u += 0.085;
        if (p.u >= 1) {
          p.i += DX[p.d];
          p.j += DY[p.d];
          p.u = 0;
          p.mv = 0;
          const f = FR.find((f) => !f.in && Math.abs(f.at[0] - p.i) + Math.abs(f.at[1] - p.j) <= 1);
          if (f) speak(f);
          else if (p.i === G[0] && p.j === G[1]) fin();
          else {
            const d = keys.find((k) => ok(p.i, p.j, k));
            if (d !== undefined) {
              p.d = d;
              p.mv = 1;
            }
          }
        }
      }
    }
    for (const n of npc) {
      n.u += n.v;
      if (n.u >= 1) {
        n.i += DX[n.d];
        n.j += DY[n.d];
        n.u = 0;
        const o = [0, 1, 2, 3].filter((d) => d !== (n.d + 2) % 4 && ok(n.i, n.j, d));
        if (!o.includes(n.d) || (Math.random() < 0.35 && o.length))
          n.d = o[(Math.random() * o.length) | 0] ?? (n.d + 2) % 4;
      }
      if (!ok(n.i, n.j, n.d)) n.d = [0, 1, 2, 3].find((d) => ok(n.i, n.j, d));
    }
  }
  const pos = (n) => [(n.i + DX[n.d] * n.u) * T, (n.j + DY[n.d] * n.u) * T];
  function dc(cs, n, X, Y) {
    const lx = n.d === 0 ? 3 : n.d === 2 ? -3 : 0,
      ly = n.d === 1 ? 3 : n.d === 3 ? -4 : 0;
    const s = n.d % 2 ? cs[1] : cs[n.d];
    x.save();
    if (n.d === 3) {
      x.translate(X + T - 0, Y + 3 + ly);
      x.scale(-1, 1);
      x.drawImage(s, -1, 0);
    } else x.drawImage(s, Math.round(X + (T - s.width) / 2 + lx), Math.round(Y + (T - s.height) / 2 + ly));
    x.restore();
  }
  let t0 = 0,
    acc = 0,
    fr = 0;
  function loop(t) {
    if (!window.__gameOn) {
      t0 = t;
      keys = [];
      requestAnimationFrame(loop);
      return;
    }
    acc = Math.min(100, acc + t - t0);
    t0 = t;
    while (acc >= 16.6) {
      step();
      acc -= 16.6;
      fr++;
    }
    const intro = !play && $('ti').offsetParent,
      q = pos(p);
    let cx = intro ? W * T * 0.5 + Math.sin(fr * (still ? 0 : 0.004)) * 110 : q[0] + 12,
      cy = intro ? H * T * 0.47 : q[1] + 12;
    let ox = Math.round(Math.max(0, Math.min(W * T - vw, cx - vw / 2))),
      oy = Math.round(Math.max(0, Math.min(H * T - vh, cy - vh / 2)));
    if (vw > W * T) ox = ((W * T - vw) / 2) | 0;
    if (vh > H * T) oy = ((H * T - vh) / 2) | 0;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.fillStyle = '#f7d794';
    x.fillRect(0, 0, vw, vh);
    x.translate(-ox, -oy);
    x.drawImage(world, 0, 0);
    const lx = 19 * T + 16,
      ly = 10 * T + 16;
    for (let i = 0; i < 14; i++) {
      x.fillStyle = i % 3 ? '#7cc8f2' : '#d6f2ff';
      x.fillRect(
        lx + 6 + ((i * 47 + Math.floor(fr / 14) * 2) % (6 * T - 10)),
        ly + 10 + ((i * 23) % (3 * T - 6)),
        8,
        1,
      );
    }
    x.fillStyle = K;
    x.fillRect(lx + 66, ly + 22, 14, 32);
    x.fillRect(lx + 60, ly + 52, 26, 8);
    x.fillStyle = '#fff6e0';
    x.fillRect(lx + 69, ly + 24, 8, 8);
    x.fillRect(lx + 67, ly + 33, 12, 20);
    x.fillStyle = '#d8c8a8';
    x.fillRect(lx + 61, ly + 53, 24, 5);
    x.fillRect(lx + 75, ly + 33, 4, 20);
    const L2 = [...things];
    for (const n of npc) {
      const [X, Y] = pos(n);
      L2.push({ b: Y + 18, f: () => dc(n.c, n, X, Y) });
    }
    if (!intro) L2.push({ b: q[1] + 18, f: () => dc(MY, p, q[0], q[1]) });
    for (const f of FR)
      if (!f.in)
        L2.push({
          b: f.Y + 25,
          f: () => {
            const h = (Math.abs(Math.sin(fr * 0.09 + f.at[0])) * 4) | 0;
            x.drawImage(f.s, f.X, f.Y - h);
            x.fillStyle = K;
            x.fillRect(f.X + 3, f.Y - 20 - h, 11, 14);
            x.fillStyle = '#ffe15a';
            x.fillRect(f.X + 4, f.Y - 19 - h, 9, 12);
            x.fillStyle = '#e8473a';
            x.fillRect(f.X + 7, f.Y - 17 - h, 3, 5);
            x.fillRect(f.X + 7, f.Y - 11 - h, 3, 2);
          },
        });
    L2.sort((a, b) => a.b - b.b).forEach((o) => (o.f ? o.f() : x.drawImage(o.s, Math.round(o.X), Math.round(o.Y))));
    /* metro line */ const my = 6 * T - 6,
      mx = ((fr * 1.1) % (W * T + 300)) - 200;
    x.fillStyle = '#0002';
    x.fillRect(0, my + 38, W * T, 12);
    for (let i = 1; i < W; i += 4) {
      if (isR(i, 6)) continue;
      x.fillStyle = K;
      x.fillRect(i * T, my + 10, 12, 34);
      x.fillStyle = '#c9cde0';
      x.fillRect(i * T + 1, my + 10, 10, 33);
      x.fillStyle = '#a2a8c8';
      x.fillRect(i * T + 7, my + 10, 4, 33);
    }
    x.fillStyle = K;
    x.fillRect(0, my, W * T, 15);
    x.fillStyle = '#e4e7f2';
    x.fillRect(0, my + 1, W * T, 6);
    x.fillStyle = '#b4bad4';
    x.fillRect(0, my + 7, W * T, 7);
    for (let k = 0; k < 3; k++) {
      const X = Math.round(mx + k * 58);
      x.fillStyle = K;
      x.fillRect(X, my - 16, 57, 20);
      x.fillStyle = '#f4f6ff';
      x.fillRect(X + 1, my - 15, 55, 18);
      x.fillStyle = '#e8473a';
      x.fillRect(X + 1, my - 3, 55, 3);
      for (let w = 5; w < 50; w += 10) {
        x.fillStyle = '#4b6ea8';
        x.fillRect(X + w, my - 12, 7, 7);
      }
    }
    /* goal and pointer */ if (!intro) {
      const gy = G[1] * T - 30 - ((Math.sin(fr * 0.08) * 3) | 0);
      x.fillStyle = K;
      x.fillRect(G[0] * T + 4, gy, 3, 30);
      x.fillRect(G[0] * T + 6, gy - 1, 20, 14);
      x.fillStyle = '#e8473a';
      x.fillRect(G[0] * T + 7, gy, 18, 12);
      x.fillStyle = '#fff';
      x.fillRect(G[0] * T + 11, gy + 3, 4, 3);
      x.fillRect(G[0] * T + 15, gy + 6, 4, 3);
      const f = FR.filter((f) => !f.in).sort(
          (a, b) => Math.hypot(a.X - q[0], a.Y - q[1]) - Math.hypot(b.X - q[0], b.Y - q[1]),
        )[0],
        tx = f ? f.X + 8 : G[0] * T + 12,
        tz = f ? f.Y + 10 : G[1] * T + 12,
        a = Math.atan2(tz - q[1] - 12, tx - q[0] - 12),
        ds = Math.hypot(tz - q[1], tx - q[0]);
      if (ds > 50 && play) {
        for (let i = 0; i < 3; i++) {
          const D = 22 + i * 7 + (((fr / 8) | 0) % 3) * 2;
          x.fillStyle = K;
          x.fillRect(Math.round(q[0] + 12 + Math.cos(a) * D) - 3, Math.round(q[1] + 12 + Math.sin(a) * D) - 3, 6, 6);
          x.fillStyle = '#fff';
          x.fillRect(Math.round(q[0] + 12 + Math.cos(a) * D) - 2, Math.round(q[1] + 12 + Math.sin(a) * D) - 2, 4, 4);
        }
      }
    }
    requestAnimationFrame(loop);
  }
  addEventListener('resize', size);
  size();
  reset();
  requestAnimationFrame(loop);
  window.PXA = { mk, man, face, stop, MY, NP, FR, ME, gul, neem, bou, HS, TW, char };
  window.__g = {
    get p() {
      return p;
    },
    get talk() {
      return talk;
    },
    FR,
    isR,
  };
})();
