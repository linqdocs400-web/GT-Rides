/* Shared by every page: saved state, header, footer, faces, maps. Test build, nothing leaves this browser. */
(() => {
  const $ = (i) => document.getElementById(i),
    A = PXA,
    KEY = 'gtr-1',
    still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let S = { user: null, trips: [], plan: null, left: 0, pending: null };
  try {
    Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}'));
  } catch (e) {
    try {
      Object.assign(S, JSON.parse(window.name || '{}'));
    } catch (_) {}
  }
  const save = () => {
    const j = JSON.stringify(S);
    try {
      localStorage.setItem(KEY, j);
    } catch (e) {
      window.name = j;
    }
  };
  const esc = (t) =>
    String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const WOM = ['Kavya', 'Sneha', 'Farah', 'Divya', 'Asma', 'Pooja', 'Harika', 'Lakshmi', 'Meera'],
    HA = ['#3a2540', '#1f1f2e', '#5a3528', '#26304f', '#6b3b2a'],
    SK = ['#d99a6c', '#c98858', '#e8b080', '#b97a4e'],
    CL = ['#f279b2', '#56b8a4', '#ffcf3d', '#2f7df6', '#8a6fe0', '#e8685a'];
  const FEM = [
      'Kavya',
      'Sneha',
      'Farah',
      'Divya',
      'Asma',
      'Pooja',
      'Harika',
      'Lakshmi',
      'Meera',
      'Anu',
      'Priya',
      'Zoya',
      'Nisha',
      'Mom',
    ],
    who = (n) => {
      let h = 0;
      for (const c of n) h = (h * 31 + c.charCodeAt(0)) >>> 0;
      return {
        n,
        hair: HA[h % 5],
        sk: SK[(h >>> 3) % 4],
        cl: CL[(h >>> 5) % 6],
        gl: h % 7 === 0,
        st: FEM.includes(n) ? 10 + ((h >>> 7) % 4) : (h >>> 7) % 5,
      };
    };
  const face = (n) => {
    const c = A.mk(16, 16, (r, g) => A.face(g, who(n)));
    c.className = 'pf';
    return c;
  };
  /* pixel map of a real route, with the car somewhere along it */
  const map = (c, a, b, u = 0, kind) => {
    const W = c.width,
      H = c.height,
      g = c.getContext('2d'),
      p = L.route(a, b).pts,
      xs = p.map((q) => q[0]),
      ys = p.map((q) => q[1]),
      x0 = Math.min(...xs),
      x1 = Math.max(...xs),
      y0 = Math.min(...ys),
      y1 = Math.max(...ys),
      m = 30,
      k = Math.min((W - m * 2) / (x1 - x0 || 1), (H - m * 2 - 8) / (y1 - y0 || 1)),
      ox = (W - (x1 - x0) * k) / 2,
      oy = (H + 14 - (y1 - y0) * k) / 2,
      q = p.map((v) => [ox + (v[0] - x0) * k, oy + (y1 - v[1]) * k]),
      l = [0];
    for (let i = 1; i < q.length; i++) l.push(l[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
    const at = (d) => {
      let i = 1;
      while (i < l.length - 1 && l[i] < d) i++;
      const f = (d - l[i - 1]) / (l[i] - l[i - 1] || 1);
      return [q[i - 1][0] + (q[i][0] - q[i - 1][0]) * f, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * f];
    };
    g.fillStyle = '#f7d794';
    g.fillRect(0, 0, W, H);
    let sd = 7;
    const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < (W * H) / 160; i++) {
      g.fillStyle = R() < 0.5 ? '#edc278' : '#ffe7b4';
      g.fillRect((R() * W) | 0, (R() * H) | 0, 2, 1);
    }
    const T = l[l.length - 1],
      pt = [];
    for (let d = 0; d <= T; d += 1) pt.push(at(d));
    for (const [w, col] of [
      [11, '#fff1cf'],
      [9, '#5d6a94'],
      [7, '#6f7dab'],
    ]) {
      g.fillStyle = col;
      for (const v of pt) g.fillRect(Math.round(v[0] - w / 2), Math.round(v[1] - w / 2), w, w);
    }
    g.fillStyle = '#ffe98a';
    pt.forEach((v, i) => {
      if (i % 7 < 3) g.fillRect(Math.round(v[0]), Math.round(v[1]), 1, 1);
    });
    const items = [],
      far = (x, y, r) => pt.every((v) => Math.hypot(v[0] - x, v[1] - y) > r);
    for (let i = 0; i < 90 && items.length < Math.max(6, (W * H) / 3600); i++) {
      const x = R() * W,
        y = 20 + R() * (H - 24);
      if (far(x, y - 8, 20) && items.every((o) => Math.hypot(o[1] - x, o[2] - y) > 26))
        items.push([[A.gul, A.neem, A.bou, A.HS[1], A.neem][(R() * 5) | 0], x, y]);
    }
    items.push(
      [A.HS[0], pt[0][0] + (pt[0][0] > W / 2 ? 26 : -26), pt[0][1] + 10],
      [A.TW[1], pt[pt.length - 1][0] + (pt[pt.length - 1][0] > W / 2 ? 26 : -26), pt[pt.length - 1][1] + 10],
    );
    items
      .sort((a, b) => a[2] - b[2])
      .forEach(([s, x, y]) =>
        g.drawImage(s, Math.max(0, Math.min(W - s.width, Math.round(x - s.width / 2))), Math.round(y - s.height)),
      );
    const d = u * T,
      P = at(d),
      N = at(Math.min(T, d + 3)),
      M = at(Math.max(0, d - 3)),
      dx = N[0] - M[0],
      dy = N[1] - M[1],
      S = A.MY;
    g.save();
    if (Math.abs(dx) > Math.abs(dy)) {
      g.translate(Math.round(P[0]), Math.round(P[1]) - 10);
      if (dx < 0) g.scale(-1, 1);
      g.drawImage(S[1], -13, 0);
    } else g.drawImage(S[dy < 0 ? 0 : 2], Math.round(P[0]) - 8, Math.round(P[1]) - 14);
    g.restore();
  };
  const APP = 'https://gotogetherrides-app.vercel.app',
    pg = (location.pathname.match(/(\w+)(?:\.html)?$/) || [0, 'index'])[1],
    LK = [
      ['rides', 'Find a ride'],
      ['offer', 'Offer a ride'],
      ['how', 'How it works'],
      ['safety', 'Safety'],
      ['plans', 'Plans'],
      ['app', 'Get the app'],
    ];
  const hd = () => {
    const n = $('nav'),
      u = S.user,
      ac = S.trips.some((t) => t.state !== 'done' && t.state !== 'gone');
    n.innerHTML =
      `<a class="br" href="index.html">GoTogetherRides</a>` +
      LK.map(([h, t]) => `<a class="l" href="${h}.html" ${h === pg ? 'aria-current="page"' : ''}>${t}</a>`).join('') +
      (u || S.trips.length
        ? `<a class="l" href="trips.html" ${pg === 'trips' ? 'aria-current="page"' : ''}>My rides${ac ? '<i class="dot"></i>' : ''}</a>`
        : '') +
      (u
        ? `<a class="me" href="login.html" aria-label="Your account">${esc(u.name)}</a>`
        : '<a class="bt" href="login.html">Sign in</a>') +
      `<button id="mn" aria-expanded="false" aria-controls="mm">Menu</button><div id="mm" hidden>${LK.map(([h, t]) => `<a href="${h}.html">${t}</a>`).join('')}<a href="trips.html">My rides</a><a href="work.html">For offices and colleges</a><a href="help.html">Help</a><a href="login.html">${u ? esc(u.name) : 'Sign in'}</a></div>`;
    const c = A.mk(26, 18, (r, g) => g.drawImage(A.MY[1], 0, 0));
    n.querySelector('.br').prepend(c);
    if (u) n.querySelector('.me').prepend(face(u.name));
    const b = $('mn'),
      m = $('mm');
    b.onclick = () => {
      m.hidden = !m.hidden;
      b.setAttribute('aria-expanded', !m.hidden);
      b.textContent = m.hidden ? 'Menu' : 'Close';
      document.documentElement.style.overflow = m.hidden ? '' : 'hidden';
    };
    addEventListener('keydown', (e) => e.key === 'Escape' && !m.hidden && b.click());
  };
  if ($('nav')) hd();
  if ($('ft'))
    $('ft').innerHTML =
      `<div class="fg"><div><a class="fb" href="index.html">GoTogetherRides</a><p>Share the road you already take to work, in Hyderabad.</p></div>${[
        [
          'Ride',
          [
            ['rides', 'Find a ride'],
            ['offer', 'Offer a ride'],
            ['trips', 'My rides'],
            ['app', 'Get the app'],
          ],
        ],
        [
          'Know',
          [
            ['how', 'How it works'],
            ['safety', 'Safety'],
            ['plans', 'Plans'],
            ['about', 'About us'],
          ],
        ],
        [
          'Talk',
          [
            ['work', 'For offices and colleges'],
            ['help', 'Help'],
            ['login', 'Your account'],
          ],
        ],
      ]
        .map(
          ([h, l]) =>
            `<nav aria-label="${h}"><b>${h}</b>${l.map(([a, t]) => `<a href="${a}.html">${t}</a>`).join('')}</nav>`,
        )
        .join(
          '',
        )}</div><p class="fs">Preview website. People, rides and payments are invented, and no message or alert is sent. In an emergency call 112. Roads and distances © OpenStreetMap contributors.</p>`;
  let tt;
  const toast = (m) => {
    let t = $('toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'toast';
      t.className = 'w';
      t.setAttribute('role', 'status');
      document.body.append(t);
    }
    t.textContent = m;
    t.style.display = 'block';
    clearTimeout(tt);
    tt = setTimeout(() => (t.style.display = 'none'), 3600);
  };
  const opts = (a, b, t, s) => {
    for (const e of [a, b]) e.innerHTML = L.P.map((p) => `<option value="${p.id}">${p.name}</option>`).join('');
    if (t)
      t.innerHTML = Array.from({ length: 32 }, (_, i) => 360 + i * 30)
        .map((m) => `<option value="${m}">${L.clock(m)}</option>`)
        .join('');
    a.value = s.a;
    b.value = s.b;
    if (t) t.value = s.t;
    const ch = (k, e) => {
      const v = k === 't' ? +e.value : e.value,
        o = k === 'a' ? 'b' : 'a';
      if (k !== 't' && v === s[o]) {
        s[o] = s[k];
        (o === 'a' ? a : b).value = s[o];
      }
      s[k] = v;
      s.on && s.on();
    };
    a.onchange = () => ch('a', a);
    b.onchange = () => ch('b', b);
    if (t) t.onchange = () => ch('t', t);
  };
  const used = () => S.trips.filter((t) => t.role === 'rider' && t.met).length,
    can = () => (S.plan ? S.left > 0 : used() < 2);
  /* small step pictures */
  const steps = () =>
    document.querySelectorAll('[data-s]').forEach((c) => {
      if (!c.offsetParent) return;
      const g = c.getContext('2d'),
        k = c.dataset.s,
        K = '#2b2b4a',
        R = (x, y, w, h, q) => {
          g.fillStyle = q;
          g.fillRect(x, y, w, h);
        },
        P = (n, x, y = 56) => g.drawImage(A.man(who(n)), x, y - 26),
        car = (x, y = 52) => g.drawImage(A.MY[1], x, y - 18);
      R(0, 0, 96, 64, '#9bd8f0');
      R(0, 10, 96, 8, '#b9e6f5');
      R(0, 44, 96, 20, '#f7d794');
      if (k === 'home') {
        g.drawImage(A.HS[1], 4, 46 - A.HS[1].height);
        R(48, 12, 38, 26, K);
        R(50, 14, 34, 22, '#fffbe8');
        R(54, 18, 4, 4, '#2466dc');
        R(54, 28, 4, 4, '#d63a2e');
        R(61, 19, 18, 2, K);
        R(61, 29, 14, 2, K);
        P('Sneha', 46, 62);
      }
      if (k === 'ask') {
        [
          ['Kavya', 6],
          ['Rahul', 26],
          ['Farah', 46],
          ['Joel', 66],
        ].forEach(([n, x], i) => {
          if (i === 1) R(x - 2, 26, 20, 34, '#ffd35c');
          P(n, x, 58);
        });
        R(40, 16, 3, 8, '#d63a2e');
        R(33, 19, 9, 3, '#d63a2e');
      }
      if (k === 'yes') {
        P('Teja', 14, 58);
        car(46, 56);
        R(30, 14, 20, 13, K);
        R(31, 15, 18, 11, '#fffbe8');
        [
          [35, 20],
          [37, 22],
          [39, 20],
          [41, 18],
          [43, 16],
        ].forEach(([x, y]) => R(x, y, 2, 2, '#2f8f5f'));
      }
      if (k === 'code') {
        P('Meera', 8, 60);
        car(62, 58);
        '4821'.split('').forEach((d, i) => {
          R(26 + i * 12, 14, 11, 15, K);
          g.fillStyle = '#ffd35c';
          g.font = '14px J';
          g.textAlign = 'center';
          g.fillText(d, 31.5 + i * 12, 26);
        });
      }
      if (k === 'split') {
        car(34, 60);
        ['#d63a2e', '#ffd35c', '#2466dc', '#56b8a4'].forEach((q, i) => {
          R(12 + i * 19, 14, 15, 15, K);
          R(13 + i * 19, 15, 13, 13, q);
          g.fillStyle = '#fffbe8';
          g.font = '13px J';
          g.textAlign = 'center';
          g.fillText('₹', 19.5 + i * 19, 26);
        });
      }
    });
  document.fonts && document.fonts.ready.then(() => steps());
  window.GT = {
    APP,
    steps,
    S,
    save,
    esc,
    who,
    face,
    map,
    toast,
    opts,
    WOM,
    used,
    can,
    still,
    hd,
    go: (u) => (location.href = u),
  };
})();
