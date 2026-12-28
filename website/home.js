/* Home page sections after the story */
(() => {
  const $ = (i) => document.getElementById(i),
    A = PXA,
    still = GT.still,
    s = { a: 'miyapur', b: 'findist', t: 540, on: () => drive() };
  GT.opts($('fa'), $('fb'), $('fti'), s);
  $('ff').onsubmit = (e) => {
    e.preventDefault();
    GT.go(`rides.html?a=${s.a}&b=${s.b}&t=${s.t}`);
  };
  for (const i of ['oa', 'fk']) $(i).href = GT.APP;
  const RD = [
    ['kphb', 'hitec'],
    ['miyapur', 'findist'],
    ['kompally', 'hitec'],
    ['uppal', 'hitec'],
    ['mehdipatnam', 'gachibowli'],
    ['secbad', 'findist'],
  ];
  for (const [a, b] of RD) {
    const r = L.route(a, b),
      x = document.createElement('a');
    x.className = 'rk';
    x.href = `rides.html?a=${a}&b=${b}`;
    x.innerHTML = `<canvas width="200" height="116"></canvas><span><b>${L.name(a)} to ${L.name(b)}</b><i>₹${L.fare(r.km, 4)}</i>${r.km.toFixed(1)} km, about ${r.min} min by car</span>`;
    GT.map(x.firstChild, a, b, 0.4);
    $('rt').append(x);
  }
  let n = 2;
  $('nb').innerHTML = ['Just me', 'One rider', 'Two', 'Three'].map((q) => `<button>${q}</button>`).join('');
  const nb = [...$('nb').children];
  nb.forEach(
    (b, i) =>
      (b.onclick = () => {
        n = i;
        drive();
      }),
  );
  const K = '#2b2b4a',
    P = [A.ME, ...A.FR];
  function drive() {
    const r = L.route(s.a, s.b),
      t = L.total(r.km),
      me = L.fare(r.km, n + 1);
    nb.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
    $('dn').textContent = '₹' + me;
    $('dp').textContent = n
      ? `Your share from ${L.name(s.a)} to ${L.name(s.b)}, instead of ₹${t}. Both ways on 22 workdays, you keep ₹${((t - me) * 44).toLocaleString('en-IN')} a month.`
      : `You pay for all of it, ${L.name(s.a)} to ${L.name(s.b)}, with three seats empty.`;
  }
  const g = $('dc').getContext('2d'),
    R = (x, a, b, w, h, c) => {
      x.fillStyle = c;
      x.fillRect(a, b, w, h);
    };
  let slot = [1, 0, 0, 0],
    fr = 0;
  function dcar() {
    g.clearRect(0, 0, 200, 150);
    const b = Math.round(Math.sin(fr * 0.12) * 0.8),
      y = 67 + b;
    R(g, 0, 128, 200, 2, '#5aa9cf');
    for (let i = 0; i < 7; i++) R(g, ((((i * 34 - fr * (1 + 0)) % 238) + 238) % 238) - 20, 136, 18, 3, '#5aa9cf');
    R(g, 14, 126, 172, 4, '#0003');
    const X = (a, h, w, q, c) => R(g, a, y + h, w, q, c);
    X(48, -28, 96, 34, K);
    X(40, -20, 112, 30, K);
    X(50, -26, 92, 30, '#2f7df6');
    X(44, -18, 104, 26, '#2f7df6');
    X(56, -20, 38, 26, '#c9f1ff');
    X(98, -20, 40, 26, '#c9f1ff');
    [
      [104, 0],
      [68, 1],
      [82, 2],
      [118, 3],
    ].forEach(([a, i]) => {
      const q = slot[i];
      if (q <= 0.02) return;
      g.save();
      g.beginPath();
      g.rect(56, y - 20, 82, 26);
      g.clip();
      const f = A.mk(16, 16, (r, z) => A.face(z, P[i]));
      g.drawImage(f, a, y - 12 + Math.round((1 - q) * 30), 18, 18);
      g.restore();
    });
    X(94, -20, 4, 26, '#1c50b8');
    X(12, 6, 176, 42, K);
    X(14, 8, 172, 38, '#2f7df6');
    X(14, 34, 172, 12, '#1c50b8');
    X(14, 8, 172, 3, '#7db2ff');
    X(180, 16, 7, 9, '#ffe98a');
    X(12, 16, 6, 9, '#ff6a5a');
    X(94, 12, 2, 30, '#1c50b8');
    X(100, 20, 10, 3, '#1c50b8');
    X(60, 20, 10, 3, '#1c50b8');
    for (const a of [34, 138]) {
      R(g, a - 3, 102, 40, 13, K);
      R(g, a, 108, 34, 24, K);
      R(g, a + 4, 104, 26, 30, K);
      R(g, a + 8, 111, 18, 16, '#c9cde0');
      R(g, a + ((fr >> 3) % 2) * 6 + 12, 115, 5, 8, K);
    }
  }
  /* footer street */
  const fc = $('fs'),
    fx = fc.getContext('2d');
  let FW, z;
  const size = () => {
    z = innerWidth < 760 ? 2 : 3;
    FW = Math.ceil(fc.clientWidth / z);
    fc.width = FW;
    fc.height = Math.ceil(fc.clientHeight / z);
  };
  size();
  addEventListener('resize', size);
  const row = [
    A.HS[0],
    A.gul,
    A.HS[2],
    A.TW[0],
    A.neem,
    A.char,
    A.bou,
    A.HS[1],
    A.TW[2],
    A.gul,
    A.HS[3],
    A.neem,
    A.TW[1],
  ];
  function street() {
    const h = fc.height,
      y = h - 34;
    fx.clearRect(0, 0, FW, h);
    R(fx, 0, y - 10, FW, 12, '#f7d794');
    let a = 8,
      i = 0;
    while (a < FW) {
      const q = row[i++ % row.length];
      fx.drawImage(q, a, y - q.height + 2);
      a += q.width + 10;
    }
    R(fx, 0, y, FW, 34, '#5d6a94');
    R(fx, 0, y + 2, FW, 32, '#6f7dab');
    for (let j = 0; j < FW / 22 + 1; j++) R(fx, j * 22, y + 17, 12, 2, '#ffe98a');
    [
      [A.MY, 0.8, 4],
      [A.NP[1], 0.55, 4],
      [A.NP[2], 0.7, 4],
      [A.MY, 0.62, 4],
    ].forEach(([c, v, o], j) => fx.drawImage(c[1], Math.round(((fr * v + j * 190) % (FW + 60)) - 40), y - 3 + o - 4));
    fx.save();
    [
      [A.NP[0], 0.6],
      [A.NP[3], 0.75],
    ].forEach(([c, v], j) => {
      const X = Math.round(FW + 40 - ((fr * v + j * 230) % (FW + 80)));
      fx.save();
      fx.translate(X, y + 17);
      fx.scale(-1, 1);
      fx.drawImage(c[1], -26, 0);
      fx.restore();
    });
    fx.restore();
  }
  let t0 = 0,
    ac = 0;
  const on = (e) => {
    const r = e.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight;
  };
  function loop(t) {
    ac = Math.min(80, ac + t - t0);
    t0 = t;
    if (ac > 16) {
      ac = 0;
      if (!still) fr++;
      if (on($('dc'))) {
        slot = slot.map((q, i) => q + ((i <= n ? 1 : 0) - q) * (still ? 1 : 0.16));
        dcar();
      }
      if (on(fc)) street();
    }
    requestAnimationFrame(loop);
  }
  drive();
  requestAnimationFrame(loop);
})();
