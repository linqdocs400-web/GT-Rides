/* A living pixel street for the top of each page. <canvas class="scn" data-k="stop"> */
(() => {
  const A = PXA,
    K = '#2b2b4a',
    still = matchMedia('(prefers-reduced-motion:reduce)').matches,
    man = (n) => A.man(GT.who(n));
  const SKY = {
    am: ['#6fc0f0', '#86cdf3', '#a5daf4', '#c6e8f2', '#ffe9bd'],
    noon: ['#4aa8ec', '#67b8f0', '#86cdf3', '#a5daf4', '#c6e8f2'],
    pm: ['#5a5fb0', '#9a6bb5', '#e07f8f', '#f7a56b', '#ffd08a'],
    nite: ['#14143a', '#1b1c4b', '#25265e', '#33337a', '#4a4590'],
  };
  const T = {
    stop: { s: 'am', r: [1, 2, 3, 4, 5, 6, 7, 8] },
    drive: { s: 'noon', r: [3, 6, 1, 2, 7, 4, 8, 5], go: 1 },
    road: { s: 'pm', r: [5, 2, 7, 3, 6, 1, 8, 4], go: 1 },
    night: { s: 'nite', r: [4, 1, 7, 3, 8, 2, 6, 5] },
    pump: { s: 'pm', r: [1, 3, 2, 7, 6, 4, 8, 5] },
    home: { s: 'am', r: [1, 3, 1, 6, 8, 2, 3, 1] },
    walk: { s: 'noon', r: [4, 2, 7, 1, 5, 6, 3, 8] },
    office: { s: 'am', r: [4, 7, 4, 3, 7, 4, 6, 7] },
    char: { s: 'pm', r: [5, 6, 2, 1, 5, 3, 6, 8] },
    end: { s: 'nite', r: [2, 3, 2, 6, 2, 3, 6, 2] },
  };
  const spr = (i) => [null, A.HS[0], A.gul, A.neem, A.TW[0], A.char, A.bou, A.TW[1], A.HS[2]][i];
  function run(c) {
    const k = c.dataset.k,
      o = T[k],
      g = c.getContext('2d'),
      dk = o.s === 'nite';
    let W,
      H,
      G,
      z,
      f = 0,
      vis = true;
    const size = () => {
      z = innerWidth < 760 ? 2 : 3;
      W = c.width = Math.ceil(c.clientWidth / z);
      H = c.height = Math.ceil(c.clientHeight / z);
      G = H - 46;
      g.imageSmoothingEnabled = false;
    };
    size();
    new ResizeObserver(() => {
      size();
      draw();
    }).observe(c);
    new IntersectionObserver((e) => (vis = e[0].isIntersecting)).observe(c);
    const R = (x, y, w, h, q) => {
        g.fillStyle = q;
        g.fillRect(Math.round(x), Math.round(y), w, h);
      },
      P = (n, x, y, st) => {
        const m = (P.c || (P.c = {}))[n] || (P.c[n] = man(n));
        g.drawImage(m, Math.round(x), Math.round(y - 26 - (st && (f >> 3) & 1 ? 1 : 0)));
      },
      car = (cr, x, y, fl) => {
        const b = (f >> 4) & 1;
        if (fl) {
          g.save();
          g.translate(Math.round(x) + 26, Math.round(y - 18 + b));
          g.scale(-1, 1);
          g.drawImage(cr[1], 0, 0);
          g.restore();
        } else g.drawImage(cr[1], Math.round(x), Math.round(y - 18 + b));
        if (dk) {
          g.fillStyle = '#ffe98a40';
          g.beginPath();
          const X = Math.round(fl ? x : x + 26),
            d = fl ? -1 : 1;
          g.moveTo(X, y - 9);
          g.lineTo(X + d * 46, y - 15);
          g.lineTo(X + d * 46, y + 2);
          g.lineTo(X, y - 4);
          g.fill();
        }
      },
      big = (x, y, s) => {
        const b = (f >> 4) & 1;
        g.drawImage(A.MY[1], Math.round(x), Math.round(y - 18 * s + b), 26 * s, 18 * s);
      },
      say = (x, y, q) => {
        const w = q === '…' ? 17 : 15;
        R(x, y, w, 11, K);
        R(x + 1, y + 1, w - 2, 9, '#fffbe8');
        R(x + 3, y + 11, 3, 2, K);
        if (q === '…') for (let i = 0; i < 3; i++) R(x + 3 + i * 4, y + 4 - ((f >> 3) % 3 === i ? 1 : 0), 2, 2, K);
        else {
          R(x + 7, y + 2, 2, 4, '#d63a2e');
          R(x + 7, y + 7, 2, 1, '#d63a2e');
        }
      };
    const lamp = (x) => {
      R(x, G - 40, 2, 42, K);
      R(x - 6, G - 41, 8, 2, K);
      R(x - 8, G - 40, 6, 3, '#ffd35c');
      if (dk) {
        g.fillStyle = '#ffe98a22';
        g.beginPath();
        g.moveTo(x - 8, G - 37);
        g.lineTo(x - 2, G - 37);
        g.lineTo(x + 13, G + 4);
        g.lineTo(x - 24, G + 4);
        g.fill();
      }
    };
    function draw() {
      const S = SKY[o.s],
        top = G,
        h = Math.ceil(top / 5);
      S.forEach((q, i) => R(0, i * h, W, h + 1, q));
      if (dk) {
        for (let i = 0; i < 70; i++) {
          const a = (i * 7919) % W,
            b = (i * 104729) % Math.max(1, G - 30);
          if ((i * 13 + (f >> 4)) % 19) R(a, b, 1, 1, i % 5 ? '#fffbe8aa' : '#ffd35c');
        }
        R(W - 44, 18, 12, 18, '#fff1cf');
        R(W - 47, 21, 18, 12, '#fff1cf');
        R(W - 41, 23, 3, 3, '#e3cf9f');
        R(W - 36, 28, 4, 3, '#e3cf9f');
        R(W - 42, 30, 2, 2, '#e3cf9f');
      } else {
        const sx = W - Math.min(70, W * 0.2),
          sy = o.s === 'pm' ? G * 0.55 : 20;
        R(sx, sy, 22, 22, '#ffe07a');
        R(sx + 3, sy + 3, 16, 16, '#fff1a8');
      }
      if (!dk)
        for (let i = 0; i < 5; i++) {
          const x = ((i * 97 + f * 0.12 * (1 + (i % 3) * 0.4)) % (W + 60)) - 50,
            y = 12 + ((i * 31) % Math.max(20, G * 0.5));
          R(x + 6, y, 18, 4, '#fffbe8cc');
          R(x, y + 4, 32, 5, '#fffbe8cc');
        }
      /* far skyline */ const off = o.go ? f * 0.12 : 0;
      for (let i = 0; i < W / 15 + 2; i++) {
        const n = Math.floor(off / 15) + i,
          q = 14 + ((n * 37) % 5) * 7;
        R(i * 15 - (off % 15), G - q - 10, 14, q + 12, dk ? '#2d2d66' : o.s === 'pm' ? '#b0708f' : '#9cc9e8');
      }
      const mv = o.go ? f * 0.5 : 0;
      let tw = 0;
      const row = o.r.map(spr);
      row.forEach((q) => (tw += q.width + 11));
      let X = -(mv % tw);
      while (X < W) {
        for (const q of row) {
          if (X < W && X > -q.width - 2) {
            g.drawImage(q, Math.round(X), G - q.height + 3);
          }
          X += q.width + 11;
        }
      }
      if (dk) {
        g.fillStyle = '#14143a66';
        g.fillRect(0, 0, W, G + 3);
      }
      R(0, G, W, 10, dk ? '#6f6590' : '#f7d794');
      R(0, G + 9, W, 1, K);
      R(0, G + 10, W, 36, dk ? '#343560' : '#5d6a94');
      R(0, G + 12, W, 33, dk ? '#3e4070' : '#6f7dab');
      const dm = o.go ? f * 1.5 : 0;
      for (let i = 0; i < W / 26 + 2; i++) R(i * 26 - (dm % 26), G + 28, 13, 2, '#ffe98a');
      if (k === 'night' || k === 'road') for (let i = 0; i < W / 90 + 2; i++) lamp(i * 90 + 40 - (o.go ? mv % 90 : 0));
      const Y1 = G + 24,
        Y2 = G + 42,
        cx = (W * 0.62) | 0;
      if (k === 'stop') {
        const N = ['Kavya', 'Joel', 'Sneha', 'Rahul'],
          L = 520,
          t = f % L,
          a = t < 130 ? 0 : t < 210 ? 1 : t < 330 ? 2 : 3;
        R(cx - 6, G - 32, 2, 35, K);
        R(cx - 13, G - 38, 16, 9, '#2466dc');
        R(cx - 10, G - 35, 10, 3, '#fffbe8');
        const x =
          a === 0 ? -40 + (cx - 4 + 40) * (1 - (1 - t / 130) ** 2) : a < 3 ? cx - 4 : cx - 4 + ((t - 330) / 6) ** 1.7;
        N.forEach((n, i) => {
          const gone = t > 210 + i * 26 && t < L - 60;
          if (!gone) P(n, cx + 26 + i * 17, G + 8, t > 200 + i * 26 && t < L - 60);
        });
        if (t < 130) say(cx + 30, G - 34, '…');
        car(A.MY, x, Y1);
        car(A.NP[1], W + 30 - ((f * 0.9) % (W + 90)), Y2, 1);
        car(A.NP[2], W + 150 - ((f * 0.7) % (W + 220)), Y2, 1);
      }
      if (k === 'drive') {
        big(W * 0.5, G + 44, 4);
      }
      if (k === 'road') {
        car(A.MY, W * 0.6, Y1);
        car(A.NP[0], ((f * 0.5) % (W + 90)) - 50, Y2);
        car(A.NP[2], W + 40 - ((f * 1.9) % (W + 300)), Y2, 1);
      }
      if (k === 'night') {
        P('Meera', cx, G + 8);
        R(cx + 20, G - 15, 9, 14, K);
        R(cx + 21, G - 14, 7, 11, '#56b8a4');
        if ((f >> 5) % 2) say(cx + 4, G - 34, '!');
        car(A.MY, Math.min(cx - 34, -40 + ((f * 0.9) % (W + 500))), Y1);
        car(A.NP[1], W + 40 - ((f * 0.8) % (W + 160)), Y2, 1);
      }
      if (k === 'pump') {
        for (const x of [cx, cx + 62]) {
          R(x, G - 22, 18, 28, K);
          R(x + 1, G - 21, 16, 26, '#d63a2e');
          R(x + 3, G - 18, 12, 8, '#c9f1ff');
          R(x + 5, G - 16, 4 + ((f >> 5) % 5), 2, K);
          R(x + 18, G - 14, 2, 12, K);
          R(x + 18, G - 3, 5, 2, K);
        }
        R(cx - 14, G - 46, 112, 8, K);
        R(cx - 13, G - 45, 110, 6, '#ffd35c');
        R(cx - 10, G - 38, 4, 44, K);
        R(cx + 90, G - 38, 4, 44, K);
        car(A.MY, cx + 22, Y1);
        P('Imran', cx + 28, G + 8);
        car(A.NP[3], ((f * 0.9) % (W + 120)) - 50, Y2);
      }
      if (k === 'home') {
        const t = f % 420,
          x = cx - 70 + Math.min(t, 150) * 0.55;
        P('Sneha', x, G + 8, t < 150);
        car(A.MY, t < 260 ? cx + 22 : cx + 22 + ((t - 260) / 5) ** 1.8, Y1);
        if (t < 60) say(x + 4, G - 32, '…');
      }
      if (k === 'walk') {
        ['Kavya', 'Teja', 'Meera', 'Imran'].forEach((n, i) =>
          P(n, ((f * 0.45 + i * 24) % (W * 0.62 + 80)) - 20, G + 8, 1),
        );
        car(A.MY, cx + 30, Y1);
      }
      if (k === 'office') {
        [
          ['Priya', 0],
          ['Arjun', 1],
          ['Zoya', 2],
          ['Joel', 3],
          ['Nisha', 4],
          ['Sai', 5],
        ].forEach(([n, i]) => P(n, ((f * 0.4 + i * 47) % (W + 60)) - 30, G + 8, 1));
        car(A.MY, ((f * 1.1) % (W + 140)) - 60, Y1);
        car(A.NP[1], ((f * 1.1 + 70) % (W + 140)) - 60, Y1);
        car(A.NP[2], W + 40 - ((f * 0.9) % (W + 100)), Y2, 1);
      }
      if (k === 'char') {
        [
          ['#d63a2e', 0.2, 0],
          ['#ffd35c', 0.45, 20],
          ['#56b8a4', 0.72, 8],
          ['#fffbe8', 0.88, 30],
        ].forEach(([q, u, d], i) => {
          const x = W * u + Math.sin(f * 0.02 + i) * 8,
            y = 22 + d + Math.cos(f * 0.03 + i * 2) * 4;
          R(x + 2, y, 3, 1, q);
          R(x + 1, y + 1, 5, 1, q);
          R(x, y + 2, 7, 3, q);
          R(x + 1, y + 5, 5, 1, q);
          R(x + 2, y + 6, 3, 1, q);
          for (let j = 0; j < 9; j++) R(x + 3 + Math.sin(f * 0.05 + j * 0.7) * 1.5, y + 7 + j * 2, 1, 1, K);
        });
        P('Farah', cx, G + 8);
        P('Rahul', cx + 17, G + 8);
        car(A.NP[0], ((f * 0.8) % (W + 120)) - 50, Y1);
        car(A.MY, W + 40 - ((f * 0.9) % (W + 90)), Y2, 1);
      }
      if (k === 'end') {
        R(cx + 30, G + 10, W, 36, '#6f6590');
        for (let i = 0; i < 3; i++) {
          const x = cx + 20,
            y = G + 10 + i * 11;
          R(x, y + 7, 9, 2, K);
          R(x + 2, y, 5, 7, '#f47c3c');
          R(x + 2, y + 3, 5, 1, '#fffbe8');
        }
        car(A.MY, Math.min(cx - 34, -40 + f * 0.9), G + 34);
        P('You', cx + 36, G + 38);
        say(cx + 40, G, '…');
      }
    }
    let l = 0;
    const loop = (t) => {
      if (vis && t - l > 32) {
        l = t;
        f++;
        draw();
      }
      if (!still) requestAnimationFrame(loop);
    };
    f = still ? 90 : 0;
    draw();
    if (!still) requestAnimationFrame(loop);
  }
  document.querySelectorAll('.scn').forEach(run);
})();
