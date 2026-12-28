/* Pixel drawing kit: people, cars, houses. Everything is drawn in code. */
(() => {
  const K = '#2b2b4a';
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

  window.PXA = { mk, man, face, car, MY, NP, FR, ME, gul, neem, bou, HS, TW, char, stop };
})();
