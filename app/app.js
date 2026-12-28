/* GoTogetherRides app. Test build: everything stays on this phone. */
(() => {
  'use strict';
  let top = null;
  const $ = (i) => (top && top.el.querySelector('#' + i)) || document.getElementById(i),
    KEY = 'gtr-app-2',
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    esc = (t) =>
      String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const BLANK = () => ({
    u: null,
    cur: null,
    hist: [],
    rep: [],
    chats: {},
    notes: [],
    seen: 0,
    on: false,
    dark: false,
    pr: { rides: true, chat: true, remind: true },
    q: { mode: 0, a: 'kphb', b: 'hitec', t: 510, back: 1110, days: [1, 1, 1, 1, 1, 0, 0], date: 1 },
    f: 0,
  });
  let st = BLANK();
  try {
    st = Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}'));
  } catch (e) {}
  const save = () => {
      try {
        localStorage.setItem(KEY, JSON.stringify(st));
      } catch (e) {}
    },
    buzz = (n) => {
      try {
        navigator.vibrate && navigator.vibrate(n || 8);
      } catch (e) {}
    };
  /* people */
  const WOM = ['Kavya', 'Sneha', 'Farah', 'Divya', 'Asma', 'Pooja', 'Harika', 'Lakshmi'],
    FEM = [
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
    hsh = (n) => {
      let h = 0;
      for (const c of String(n)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
      return Math.imul(h ^ (h >>> 15), 2654435761) >>> 0;
    },
    isF = (n) => FEM.includes(n) || !!(st.u && st.u.name === n && st.u.g === 'Woman'),
    FU = {},
    fu = (n) =>
      FU[n + isF(n)] || (FU[n + isF(n)] = 'data:image/svg+xml,' + encodeURIComponent(INK.por(hsh(n), isF(n)))),
    face = (n, c = '') => `<img class="av ${c}" alt="" src="${fu(n)}">`,
    fc = (n) => {
      const i = new Image();
      i.src = fu(n);
      i.alt = '';
      return i;
    },
    nm = (i) => L.name(i),
    rs = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
  const DN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    day = (n) => {
      const d = new Date();
      d.setDate(d.getDate() + n);
      return d;
    },
    dl = (n) =>
      n === 0
        ? 'Today'
        : n === 1
          ? 'Tomorrow'
          : day(n).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  const RATE = { bike: 3.08, scooter: 3.28, petrol: 9, diesel: 6.5, ev: 2.5 },
    trustOf = (d) => Math.min(98, 62 + Math.round(d.trips / 6) + (d.name.length % 5));
  const find = () => {
    const q = st.q;
    return L.rides(q.a, q.b, q.t)
      .map((d, i) => {
        const tr = trustOf(d),
          r = L.route(q.a, q.b),
          p = {
            'Same road': 27 + (i % 4),
            'Pickup distance': Math.round(15 * (1 - d.walk / 2000)),
            'Drop distance': 13 + (i % 3),
            'Leaving time': Math.round(15 * (1 - Math.abs(d.off) / 60)),
            'No detour': 9,
            Vehicle: 5,
            Preferences: 4,
            Trust: Math.round(tr / 20),
          },
          m = Object.values(p).reduce((a, b) => a + b, 0);
        return {
          ...d,
          a: q.a,
          b: q.b,
          wo: WOM.includes(d.name) && i % 2 === 0,
          trust: tr,
          parts: p,
          match: m,
          total: r.km * (d.bike ? 3.08 : 9),
          fair: (r.km * (d.bike ? 3.08 : 9)) / d.people,
          plate: 'TS 0' + (7 + (i % 3)) + ' ' + 'EFGHJK'[i] + 'B ' + (1200 + ((d.trips * 41) % 8000)),
        };
      })
      .sort((x, y) => y.match - x.match);
  };
  const note = (t, k) => {
      st.notes.unshift({ t, k: k || 'home', at: Date.now() });
      st.notes.length = Math.min(30, st.notes.length);
      save();
      bar();
    },
    say = (n, t, me) => {
      const c = st.chats[n] || (st.chats[n] = { m: [], un: 0 });
      c.m.push({ t, me, at: Date.now() });
      c.at = Date.now();
      if (!me && !(top && top.n === 'chat' && top.p === n)) c.un++;
      save();
    };
  /* ---------- moving between screens ---------- */
  let stack = [],
    map = null,
    busy = 0;
  const app = $('app'),
    EZ = 'cubic-bezier(.22,.9,.24,1)',
    an = (e, k, d = 340) =>
      calm ? { finished: Promise.resolve() } : e.animate(k, { duration: d, easing: EZ, fill: 'none' });
  function draw(e, first) {
    const v = S[e.n](e.p, e),
      el = e.el,
      b = el.querySelector('.bd,.pn'),
      y = b ? b.scrollTop : 0;
    e.v = v;
    el.className = 'scr' + (v.mp ? ' mp' : '') + (v.tab ? ' tab' : '') + (first ? '' : ' na');
    el.innerHTML = v.html;
    const nb = el.querySelector('.bd,.pn');
    if (nb && !first) nb.scrollTop = y;
    v.init && v.init(el, first);
    first && count(el);
    if (e === top) after(v, el);
  }
  function after(v, el) {
    app.classList.toggle(
      'sea',
      (top.n === 'results' && !top.p.ok) ||
        (top.n === 'trip' && !!st.cur && (st.cur.s === 'asked' || st.cur.s === 'posted')),
    );
    $('tb').classList.toggle('off', !v.tab);
    bar();
    if (v.map && map) {
      const p = el.querySelector('.pn');
      map.show({ ...v.map, pad: p ? p.offsetHeight : 0 });
    }
  }
  function put(n, p, dir) {
    const e = { n, p, el: document.createElement('div') },
      old = top;
    e.el.className = 'scr';
    top = e;
    $('stk').append(e.el);
    draw(e, true);
    move(e, old, dir);
    return e;
  }
  function move(nw, old, dir) {
    busy++;
    const done = [];
    nw.el.style.display = '';
    if (nw.v.mp) {
      [...nw.el.children].forEach((c) => {
        if (!c.classList.contains('sp'))
          done.push(
            an(
              c,
              c.classList.contains('pn')
                ? [{ transform: 'translateY(70%)' }, { transform: 'none' }]
                : [{ opacity: 0 }, { opacity: 1 }],
            ),
          );
      });
      if (old && !old.v.mp) {
        $('stk').append(old.el);
        done.push(
          an(
            old.el,
            dir < 0 ? [{ transform: 'none' }, { transform: 'translateX(100%)' }] : [{ opacity: 1 }, { opacity: 0 }],
            280,
          ),
        );
      } else if (old) old.el.style.display = 'none';
    } else if (dir) {
      if (dir < 0 && old) $('stk').append(old.el);
      if (dir < 0) {
        done.push(an(nw.el, [{ transform: 'translateX(-24%)' }, { transform: 'none' }]));
        old && done.push(an(old.el, [{ transform: 'none' }, { transform: 'translateX(100%)' }]));
      } else {
        done.push(an(nw.el, [{ transform: 'translateX(100%)' }, { transform: 'none' }]));
        old && !old.v.mp && done.push(an(old.el, [{ transform: 'none' }, { transform: 'translateX(-24%)' }]));
      }
    } else
      done.push(
        an(
          nw.el,
          [
            { opacity: 0, transform: 'translateY(10px)' },
            { opacity: 1, transform: 'none' },
          ],
          220,
        ),
      );
    Promise.all(done.map((d) => d.finished))
      .catch(() => {})
      .then(() => {
        busy--;
        if (old && old !== top) {
          old.el.style.display = 'none';
          if (!stack.includes(old)) old.el.remove();
        }
      });
  }
  const push = (n, p) => {
      if (busy > 1) return;
      shut();
      stack.push(put(n, p, 1));
    },
    swap = (n, p) => {
      shut();
      stack.pop();
      const o = top;
      stack.push(put(n, p, 1));
    },
    root = (n, p) => {
      shut();
      stack = [];
      stack.push(put(n, p, 0));
    },
    redraw = () => {
      top && draw(top);
    };
  function back() {
    if ($('cal').classList.contains('on')) {
      $('cal').classList.remove('on');
      return 1;
    }
    if (shOn) {
      shut();
      return 1;
    }
    if (top.v.back) {
      top.v.back();
      return 1;
    }
    if (stack.length > 1) {
      const old = stack.pop();
      top = stack[stack.length - 1];
      top.el.style.display = '';
      draw(top);
      move(top, old, -1);
      return 1;
    }
    if (top.v.tab && top.n !== 'home') {
      root('home');
      return 1;
    }
    return 0;
  }
  window.__back = () => !!back();
  history.replaceState(0, '');
  history.pushState(1, '');
  addEventListener('popstate', () => {
    if (back()) history.pushState(1, '');
    else history.back();
  });
  /* swipe from the left edge */
  {
    let g = null;
    $('stk').addEventListener('pointerdown', (e) => {
      const x = e.clientX - app.getBoundingClientRect().left;
      if (x < 26 && stack.length > 1 && !top.v.mp && !top.v.back && !shOn && !busy)
        g = { x: e.clientX, d: 0, u: stack[stack.length - 2], id: e.pointerId };
    });
    addEventListener('pointermove', (e) => {
      if (!g || e.pointerId !== g.id) return;
      g.d = Math.max(0, e.clientX - g.x);
      if (g.d > 6) {
        g.u.el.style.display = '';
        top.el.style.transform = `translateX(${g.d}px)`;
        if (!g.u.v.mp) g.u.el.style.transform = `translateX(${-24 + (24 * g.d) / app.clientWidth}%)`;
      }
    });
    const end = () => {
      if (!g) return;
      const { d, u } = g,
        t = top.el,
        w = app.clientWidth;
      g = null;
      if (d <= 6) {
        return;
      }
      u.el.style.transform = '';
      if (d > w * 0.3) {
        t.style.transform = '';
        const o = stack.pop();
        top = u;
        draw(top);
        busy++;
        an(o.el, [{ transform: `translateX(${d}px)` }, { transform: 'translateX(100%)' }], 200).finished.then(() => {
          busy--;
          o.el.remove();
        });
        buzz();
      } else {
        an(t, [{ transform: `translateX(${d}px)` }, { transform: 'none' }], 220);
        t.style.transform = '';
        u.el.style.display = 'none';
      }
    };
    addEventListener('pointerup', end);
    addEventListener('pointercancel', end);
  }
  /* small moments */
  const count = (el) => {
    if (calm) return;
    el.querySelectorAll('.big:not(#sn),.stat').forEach((e) => {
      const t = e.textContent,
        m = t.match(/[\d,]+(\.\d)?/);
      if (!m) return;
      const n = +m[0].replace(/,/g, ''),
        d = m[1] ? 1 : 0;
      if (n < 2) return;
      const t0 = performance.now(),
        go = (k) => {
          if (!e.isConnected) return;
          const u = Math.min(1, (k - t0) / 650),
            v = n * (1 - (1 - u) ** 3);
          e.textContent = u < 1 ? t.replace(m[0], d ? v.toFixed(1) : Math.round(v).toLocaleString('en-IN')) : t;
          u < 1 && requestAnimationFrame(go);
        };
      go(t0);
    });
  };
  const party = () => {
    if (calm) return;
    const b = document.createElement('div');
    b.className = 'pty';
    app.append(b);
    const C = ['#1c5cf0', '#6fd0f2', '#f0a020', '#e06bab', '#1d8a55'];
    for (let i = 0; i < 34; i++) {
      const e = document.createElement('i');
      e.style.cssText = `background:${C[i % 5]};width:${6 + (i % 4) * 2}px;height:${i % 3 ? 12 : 7}px;border-radius:${i % 3 ? 3 : 9}px`;
      b.append(e);
      const a = Math.PI * (1.12 + 0.76 * Math.random()),
        r = 140 + Math.random() * 230,
        x = Math.cos(a) * r,
        y = Math.sin(a) * r * 1.25;
      e.animate(
        [
          { transform: 'translate(0,0) rotate(0)', opacity: 1 },
          {
            transform: `translate(${x}px,${y}px) rotate(${r * 2}deg)`,
            opacity: 1,
            offset: 0.45,
            easing: 'cubic-bezier(.4,0,.8,.6)',
          },
          { transform: `translate(${x * 1.25}px,${y + 420}px) rotate(${r * 4}deg)`, opacity: 0 },
        ],
        { duration: 1500 + Math.random() * 500, easing: 'cubic-bezier(.1,.8,.3,1)', fill: 'forwards' },
      );
    }
    setTimeout(() => b.remove(), 2100);
  };
  const tick2 = (t) => {
    const e = document.createElement('div');
    e.className = 'okp';
    e.setAttribute('role', 'status');
    e.innerHTML = `<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="36"/><path d="M24 41L35 52L57 29"/></svg><b>${t}</b>`;
    app.append(e);
    buzz([12, 60, 18]);
    setTimeout(
      () => {
        e.classList.add('out');
        setTimeout(() => e.remove(), 260);
      },
      calm ? 900 : 1150,
    );
  };
  app.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.bt,.dy button,.tw button,.ad span');
    if (!b || calm || b.disabled) return;
    const r = b.getBoundingClientRect(),
      s = document.createElement('u');
    s.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px`;
    b.append(s);
    setTimeout(() => s.remove(), 520);
  });
  /* sheets, messages */
  let shOn = false;
  function sheet(h, init) {
    const s = $('sh');
    s.querySelector('.c').innerHTML = h;
    s.style.transform = '';
    s.classList.add('on');
    $('ov').classList.add('on');
    shOn = true;
    init && init(s);
  }
  function shut() {
    if (!shOn) return;
    shOn = false;
    const s = $('sh');
    s.style.transform = '';
    s.classList.remove('on');
    $('ov').classList.remove('on');
  }
  $('ov').onclick = shut;
  {
    let y0 = null,
      d = 0;
    const s = $('sh'),
      g = s.querySelector('.gr');
    g.onpointerdown = (e) => {
      y0 = e.clientY;
      d = 0;
      g.setPointerCapture(e.pointerId);
      s.style.transition = 'none';
    };
    g.onpointermove = (e) => {
      if (y0 === null) return;
      d = Math.max(0, e.clientY - y0);
      s.style.transform = `translateY(${d}px)`;
    };
    g.onpointerup = g.onpointercancel = () => {
      if (y0 === null) return;
      y0 = null;
      s.style.transition = '';
      d > 90 ? shut() : (s.style.transform = '');
    };
  }
  let tt;
  const toast = (t, n) => {
    const e = $('to');
    e.innerHTML = (n ? face(n) : '') + `<span>${esc(t)}</span>`;
    e.classList.add('on');
    buzz(12);
    clearTimeout(tt);
    tt = setTimeout(() => e.classList.remove('on'), 3200);
  };
  $('to').onclick = () => $('to').classList.remove('on');
  const TB = [
    ['home', 'Home', 'home'],
    ['rides', 'Rides', 'rides'],
    ['offer', '', 'plus'],
    ['msgs', 'Messages', 'chat'],
    ['me', 'Profile', 'user'],
  ];
  function bar() {
    const un = Object.values(st.chats).reduce((a, c) => a + c.un, 0);
    $('tb').innerHTML = TB.map(([n, l, i]) =>
      i === 'plus'
        ? `<button class="ad" data-a="offer" aria-label="Offer a ride"><span>${ic(i)}</span></button>`
        : `<button data-a="tab:${n}" ${top && top.n === n ? 'aria-current="page"' : ''}>${ic(i)}${l}${n === 'msgs' && un ? `<i class="dt" style="font-style:normal">${un}</i>` : n === 'rides' && st.cur ? '<i class="dt" style="font-style:normal">1</i>' : ''}</button>`,
    ).join('');
  }
  app.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]');
    if (!b || b.disabled) return;
    const [k, ...r] = b.dataset.a.split(':');
    buzz();
    ACT[k] && ACT[k](r.join(':'), b);
  });
  /* ---------- bits ---------- */
  const hd = (t, x = '') =>
      `<header class="hd"><button class="ib" data-a="back" aria-label="Back">${ic('back')}</button><h2>${t}</h2>${x}</header>`,
    seg = (l, i, a) =>
      `<div class="seg"><i style="width:${100 / l.length}%;transform:translateX(${i * 100}%)"></i>${l.map((t, k) => `<button data-a="${a}:${k}" aria-pressed="${k === i}">${t}</button>`).join('')}</div>`,
    ab = (a, b, t = 'q') =>
      `<div class="ab"><button data-a="place:${t},a"><i></i><span><small>Pickup</small><b>${nm(a)}</b></span></button><button data-a="place:${t},b"><i></i><span><small>Drop</small><b>${nm(b)}</b></span></button><button class="sw" data-a="flip:${t}" aria-label="Swap pickup and drop">${ic('swap')}</button></div>`,
    days = (d, a) =>
      `<div class="dy">${d.map((x, i) => `<button data-a="${a}:${i}" aria-pressed="${!!x}" aria-label="${DN[i]}">${DN[i][0]}</button>`).join('')}</div>`,
    it = (a, i, t, s, x) =>
      `<button class="it" data-a="${a}">${i}<span class="g"><b class="n">${t}</b><small>${s || ''}</small></span>${x || ic('go')}</button>`,
    tog = (k, t, s, v) =>
      `<div class="it"><div><b class="n">${t}</b><small>${s}</small></div><button class="tg" role="switch" aria-checked="${!!v}" data-a="tog:${k}" aria-label="${t}"></button></div>`,
    empty = (n, t, s, b) =>
      `<div class="ey">${n ? pic(n) : ''}<h2>${t}</h2><p class="m" style="margin:10px auto 22px;max-width:19em">${s}</p>${b || ''}</div>`;
  const F = { q: () => st.q, o: () => OF };
  let OF = null;
  const live = () => st.cur && st.cur.s !== 'done',
    freeLeft = () => (st.u.plan ? st.u.left : Math.max(0, 2 - (st.u.used || 0)));
  const wheel = (cur, fn, title = 'Leaving at') => {
    let h = Math.floor(cur / 60),
      m = (Math.round((cur % 60) / 5) * 5) % 60;
    const H = h % 12 || 12,
      P = h < 12 ? 0 : 1;
    sheet(
      `<h2>${title}</h2><div class="wh"><div id="w1">${Array.from({ length: 12 }, (_, i) => `<p>${i + 1}</p>`).join('')}</div><div id="w2">${Array.from({ length: 12 }, (_, i) => `<p>${String(i * 5).padStart(2, '0')}</p>`).join('')}</div><div id="w3"><p>AM</p><p>PM</p></div></div><button class="bt" id="wk">Set time</button>`,
      () => {
        const g = ['w1', 'w2', 'w3'].map($);
        [H - 1, m / 5, P].forEach((v, i) => {
          g[i].scrollTop = v * 52;
          let l = v;
          g[i].onscroll = () => {
            const n = Math.round(g[i].scrollTop / 52);
            if (n !== l) {
              l = n;
              buzz(4);
            }
          };
        });
        $('wk').onclick = () => {
          const [a, b, c] = g.map((e) => Math.round(e.scrollTop / 52));
          shut();
          fn((((a + 1) % 12) + c * 12) * 60 + b * 5);
        };
      },
    );
  };
  const pic = (k, c = '') => `<div class="ill ${c}">${INK.SC[k]()}</div>`;
  /* ---------- screens ---------- */
  const S = {
    onb: () => ({
      html: `<div class="ob"><div>${[
        ['Pool daily. Save more.', 'Share the road you already take to work, and split the petrol.'],
        [
          'Why ride alone when your twin exists?',
          'We find people on your road, at your time. We call them Ride Twins.',
        ],
        ['Verified profiles and Women Only mode', 'Everyone is ID checked. Women can choose to ride only with women.'],
      ]
        .map(
          ([a, b], i) =>
            `<section>${pic(['pool', 'twin', 'safe'][i])}<div class="x"><h1>${a}</h1><p class="m" style="margin-top:12px;font-size:17px">${b}</p></div></section>`,
        )
        .join(
          '',
        )}</div></div><div class="ft"><div class="pg" style="margin-bottom:18px"><i class="on"></i><i></i><i></i></div><div class="row"><button class="bt s" data-a="toLogin">Skip</button><button class="bt" id="nx">Next</button></div></div>`,
      init(el) {
        let i = 0,
          x0 = null,
          d = 0;
        const t = el.querySelector('.ob>div'),
          w = () => t.parentNode.clientWidth,
          set = () => {
            t.style.transform = `translateX(${-i * w()}px)`;
            el.querySelectorAll('.pg i').forEach((q, j) => q.classList.toggle('on', j <= i));
            $('nx').textContent = i === 2 ? "Let's start" : 'Next';
          };
        $('nx').onclick = () => {
          buzz();
          i < 2 ? (i++, set()) : ACT.toLogin();
        };
        t.onpointerdown = (e) => {
          x0 = e.clientX;
          d = 0;
          t.style.transition = 'none';
          t.setPointerCapture(e.pointerId);
        };
        t.onpointermove = (e) => {
          if (x0 === null) return;
          d = e.clientX - x0;
          if ((i === 0 && d > 0) || (i === 2 && d < 0)) d *= 0.3;
          t.style.transform = `translateX(${-i * w() + d}px)`;
        };
        t.onpointerup = t.onpointercancel = () => {
          if (x0 === null) return;
          x0 = null;
          t.style.transition = '';
          if (d < -50 && i < 2) i++;
          else if (d > 50 && i > 0) i--;
          set();
        };
      },
    }),
    login: () => ({
      html: `<div class="bd" style="padding-top:calc(var(--st) + 14px)">${pic('scoot', 'lg')}<span class="tag">Mission 1000</span><h1 style="margin-top:12px">Enter your phone number to get started</h1><label class="f">Mobile number<input id="ph" inputmode="numeric" autocomplete="tel-national" maxlength="10" placeholder="98765 43210"></label><p class="er" id="er" role="alert"></p><button class="bt" id="ct">Continue</button><div style="text-align:center;margin:18px 0" class="m">or</div><button class="bt s" id="gg">Continue with Google</button><p class="nt">Test app. Any 10 digit number works and no SMS is sent.</p></div><div class="ft"><button class="bt s" data-a="guest">Look around first</button></div>`,
      init() {
        const go = () => {
          const v = $('ph').value.replace(/\D/g, '');
          if (!/^[6-9]\d{9}$/.test(v)) {
            err(
              v ? 'That number does not look right. Indian numbers have 10 digits.' : 'Type your mobile number first.',
            );
            return;
          }
          push('otp', v);
        };
        $('ct').onclick = go;
        $('ph').onkeydown = (e) => e.key === 'Enter' && go();
        $('gg').onclick = () => {
          toast('Test app, so Google is skipped.');
          push('setup', { i: 0, phone: '', d: {} });
        };
      },
    }),
    otp: (p) => ({
      html:
        hd('') +
        `<div class="bd"><h1>Check your phone</h1><p class="m" style="margin-top:10px;font-size:17px">4 digit code for +91 ${p}</p><div class="otp"><span></span><span></span><span></span><span></span><input id="oc" inputmode="numeric" autocomplete="one-time-code" maxlength="4" aria-label="4 digit code"></div><p class="er" id="er" role="alert"></p><button class="it" id="rsd" disabled><span class="g m">Send again in 20 s</span></button><p class="nt">The test code is 1234.</p></div>`,
      init(el) {
        const c = $('oc'),
          b = [...el.querySelectorAll('.otp span')],
          pt = () =>
            b.forEach((s, i) => {
              s.textContent = c.value[i] || '';
              s.classList.toggle('a', i <= c.value.length);
            });
        setTimeout(() => c.focus(), calm ? 0 : 380);
        pt();
        c.oninput = () => {
          c.value = c.value.replace(/\D/g, '');
          pt();
          $('er').textContent = '';
          if (c.value.length === 4) {
            if (c.value === '1234') {
              buzz([10, 40, 10]);
              swap('setup', { i: 0, phone: p, d: {} });
            } else {
              err('That code is not right. Try 1234.', el.querySelector('.otp'));
              c.value = '';
              setTimeout(pt, 250);
            }
          }
        };
        let n = 20;
        const r = $('rsd'),
          iv = setInterval(() => {
            if (!r.isConnected) return clearInterval(iv);
            if (--n <= 0) {
              clearInterval(iv);
              r.disabled = false;
              r.firstChild.textContent = 'Send the code again';
            } else r.firstChild.textContent = `Send again in ${n} s`;
          }, 1000);
        r.onclick = () => toast('Sent again. It is still 1234.');
      },
    }),
    setup: (p) => {
      const d = p.d,
        i = p.i,
        B = [
          () =>
            `<h1>What should people call you?</h1><div style="margin-top:22px" id="pv">${face(d.name || 'You', 'l')}</div><label class="f">Full name<input id="i1" autocomplete="name" maxlength="28" value="${esc(d.name)}"></label>`,
          () =>
            `<h1>Birthday and gender</h1><p class="m" style="margin-top:8px">You need to be 18 or older to ride.</p><label class="f">Date of birth<input id="i2" type="date" value="${d.dob || ''}" min="1930-01-01"></label><p class="f" style="margin-bottom:6px">Gender</p>${['Woman', 'Man', 'Other'].map((g) => `<button class="bt s" style="margin-bottom:9px;justify-content:space-between;${d.g === g ? 'background:var(--sun);border-color:var(--blue)' : ''}" data-g="${g}">${g}${d.g === g ? '<span style="width:20px">' + ic('check') + '</span>' : ''}</button>`).join('')}`,
          () =>
            `<h1>Who do we call in an emergency?</h1><p class="m" style="margin-top:8px">They get your live ride if you press SOS.</p><label class="f">Their name<input id="i3" maxlength="28" value="${esc(d.en)}"></label><label class="f">Their mobile number<input id="i4" inputmode="numeric" maxlength="10" value="${esc(d.ep)}"></label>`,
          () =>
            `<h1>Your usual road</h1><p class="m" style="margin-top:8px">We use this to find your Ride Twin every morning.</p>${ab(d.home || 'kphb', d.work || 'hitec', 's')}`,
          () =>
            `${pic('safe', 'sm')}<h1>Prove it's you</h1><p class="m" style="margin-top:8px">One ID is enough to ride. We keep the result, never your ID number.</p>${[
              ['Aadhaar', 'With DigiLocker'],
              ['Driving licence', 'Also lets you offer rides'],
              ['PAN card', 'Name and birthday only'],
            ]
              .map(
                ([a, b]) =>
                  `<button class="it" data-v="${a}"><span class="icb">${ic('shield')}</span><span class="g"><b class="n">${a}</b><small>${b}</small></span>${ic('go')}</button>`,
              )
              .join('')}<p class="nt">Test app. Nothing is uploaded, the check is pretend.</p>`,
        ][i]();
      return {
        back: i
          ? () => {
              p.i--;
              redraw();
            }
          : null,
        html: `<header class="hd"><button class="ib" data-a="back" aria-label="Back">${ic('back')}</button><div style="flex:1;padding-right:20px"><div class="pg">${[0, 1, 2, 3, 4].map((k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div></div><small style="padding-right:10px">${i + 1} of 5</small></header><div class="bd">${B}<p class="er" id="er" role="alert"></p></div><div class="ft">${i < 4 ? '<button class="bt" id="nx">Next</button>' : '<button class="bt s" id="nx">Do this later</button>'}</div>`,
        init(el) {
          OF = null;
          F.s = () => ({
            get a() {
              return d.home || 'kphb';
            },
            set a(v) {
              d.home = v;
            },
            get b() {
              return d.work || 'hitec';
            },
            set b(v) {
              d.work = v;
            },
          });
          const n1 = $('i1');
          if (n1)
            n1.oninput = () => {
              d.name = n1.value.trim();
              $('pv').innerHTML = face(d.name.split(' ')[0] || 'You', 'l');
            };
          el.querySelectorAll('[data-g]').forEach(
            (b) =>
              (b.onclick = () => {
                const q = $('i2');
                if (q) d.dob = q.value;
                d.g = b.dataset.g;
                buzz();
                redraw();
              }),
          );
          const end = (id) => {
            st.u = {
              name: d.name.split(' ')[0],
              full: d.name,
              phone: p.phone,
              dob: d.dob,
              g: d.g,
              en: d.en,
              ep: d.ep,
              home: d.home || 'kphb',
              work: d.work || 'hitec',
              id,
              used: 0,
              plan: null,
              left: 0,
              friends: 0,
              co2: 0,
              km: 0,
              saved: 0,
              rides: 0,
            };
            st.on = true;
            st.q.a = st.u.home;
            st.q.b = st.u.work;
            note('Welcome! Your first 2 connections are free.');
            save();
            root('home');
            toast(`Hi ${st.u.name}, you're in.`, st.u.name);
          };
          el.querySelectorAll('[data-v]').forEach(
            (b) =>
              (b.onclick = () => {
                b.innerHTML = `<span class="icb">${ic('clock')}</span><span class="g"><b class="n">Checking ${b.dataset.v}…</b></span>`;
                el.querySelectorAll('[data-v],#nx').forEach((x) => (x.disabled = true));
                setTimeout(() => end(b.dataset.v), 1500);
              }),
          );
          $('nx').onclick = () => {
            if (i === 0) {
              if ((d.name || '').length < 2) return err('Type your name.');
            }
            if (i === 1) {
              d.dob = $('i2').value;
              const y = d.dob ? (Date.now() - new Date(d.dob)) / 31557600000 : 0;
              if (!d.dob || y > 100 || y < 0) return err('Pick your date of birth.');
              if (y < 18) return err('Sorry, you need to be 18 or older to use GoTogetherRides.');
              if (!d.g) return err('Pick one. It decides who can see women only rides.');
            }
            if (i === 2) {
              d.en = $('i3').value.trim();
              d.ep = $('i4').value.replace(/\D/g, '');
              if (d.en.length < 2) return err('Type their name.');
              if (!/^[6-9]\d{9}$/.test(d.ep)) return err('Type their 10 digit number.');
              if (d.ep === p.phone) return err('Use someone else, not your own number.');
            }
            if (i === 4) return end(null);
            p.i++;
            redraw();
            const c = el.querySelector('.bd');
            c &&
              an(c, [
                { transform: 'translateX(60px)', opacity: 0 },
                { transform: 'none', opacity: 1 },
              ]);
          };
        },
      };
    },
    home: () => {
      const q = st.q,
        h = new Date().getHours(),
        r = L.route(q.a, q.b),
        T = st.cur;
      return {
        mp: 1,
        tab: 1,
        map: { a: q.a, b: q.b },
        html: `<header class="hd" style="padding-inline:16px"><div class="fl hi">${face(st.u ? st.u.name : 'Guest')}<div><small>Good ${h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'}</small><h3>${esc(st.u ? st.u.name : 'Guest')}</h3></div></div><button class="ib fl" data-a="go:notes" aria-label="Notifications">${ic('bell')}${st.notes.length > st.seen ? `<i class="dt" style="font-style:normal">${st.notes.length - st.seen}</i>` : ''}</button><button class="ib sos" data-a="sos">SOS</button></header><div class="sp"></div><div class="pn">${T ? `<button class="it" style="border:0;border-radius:16px;background:var(--sun);padding:10px 12px;margin-bottom:12px" data-a="trip">${face(T.w)}<span class="g"><b class="n">${esc(TX(T))}</b><span style="font-size:14px">${nm(T.a)} to ${nm(T.b)}, ${L.clock(T.t)}</span></span>${ic('go')}</button>` : ''}${seg(['Daily commute', 'Planned ride'], q.mode, 'mode')}${ab(q.a, q.b)}${q.mode ? `<button class="tw" style="margin:0 0 12px;width:100%;padding:0" data-a="date"><span class="dbox"><small>Date</small><b>${dl(q.date)}</b></span></button>` : days(q.days, 'qd')}<div class="tw"><button data-a="time:t"><small>Going</small><b>${L.clock(q.t)}</b></button>${q.mode ? '' : `<button data-a="time:back"><small>Coming back</small><b>${L.clock(q.back)}</b></button>`}</div><button class="bt" data-a="find">Find my Ride Twin</button><p class="m" style="text-align:center;margin-top:10px">${r.km.toFixed(1)} km. Alone ${rs(r.km * 9)}, shared from ${rs((r.km * 9) / 4)}.</p></div>`,
      };
    },
    place: (p) => ({
      html:
        hd(p.k === 'a' ? 'Pickup' : 'Drop') +
        `<div style="padding:0 20px 8px"><label class="f" style="margin:0"><input id="sq" placeholder="Search Hyderabad" aria-label="Search places" autocomplete="off"></label></div><div class="bd" id="pl"></div>`,
      init() {
        const o = F[p.f](),
          u = st.u,
          ls = () => {
            const v = $('sq').value.trim().toLowerCase(),
              L1 = L.P.filter((x) => x.name.toLowerCase().includes(v) || (x.id === 'kphb' && 'kphb jntu'.includes(v)));
            $('pl').innerHTML =
              (v
                ? ''
                : it(
                    'gps',
                    `<span class="icb" style="color:var(--blue)">${ic('gps')}</span>`,
                    'Use my location',
                    'Finds the nearest area',
                  ) +
                  (u
                    ? it('pick:' + u.home, `<span class="icb">${ic('home')}</span>`, 'Home', nm(u.home)) +
                      it('pick:' + u.work, `<span class="icb">${ic('flag')}</span>`, 'Work', nm(u.work))
                    : '')) +
              L1.map((x) => it('pick:' + x.id, `<span class="icb">${ic('pin')}</span>`, x.name, 'Hyderabad', ' ')).join(
                '',
              ) +
              (L1.length
                ? ''
                : empty('map', "We're not there yet", 'Try a bigger area nearby, like Kukatpally or Uppal.'));
          };
        ls();
        $('sq').oninput = ls;
        PK = (id) => {
          const z = p.k === 'a' ? 'b' : 'a';
          if (o[z] === id) o[z] = o[p.k];
          o[p.k] = id;
          save();
          back();
        };
      },
    }),
    results: (p) => {
      const q = st.q,
        R = find(),
        fs = ['All', 'Car', 'Bike', 'Women only'],
        ok = st.u && st.u.g === 'Woman',
        l = R.filter(
          (d) => (ok || !d.wo) && (!p.f || (p.f === 1 && !d.bike) || (p.f === 2 && d.bike) || (p.f === 3 && d.wo)),
        );
      return {
        mp: 1,
        map: {
          a: q.a,
          b: q.b,
          k: 'res' + p.f + p.ok,
          faces: p.ok ? l.slice(0, 4).map((d, i) => ({ el: fc(d.name), at: 0.3 + i * 0.17 })) : [],
        },
        html: `<header class="hd" style="padding-inline:16px"><button class="ib fl" data-a="back" aria-label="Back">${ic('back')}</button></header><div class="sp"></div><div class="pn" style="height:64%;padding-top:16px"><h2>${p.ok ? `${l.length} Ride ${l.length === 1 ? 'Twin' : 'Twins'}` : 'Looking on your road'}</h2><p class="m" style="margin:4px 0 12px">${nm(q.a)} to ${nm(q.b)}, around ${L.clock(q.t)}</p><div class="ch">${fs.map((f, i) => `<button data-a="flt:${i}" aria-pressed="${p.f === i}">${f}</button>`).join('')}</div>${p.ok ? l.map((d, i) => `<button class="it" data-a="ride:${d.name}" style="${calm ? '' : `animation:pop .34s ${i * 0.05}s var(--ease) both`}">${face(d.name)}<span class="g"><b class="n">${d.name}, ${L.clock(d.t)}</b><small>${d.car}, ${d.walk} m walk${d.wo ? '. <span class="tag">Women only</span>' : ''}</small><small style="display:block;color:var(--ok);font-weight:600">${d.match}% match</small></span><span class="p">${rs(d.fair)}</span></button>`).join('') + (l.length ? '' : empty('wait', p.f === 3 && st.u && st.u.g !== 'Woman' ? 'Only for women' : 'Nobody yet', 'Change the time or show all rides.', '<button class="bt s" data-a="flt:0">Show all</button>')) : '<div class="sk"></div><div class="sk"></div><div class="sk"></div>'}</div>`,
        init() {
          if (!p.ok && !p.w) {
            p.w = 1;
            setTimeout(() => {
              p.ok = 1;
              if (top && top.p === p) redraw();
            }, 900);
          }
        },
      };
    },
    ride: (p) => {
      const d = p.d,
        r = L.route(d.a, d.b),
        pay = (d.fair * p.c) / 100;
      return {
        mp: 1,
        map: { a: d.a, b: d.b, k: 'ride' + d.name, faces: [{ el: fc(d.name), at: 0.3 }] },
        html: `<header class="hd" style="padding-inline:16px"><button class="ib fl" data-a="back" aria-label="Back">${ic('back')}</button></header><div class="sp"></div><div class="pn" style="height:70%;padding-bottom:0"><button class="it" style="padding-top:0" data-a="person">${face(d.name)}<span class="g"><b class="n">${d.name}, ${L.clock(d.t)}</b><small>${d.car}, ${d.seats} ${d.seats > 1 ? 'seats' : 'seat'} free</small></span><span class="p">${d.trust}<small style="display:block;font:500 12px IT">trust</small></span></button><h3 style="margin:18px 0 10px">${d.match} out of 100 match</h3>${Object.entries(
          d.parts,
        )
          .slice(0, 5)
          .map(([k, v], i) => {
            const m = [30, 15, 15, 15, 10][i];
            return `<div style="margin-bottom:9px"><div style="display:flex;justify-content:space-between;font-size:14px"><span>${k}</span><b>${v}/${m}</b></div><div class="bar"><i style="width:${Math.min(100, (v / m) * 100)}%"></i></div></div>`;
          })
          .join(
            '',
          )}<div class="hr"></div><h3>Your share</h3><p class="m" style="margin-top:4px">${r.km.toFixed(1)} km at ₹${(d.bike ? 3.08 : 9).toFixed(2)} a km, split ${d.people} ways. You can never pay more than this.</p><input type="range" id="cs" min="0" max="100" step="5" value="${p.c}" style="--v:${p.c}%" aria-label="How much of your share you pay"><div class="hr" style="margin:8px 0 14px"></div><dl class="kv"><dt>Meet at</dt><dd>${d.walk} m from you</dd><dt>Reach by</dt><dd>${L.clock(d.t + r.min)}</dd><dt>Number plate</dt><dd>After they say yes</dd></dl><div class="it" style="border:0;padding-bottom:0"><div><b class="n">Ride is for someone else</b><small>They get the code and your plan is used</small></div><button class="tg" role="switch" aria-checked="${p.o != null}" data-a="other" aria-label="Ride is for someone else"></button></div>${p.o != null ? `<label class="f" style="margin-top:6px">Their name<input id="on" maxlength="28" value="${esc(p.o)}"></label><p class="er" id="er" role="alert"></p>` : ''}${d.wo ? '<p class="nt">Women only ride. It stays that way after booking.</p>' : ''}<div class="ft" style="position:sticky;bottom:0;margin:16px -20px 0;border-top:1px solid var(--line)"><button class="bt" data-a="ask">Ask for a seat, <span id="py">${rs(pay)}</span></button></div></div>`,
        init() {
          const on = $('on');
          if (on) on.oninput = () => (p.o = on.value);
          const c = $('cs');
          c.oninput = () => {
            p.c = +c.value;
            c.style.setProperty('--v', p.c + '%');
            $('py').textContent = rs((d.fair * p.c) / 100);
            buzz(3);
          };
        },
      };
    },
    person: (d) => ({
      html:
        hd('') +
        `<div class="bd"><div style="display:flex;gap:18px;align-items:center">${face(d.name, 'l')}<div><h1>${d.name}</h1><small>Works at ${d.work}</small></div></div><div class="nt"><b>ID checked.</b> ${d.bike ? 'Helmet for you included.' : 'Licence and vehicle papers checked.'}</div><h2 style="margin-top:22px">Trust ${d.trust}</h2>${[
          ['ID and licence', 40, 40],
          ['Rides finished', Math.min(25, Math.round(d.trips / 6)), 25],
          ['Codes confirmed', 14, 15],
          ['Ratings', Math.min(20, d.trust - 54 - Math.min(25, Math.round(d.trips / 6)) + 12), 20],
        ]
          .map(
            ([a, b, c]) =>
              `<div style="margin-top:12px"><div style="display:flex;justify-content:space-between"><span>${a}</span><b>${Math.max(6, b)}/${c}</b></div><div class="bar"><i style="width:${(Math.max(6, b) / c) * 100}%"></i></div></div>`,
          )
          .join('')}<h2 style="margin:28px 0 4px">${d.trips} shared rides</h2>${[
          ['Sneha', 'On time, calm driver.'],
          ['Joel', 'Nice talk about cricket. Clean car.'],
        ]
          .map(([a, b]) => `<div class="it">${face(a)}<div><b class="n">${a}</b><small>${b}</small></div></div>`)
          .join(
            '',
          )}<button class="it" data-a="report:${d.name}" style="color:var(--red)"><span class="g"><b class="n">Report or block</b></span></button></div>`,
    }),
    trip: () => {
      const T = st.cur;
      if (!T)
        return {
          html:
            hd('Ride') +
            `<div class="bd">${empty('wait', 'No ride right now', 'Find a Ride Twin first.', '<button class="bt" data-a="tab:home">Go home</button>')}</div>`,
        };
      const R = T.role === 'r',
        r = L.route(T.a, T.b),
        code = (c) =>
          `<div class="cd">${c
            .split('')
            .map((x) => `<span>${x}</span>`)
            .join('')}</div>`,
        hdg = (a, b) =>
          `<div class="it" style="padding-top:0">${face(T.w)}<div><h2>${a}</h2><small>${b}</small></div></div>`,
        talk = `<div class="row" style="margin-top:12px"><button class="bt s" data-a="chat:${T.w}">Chat</button><button class="bt s" data-a="call:${T.w}">Call</button></div>`,
        cx =
          '<button class="it" style="border:0;justify-content:center;color:var(--red);font-weight:600;padding-bottom:0" data-a="cancel">Cancel this ride</button>',
        ent = (t, a) =>
          `<label class="f">${t}<input id="cc" inputmode="numeric" maxlength="4" style="font-size:34px;letter-spacing:.3em;text-align:center"></label><p class="er" id="er" role="alert"></p><button class="bt" data-a="${a}">Confirm</button><p class="m" style="margin-top:10px">Test: ${T.w} says "${T.s === 'go' || T.s === 'pick' ? T.c1 : T.c2}".</p>`;
      let h = '',
        pr = null;
      if (T.s === 'asked')
        h =
          hdg(`Asking ${T.w}`, 'Most people answer in two minutes') +
          '<div class="bar" style="margin:18px 0"><i style="width:100%;animation:gr 4s linear both"></i></div>' +
          cx;
      if (T.s === 'posted')
        h =
          hdg('Your ride is up', `${nm(T.a)} to ${nm(T.b)}, ${L.clock(T.t)}`) +
          `<p style="margin:14px 0">Looking for people on your road. We'll tell you the moment someone asks.</p><div class="bar"><i style="width:100%;animation:gr 4s linear both"></i></div>` +
          cx;
      if (T.s === 'req')
        h =
          hdg(`${T.w} wants a seat`, `ID checked, trust ${T.trust}`) +
          `<dl class="kv" style="margin:14px 0"><dt>Waiting</dt><dd>${T.walk} m off your road</dd><dt>Pays you</dt><dd class="t">${rs(T.pay)}</dd></dl><div class="row"><button class="bt s" data-a="no">No</button><button class="bt" data-a="yes">Say yes</button></div>`;
      if (T.s === 'yes')
        h =
          hdg(`${T.w} said yes!`, `${T.car}, ${T.plate}`) +
          `<p style="margin:12px 0">Agree on the exact spot in chat, then lock it in.</p>${talk}<button class="bt" style="margin-top:12px" data-a="lock">Confirm pickup</button>` +
          cx;
      if (T.s === 'go')
        h = R
          ? hdg(`Meet ${T.w} at ${L.clock(T.t)}`, `${T.car}, ${T.plate}`) +
            `<p style="margin-top:10px">${T.fo ? `This ride is for ${esc(T.fo)}. Send them this code to read out:` : `Walk ${T.walk} m. Check the plate, then read this out:`}</p>${code(T.c1)}<button class="bt" data-a="typed">${T.w} typed it</button>${talk}` +
            cx
          : hdg(`Pick up ${T.w}`, `${T.walk} m off your road`) + ent(`Code ${T.w} reads out`, 'code1') + talk + cx;
      if (T.s === 'ok1')
        h =
          hdg('Is this the right vehicle?', `${T.car}, ${T.plate}`) +
          `<p style="margin:12px 0 16px">${T.w} entered your code. The ride starts only if you say yes too.</p><div class="row"><button class="bt s" data-a="wrong">No</button><button class="bt o" data-a="start">Yes, start</button></div>`;
      if (T.s === 'live') {
        pr = Math.min(1, (Date.now() - T.at) / T.len);
        h = `<div style="display:flex;justify-content:space-between;align-items:end"><h1 id="lv">${Math.max(1, Math.ceil(r.min * (1 - pr)))} min</h1><button class="bt" style="width:112px" data-a="sos">SOS</button></div><p class="m" style="margin:6px 0 12px">to ${nm(T.b)} with ${T.w}</p><div class="bar" style="height:14px"><i id="lb" style="width:100%;transform:scaleX(${pr});animation:none"></i></div><div class="row" style="margin-top:14px"><button class="bt s" data-a="share">Share trip</button><button class="bt s" data-a="chat:${T.w}">Chat</button></div>`;
      }
      if (T.s === 'drop') {
        pr = 1;
        h =
          pic('done', 'sm') +
          hdg("You're here!", nm(T.b)) +
          (R
            ? `<p style="margin-top:10px">Read the drop code to close the ride:</p>${code(T.c2)}<button class="bt" data-a="closed">${T.w} typed it</button>`
            : ent(`Drop code from ${T.w}`, 'code2'));
      }
      if (T.s === 'pay') {
        pr = 1;
        h = `<h2>${R ? 'Your share' : T.w + ' pays you'}</h2><div class="big" style="margin:14px 0 18px">${rs(T.pay)}</div><dl class="kv"><dt>Petrol for ${r.km.toFixed(1)} km</dt><dd>${rs(T.total)}</dd><dt>People sharing</dt><dd>${T.people}</dd><dt>Our cut</dt><dd>₹0</dd><dt>CO₂ saved, estimate</dt><dd>${(r.km * 0.12).toFixed(1)} kg</dd></dl><button class="bt" style="margin-top:18px" data-a="paid">${R ? `Pay ${rs(T.pay)} by UPI` : 'Got it'}</button><button class="it" style="border:0;justify-content:center;color:var(--mut);padding-bottom:0" data-a="go:help">Something is wrong</button>`;
      }
      if (T.s === 'rate') {
        pr = 1;
        h = `<div style="text-align:center"><div style="display:grid;place-items:center;margin-bottom:12px">${face(T.w, 'l')}</div><h2>How was ${T.w}?</h2></div><div class="st" style="margin:16px 0">${[1, 2, 3, 4, 5].map((i) => `<button data-a="star:${i}" class="${T.star >= i ? 'on' : ''}" aria-label="${i} of 5">${ic('star')}</button>`).join('')}</div><div class="ch" style="margin-bottom:16px">${['On time', 'Good talk', 'Clean vehicle', 'Safe driving'].map((x, i) => `<button data-a="tagg:${i}" aria-pressed="${!!(T.tags || [])[i]}">${x}</button>`).join('')}</div><button class="bt" data-a="done">Done</button>`;
      }
      return {
        mp: 1,
        map: {
          a: T.a,
          b: T.b,
          k: 't' + (pr === null ? '' : 'L') + (T.s === 'req' ? T.w : ''),
          prog: pr,
          bike: T.bike,
          faces: pr === null && T.s !== 'posted' ? [{ el: fc(T.w), at: 0.3 }] : [],
        },
        html: `<header class="hd" style="padding-inline:16px"><button class="ib fl" data-a="back" aria-label="Back">${ic('back')}</button></header><div class="sp"></div><div class="pn" style="padding-top:20px">${h}</div>`,
      };
    },
    offer: () => {
      const o = OF,
        u = st.u,
        v = u.veh,
        r = L.route(o.a, o.b),
        all = r.km * RATE[v.fuel],
        each = all / (o.n + 1);
      return {
        html:
          hd('Offer a ride') +
          `<div class="bd"><button class="it" style="padding-top:0" data-a="go:vehicle"><span class="icb">${ic('car')}</span><span class="g"><b class="n">${esc(v.name)}</b><small>${esc(v.plate)}, checked</small></span>${ic('go')}</button>${ab(o.a, o.b, 'o')}<div class="tw"><button data-a="otime"><small>Leaving</small><b>${L.clock(o.t)}</b></button></div><p class="f" style="margin:4px 0 7px">Repeat on</p>${days(o.days, 'od')}${v.two ? '' : `<p class="f" style="margin-bottom:7px">Free seats</p>${seg(['1', '2', '3'], o.n - 1, 'seat')}`}<p class="f">I can go this far off my road: <span id="fx" style="color:var(--ink)">${o.flex ? o.flex + ' m' : 'not at all'}</span></p><input type="range" id="fr" min="0" max="2000" step="100" value="${o.flex}" style="--v:${o.flex / 20}%" aria-label="How far off your road">${tog('wo', 'Women only', 'Only verified women see it', o.wo)}<label class="f">Note for riders<input id="nt" maxlength="60" value="${esc(o.note)}" placeholder="AC car, no smoking"></label></div><div class="ft" style="border-top:1px solid var(--line)"><div style="display:flex;align-items:end;gap:16px;margin-bottom:12px"><div class="big" style="font-size:52px">${rs(each)}</div><p class="m" style="flex:1">is all you pay when ${o.n > 1 ? o.n + ' seats fill' : 'the seat fills'}. Alone it is ${rs(all)}.</p></div><button class="bt" data-a="post">Post my ride</button></div>`,
        init() {
          $('fr').oninput = (e) => {
            o.flex = +e.target.value;
            e.target.style.setProperty('--v', o.flex / 20 + '%');
            $('fx').textContent = o.flex ? o.flex + ' m' : 'not at all';
          };
          $('nt').oninput = (e) => (o.note = e.target.value);
        },
      };
    },
    vehicle: (p) => {
      const v = p || (p = {}),
        c = st.u.veh || {};
      if (top) top.p = v;
      v.type = v.type ?? (c.type || 'Car');
      v.fuel = v.fuel || c.fuel || 'petrol';
      const two = v.type !== 'Car';
      return {
        html:
          hd('Your vehicle') +
          `<div class="bd">${pic('seats', 'sm')}<h1>What do you drive?</h1><div style="margin:20px 0">${seg(['Car', 'Bike', 'Scooter'], ['Car', 'Bike', 'Scooter'].indexOf(v.type), 'vt')}</div>${two ? '' : `<p class="f" style="margin-bottom:7px">Runs on</p>${seg(['Petrol', 'Diesel', 'Electric'], ['petrol', 'diesel', 'ev'].indexOf(v.fuel), 'vf')}`}<label class="f">Model<input id="v1" maxlength="20" placeholder="${two ? 'Activa' : 'Swift'}" value="${esc(v.name ?? c.name ?? '')}"></label><label class="f">Number plate<input id="v2" maxlength="13" autocapitalize="characters" placeholder="TS 09 AB 1234" value="${esc(v.plate ?? c.plate ?? '')}"></label><p class="er" id="er" role="alert"></p><p class="nt">We check your licence and RC. In this test app the check is pretend.</p></div><div class="ft"><button class="bt" id="vs">Check and save</button></div>`,
        init(el) {
          $('v1').oninput = (e) => (v.name = e.target.value);
          $('v2').oninput = (e) => {
            e.target.value = e.target.value.toUpperCase();
            v.plate = e.target.value;
          };
          $('vs').onclick = () => {
            const n = $('v1').value.trim(),
              pl = $('v2').value.replace(/[\s-]/g, '').toUpperCase();
            if (n.length < 2) return err('Type the model.');
            if (!/^[A-Z]{2}\d{1,2}[A-Z]{1,3}\d{4}$/.test(pl))
              return err('That plate does not look right. Try TS 09 AB 1234.');
            const b = $('vs');
            b.disabled = true;
            b.textContent = 'Checking papers…';
            setTimeout(() => {
              st.u.veh = {
                type: v.type,
                two,
                fuel: two ? (v.type === 'Bike' ? 'bike' : 'scooter') : v.fuel,
                name: n,
                plate: pl.replace(/^(..)(\d+)([A-Z]+)(\d+)$/, '$1 $2 $3 $4'),
              };
              save();
              toast('Vehicle checked. You can offer rides.');
              stack.length > 1 && stack[stack.length - 2].n === 'offer' ? back() : (newOffer(), swap('offer'));
            }, 1300);
          };
        },
      };
    },
    rides: (p) => {
      p = p || (top ? (top.p = top.p || { i: 0 }) : { i: 0 });
      const T = st.cur,
        dn = st.hist;
      return {
        tab: 1,
        html: `<div class="bd" style="padding-top:calc(var(--st) + 24px)"><h1 style="margin-bottom:18px">My rides</h1>${seg(['Next', 'Past', 'Repeating'], p.i, 'rt')}<div style="height:8px"></div>${p.i === 0 ? (T ? it('trip', face(T.w), esc(TX(T)), `${nm(T.a)} to ${nm(T.b)}, ${L.clock(T.t)}`) : empty('wait', 'Nothing planned', 'Tomorrow morning is free.', '<button class="bt" data-a="tab:home">Find my Ride Twin</button>')) : p.i === 1 ? (dn.length ? dn.map((h, i) => it('rec:' + i, face(h.w), `${nm(h.a)} to ${nm(h.b)}`, h.s === 'gone' ? 'Cancelled: ' + esc(h.why) : `With ${h.w}, ${new Date(h.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`, h.s === 'gone' ? ' ' : `<span class="p">${rs(h.pay)}</span>`)).join('') : empty('seats', 'No rides yet', 'Finished rides and receipts will live here.')) : st.rep.length ? st.rep.map((x, i) => `<div class="it"><div><b class="n">${nm(x.a)} to ${nm(x.b)}</b><small>${DN.filter((_, k) => x.days[k]).join(', ')} at ${L.clock(x.t)}${x.off ? '. Paused' : ''}</small></div><button class="tg" role="switch" aria-checked="${!x.off}" data-a="pause:${i}" aria-label="On or off"></button><button class="ib" data-a="unrep:${i}" aria-label="Delete">${ic('x')}</button></div>`).join('') : empty('pool', 'No repeating rides', 'Offer a ride and pick the days. It repeats by itself.', '<button class="bt" data-a="offer">Offer a ride</button>')}</div>`,
      };
    },
    rec: (i) => {
      const h = st.hist[i],
        r = L.route(h.a, h.b);
      return {
        html:
          hd('Receipt') +
          `<div class="bd"><div class="it" style="padding-top:0">${face(h.w)}<div><h2>${h.w}</h2><small>${esc(h.car)}</small></div></div>${h.s === 'gone' ? `<p class="nt">Cancelled. ${esc(h.why)}. Nothing was charged.</p>` : `<div class="big" style="margin:22px 0">${rs(h.pay)}</div>`}<dl class="kv"><dt>From</dt><dd>${nm(h.a)}</dd><dt>To</dt><dd>${nm(h.b)}</dd><dt>Time</dt><dd>${L.clock(h.t)}</dd><dt>Distance</dt><dd>${r.km.toFixed(1)} km</dd>${h.s === 'gone' ? '' : `<dt>Petrol total</dt><dd>${rs(h.total)}</dd><dt>People</dt><dd>${h.people}</dd><dt>CO₂ saved, estimate</dt><dd>${(r.km * 0.12).toFixed(1)} kg</dd><dt>Your rating</dt><dd>${h.star ? h.star + ' of 5' : 'None'}</dd>`}</dl></div><div class="ft"><button class="bt" data-a="again:${i}">Ride this road again</button></div>`,
      };
    },
    msgs: () => {
      const l = Object.entries(st.chats).sort((a, b) => b[1].at - a[1].at);
      return {
        tab: 1,
        html: `<div class="bd" style="padding-top:calc(var(--st) + 24px)"><h1 style="margin-bottom:10px">Messages</h1>${
          l.length
            ? l
                .map(([n, c]) => {
                  const m = c.m[c.m.length - 1];
                  return it(
                    'chat:' + n,
                    face(n),
                    n,
                    esc(m ? (m.me ? 'You: ' : '') + m.t : '').slice(0, 42),
                    c.un ? `<span class="tag">${c.un}</span>` : ' ',
                  );
                })
                .join('')
            : empty('talk', 'No chats yet', 'Chat opens when someone says yes to a ride.')
        }</div>`,
      };
    },
    chat: (n) => {
      const c = st.chats[n] || (st.chats[n] = { m: [], un: 0, at: Date.now() });
      c.un = 0;
      const open = live() && st.cur.w === n && !c.bl;
      return {
        html:
          hd(
            n,
            `<button class="ib" data-a="call:${n}" aria-label="Call">${ic('phone')}</button><button class="ib" data-a="report:${n}" aria-label="Report or block">${ic('warn')}</button>`,
          ) +
          `<div class="bd" id="mb" style="border-top:1px solid var(--line)"><div class="ms"><p class="sy">Phone numbers stay hidden for both of you.</p>${c.m.map((m) => `<p class="${m.me ? 'me' : ''}">${esc(m.t)}<small>${new Date(m.at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}${m.me ? ', ' + (m.rd ? 'read' : 'sent') : ''}</small></p>`).join('')}${c.ty ? '<p class="ty"><i></i><i></i><i></i></p>' : ''}</div></div><div class="ft">${open ? `<div class="ch" style="margin-bottom:12px">${["I'm at the pickup", '5 minutes late', 'Where are you?'].map((q) => `<button data-a="qk:${q}">${q}</button>`).join('')}</div><form class="ci" id="cf"><input id="ci" placeholder="Message" aria-label="Message" autocomplete="off" maxlength="300"><button aria-label="Send">${ic('send')}</button></form>` : `<p class="m" style="text-align:center">${c.bl ? 'You blocked this person.' : 'This chat closed when the ride ended.'}</p>`}</div>`,
        init() {
          const b = $('mb');
          b.scrollTop = 1e6;
          const f = $('cf');
          if (f)
            f.onsubmit = (e) => {
              e.preventDefault();
              const v = $('ci').value.trim();
              if (v) {
                $('ci').value = '';
                send(n, v);
                $('ci').focus();
              }
            };
        },
      };
    },
    me: () => {
      const u = st.u;
      return {
        tab: 1,
        html: `<div class="bd" style="padding-top:calc(var(--st) + 24px)">${
          u
            ? `<div style="display:flex;gap:16px;align-items:center;margin-bottom:10px">${face(u.name, 'l')}<div><h1>${esc(u.name)}</h1><small>${u.id ? 'ID checked with ' + u.id : 'ID not checked yet'}</small></div></div><div class="row" style="margin:14px 0 6px;text-align:center">${[
                [u.rides, 'rides'],
                [rs(u.saved), 'saved'],
                [u.co2.toFixed(1) + ' kg', 'CO₂ less'],
              ]
                .map(
                  ([a, b]) =>
                    `<div style="background:var(--soft);border-radius:16px;padding:12px 4px"><b class="j stat" style="font-size:20px">${a}</b><small style="display:block">${b}</small></div>`,
                )
                .join(
                  '',
                )}</div>${u.id ? '' : it('verify', `<span class="icb" style="color:var(--red)">${ic('shield')}</span>`, 'Finish your ID check', 'You need it to ride')}`
            : `${pic('scoot', 'sm')}<h1>Guest</h1><p class="m" style="margin:10px 0 18px">Sign in to ask for seats, offer rides and chat.</p><button class="bt" data-a="toLogin">Sign in</button><div style="height:14px"></div>`
        }${
          u
            ? [
                ['go:trust', 'star', 'Trust score', trust().s + ' out of 100'],
                [
                  'go:vehicle',
                  'car',
                  'My vehicle',
                  u.veh ? esc(u.veh.name + ', ' + u.veh.plate) : 'Add one to offer rides',
                ],
                [
                  'go:plans',
                  'card',
                  'My plan',
                  u.plan ? `${u.plan}, ${u.left} requests left` : `Free, ${freeLeft()} of 2 connections left`,
                ],
                ['go:refer', 'gift', 'Invite friends', `${u.friends} joined`],
                ['go:road', 'road', 'Home and work', `${nm(u.home)} to ${nm(u.work)}`],
                ['go:ec', 'phone', 'Emergency contact', esc(u.en || 'Add one')],
              ]
                .map(([a, i, t, s]) => it(a, `<span class="icb">${ic(i)}</span>`, t, s))
                .join('')
            : ''
        }${[
          ['go:settings', 'gear', 'Settings', 'Notifications, dark mode, account'],
          ['go:help', 'help', 'Help and complaints', 'A person reads every one'],
        ]
          .map(([a, i, t, s]) => it(a, `<span class="icb">${ic(i)}</span>`, t, s))
          .join(
            '',
          )}<p class="m" style="margin-top:20px">Test app 2.1. Rides, people and payments are invented. Roads © OpenStreetMap contributors.</p></div>`,
      };
    },
    trust: () => {
      const t = trust();
      return {
        html:
          hd('Trust score') +
          `<div class="bd"><div class="big">${t.s}</div><p class="m" style="margin:16px 0 6px">People see this before they say yes.</p>${t.p.map(([a, b, c, h]) => `<div style="margin-top:16px"><div style="display:flex;justify-content:space-between"><b>${a}</b><b>${b}/${c}</b></div><div class="bar"><i style="width:${(b / c) * 100}%"></i></div><small>${h}</small></div>`).join('')}<p class="nt">A fair cancel, a weak signal or a real SOS never lowers your score. You can appeal any change in Help.</p></div>`,
      };
    },
    plans: () => {
      const u = st.u;
      return {
        html:
          hd('Plans') +
          `<div class="bd"><h1>We take 0% of your rides</h1><p class="m" style="margin:10px 0 18px;font-size:17px">${u.plan ? `You are on ${u.plan}. ${u.left} requests left.` : `${freeLeft()} of 2 free connections left. After that, pick a plan.`}</p>${[
            ['6 months', 199],
            ['1 year', 249],
          ]
            .map(
              ([a, b]) =>
                `<div class="fl" style="padding:18px;margin-bottom:14px"><div style="display:flex;justify-content:space-between;align-items:end"><h2>${a}</h2><div class="big" style="font-size:44px">₹${b}</div></div><p class="m" style="margin:8px 0 14px">10 ride requests${b === 249 ? '. Twice the time for ₹50 more' : ''}</p><button class="bt ${b === 249 ? '' : 's'}" data-a="buy:${a},${b}" ${u.plan === a ? 'disabled' : ''}>${u.plan === a ? 'Your plan' : 'Choose'}</button></div>`,
            )
            .join('')}</div>`,
      };
    },
    refer: () => {
      const n = st.u.friends,
        cd = 'GO' + st.u.name.slice(0, 4).toUpperCase() + (st.u.phone || '2026').slice(-2);
      return {
        html:
          hd('Invite friends') +
          `<div class="bd">${pic('pool', 'sm')}<h1>Bring your road along</h1><div class="fl" style="padding:14px;margin:18px 0;text-align:center"><small>Your code</small><div class="j" style="font-size:34px;user-select:text;-webkit-user-select:text">${esc(cd)}</div></div><button class="bt" data-a="invite:${esc(cd)}">Share my code</button><div style="margin-top:26px"><div style="display:flex;justify-content:space-between"><b>${n} joined</b><b>19</b></div><div class="bar" style="height:16px;position:relative"><i style="width:${(n / 19) * 100}%"></i></div></div>${[
            [10, '6 months for ₹99'],
            [19, '6 months free'],
          ]
            .map(
              ([k, t]) =>
                `<div class="it"><span style="width:24px;color:${n >= k ? 'var(--ok)' : 'var(--mut)'}">${ic(n >= k ? 'check' : 'lock')}</span><div><b class="n">${t}</b><small>${k} friends</small></div></div>`,
            )
            .join(
              '',
            )}<p class="m" style="margin-top:14px">A friend counts after their ID check and first finished ride.</p></div>`,
      };
    },
    notes: () => {
      st.seen = st.notes.length;
      save();
      return {
        html:
          hd('Notifications') +
          `<div class="bd">${st.notes.length ? st.notes.map((n) => it('open:' + n.k, `<span class="icb">${ic('bell')}</span>`, esc(n.t), ago(n.at), ' ')).join('') : empty('talk', 'All quiet', 'Ride updates show up here.')}</div>`,
      };
    },
    road: () => {
      const u = st.u;
      F.r = () => ({
        get a() {
          return u.home;
        },
        set a(v) {
          u.home = v;
        },
        get b() {
          return u.work;
        },
        set b(v) {
          u.work = v;
        },
      });
      return {
        html:
          hd('Home and work') +
          `<div class="bd"><h1>Your usual road</h1>${ab(u.home, u.work, 'r')}<p class="m">Riders only ever see the area, never your address.</p></div><div class="ft"><button class="bt" data-a="useroad">Use this road now</button></div>`,
      };
    },
    ec: () => {
      const u = st.u;
      return {
        html:
          hd('Emergency contact') +
          `<div class="bd"><h1>Who should know?</h1><label class="f">Name<input id="e1" maxlength="28" value="${esc(u.en)}"></label><label class="f">Mobile number<input id="e2" inputmode="numeric" maxlength="10" value="${esc(u.ep)}"></label><p class="er" id="er" role="alert"></p></div><div class="ft"><button class="bt" id="es">Save</button></div>`,
        init() {
          $('es').onclick = () => {
            const a = $('e1').value.trim(),
              b = $('e2').value.replace(/\D/g, '');
            if (a.length < 2) return err('Type their name.');
            if (!/^[6-9]\d{9}$/.test(b)) return err('Type their 10 digit number.');
            u.en = a;
            u.ep = b;
            save();
            toast('Saved.');
            back();
          };
        },
      };
    },
    settings: () => ({
      html:
        hd('Settings') +
        `<div class="bd">${tog('rides', 'Ride updates', 'Requests, yes and no, changes', st.pr.rides)}${tog('chat', 'Messages', 'When someone writes to you', st.pr.chat)}${tog('remind', 'Morning reminder', '30 minutes before you leave', st.pr.remind)}${tog('dark', 'Dark mode', 'Easier at night', st.dark)}<div style="height:26px"></div>${st.u ? '<button class="bt s" data-a="out">Sign out</button><button class="it" style="border:0;justify-content:center;color:var(--red);font-weight:600" data-a="wipe">Delete my account</button>' : ''}</div>`,
    }),
    help: () => ({
      html:
        hd('Help') +
        `<div class="bd"><h1>What happened?</h1><div class="ch" style="margin:18px -20px 0" id="hc">${['A ride', 'A payment', 'A person', 'The app'].map((t, i) => `<button data-h="${i}" aria-pressed="${i === 0}">${t}</button>`).join('')}</div><label class="f">Tell us<textarea id="ht" maxlength="600" placeholder="What went wrong, and when?"></textarea></label><p class="er" id="er" role="alert"></p><button class="bt" id="hs">Send</button><div class="hr"></div><h2>Quick answers</h2>${[
          [
            'Is this a taxi?',
            'No. The driver is going there anyway. You share the cost of the road you travel together.',
          ],
          ['Can a driver earn money?', 'No. The cost comes from the distance, and the driver pays a share too.'],
          [
            'What if my driver does not come?',
            'Cancel and choose "They did not come". You pay nothing and your request comes back.',
          ],
        ]
          .map(
            ([a, b]) =>
              `<details style="border-bottom:2px solid var(--line);padding:14px 0"><summary style="font-weight:650;font-size:17px;cursor:pointer">${a}</summary><p style="margin-top:8px">${b}</p></details>`,
          )
          .join(
            '',
          )}<a class="bt s" style="margin-top:20px;text-decoration:none" href="tel:112">Emergency? Call 112</a></div>`,
      init(el) {
        el.querySelectorAll('[data-h]').forEach(
          (b) =>
            (b.onclick = () => {
              el.querySelectorAll('[data-h]').forEach((x) => x.setAttribute('aria-pressed', x === b));
            }),
        );
        $('hs').onclick = () => {
          if ($('ht').value.trim().length < 10) return err('Write a little more so we can help.');
          note('We got your message. Test app, so nobody will reply.', 'help');
          toast('Saved. In the real app a person reads this.');
          back();
        };
      },
    }),
  };
  let PK = () => {};
  const err = (t, e) => {
      const x = $('er');
      if (x) x.textContent = t;
      const b = e || (x && x.parentNode);
      buzz([20, 40, 20]);
      if (b && !calm) {
        b.classList.remove('shk');
        void b.offsetWidth;
        b.classList.add('shk');
      }
    },
    ago = (t) => {
      const m = Math.round((Date.now() - t) / 6e4);
      return m < 1
        ? 'Just now'
        : m < 60
          ? m + ' min ago'
          : m < 1440
            ? Math.round(m / 60) + ' h ago'
            : Math.round(m / 1440) + ' d ago';
    },
    trust = () => {
      const u = st.u,
        p = [
          ['ID check', u.id ? 40 : 0, 40, u.id ? 'Done with ' + u.id : 'Finish it in your profile'],
          ['Rides finished', Math.min(25, u.rides * 5), 25, '5 points a ride at the start'],
          ['Codes confirmed', u.rides ? 15 : 0, 15, 'Both codes, every ride'],
          ['Ratings', u.rides ? 18 : 0, 20, 'What people say after'],
        ];
      return { s: p.reduce((a, b) => a + b[1], 0), p };
    },
    TX = (T) =>
      ({
        asked: 'Waiting for ' + T.w,
        posted: 'Your ride is posted',
        req: T.w + ' wants a seat',
        yes: T.w + ' said yes',
        go: T.role === 'r' ? 'Meet ' + T.w : 'Pick up ' + T.w,
        ok1: 'Check the vehicle',
        live: 'On the road with ' + T.w,
        drop: 'You have arrived',
        pay: 'Settle the petrol',
        rate: 'Rate ' + T.w,
      })[T.s];
  /* ---------- the ride itself ---------- */
  const four = () => String(1000 + Math.floor(Math.random() * 9000)),
    to = (s) => {
      const T = st.cur;
      T.s = s;
      T.at = Date.now();
      save();
      if (top.n === 'trip' || top.n === 'home' || top.n === 'rides') redraw();
      else bar();
      if (top.n === 'trip') buzz([10, 30, 10]);
    },
    newOffer = () => {
      const q = st.q;
      OF = {
        a: q.a,
        b: q.b,
        t: q.t,
        days: [...q.days],
        n: st.u.veh && st.u.veh.two ? 1 : 3,
        flex: 500,
        wo: false,
        note: '',
      };
    };
  const need = () => {
      if (st.u) return true;
      sheet(
        '<h2>Sign in first</h2><p class="m" style="margin:8px 0 18px">It takes a minute, and your first 2 connections are free.</p><button class="bt" data-a="toLogin">Sign in</button>',
      );
      return false;
    },
    idok = () => {
      if (st.u.id) return true;
      sheet(
        '<h2>Finish your ID check</h2><p class="m" style="margin:8px 0 18px">Everyone on the road is checked, so you need it before you ride.</p><button class="bt" data-a="verify">Check my ID</button>',
      );
      return false;
    };
  function send(n, t) {
    const c = st.chats[n];
    say(n, t, 1);
    redraw();
    setTimeout(() => {
      c.m.forEach((m) => (m.rd = 1));
      c.ty = 1;
      top.n === 'chat' && redraw();
    }, 900);
    setTimeout(() => {
      c.ty = 0;
      const l = t.toLowerCase();
      say(
        n,
        /late/.test(l)
          ? 'No problem, I will wait 5 minutes.'
          : /where/.test(l)
            ? 'Just turning in, 2 minutes away.'
            : /pickup|here|reach/.test(l)
              ? 'Great, I can see you. Blue bag?'
              : /hi|hello/.test(l)
                ? 'Hi! See you soon.'
                : 'Okay, sounds good.',
      );
      if (top.n === 'chat') redraw();
      else toast(c.m[c.m.length - 1].t, n);
    }, 2300);
  }
  const ACT = {
    back: () => back(),
    tab: (n) => top.n !== n && root(n),
    go: (n) => {
      if (n !== 'help' && n !== 'settings' && n !== 'notes' && !need()) return;
      push(n);
    },
    trip: () => push('trip'),
    open: (n) => (n === 'trip' && live() ? push('trip') : n === 'plans' ? push('plans') : back()),
    toLogin: () => {
      st.on = true;
      save();
      push('login');
    },
    guest: () => {
      st.on = true;
      save();
      root('home');
    },
    mode: (i) => {
      st.q.mode = +i;
      save();
      redraw();
    },
    flip: (t, b) => {
      const o = F[t]();
      const a = o.a;
      o.a = o.b;
      o.b = a;
      save();
      if (calm) return redraw();
      const w = b.closest('.ab'),
        r = [...w.querySelectorAll('span')];
      b.style.transform = 'rotate(180deg)';
      r[0].animate([{ transform: 'none' }, { transform: 'translateY(100%)', opacity: 0.2 }], 180);
      r[1]
        .animate([{ transform: 'none' }, { transform: 'translateY(-100%)', opacity: 0.2 }], 180)
        .finished.then(() => redraw());
    },
    place: (s) => {
      const [f, k] = s.split(',');
      push('place', { f, k });
    },
    pick: (id) => PK(id),
    gps: (_, b) => {
      const n = b.querySelector('.n'),
        s = b.querySelector('small');
      if (!navigator.geolocation) {
        s.textContent = 'This phone has no location. Pick an area below.';
        return;
      }
      n.textContent = 'Finding you…';
      navigator.geolocation.getCurrentPosition(
        (p) => {
          const c = [p.coords.longitude, p.coords.latitude],
            w = L.P.map((x) => [LinQ.dist(c, [x.lon, x.lat]), x.id]).sort((a, b) => a[0] - b[0])[0];
          if (w[0] > 25000) {
            n.textContent = 'You are outside Hyderabad';
            s.textContent = 'Pick an area below.';
          } else PK(w[1]);
        },
        () => {
          n.textContent = 'Location is off';
          s.textContent = 'Allow it in settings, or pick an area below.';
        },
        { timeout: 9000 },
      );
    },
    qd: (i) => {
      st.q.days[i] ^= 1;
      save();
      redraw();
    },
    od: (i) => {
      OF.days[i] ^= 1;
      redraw();
    },
    time: (k) =>
      wheel(
        st.q[k],
        (v) => {
          st.q[k] = v;
          save();
          redraw();
        },
        k === 't' ? 'Leaving at' : 'Coming back at',
      ),
    otime: () =>
      wheel(OF.t, (v) => {
        OF.t = v;
        redraw();
      }),
    date: () =>
      sheet(
        `<h2>Which day?</h2><div style="margin-top:8px">${Array.from({ length: 14 }, (_, i) => it('setd:' + i, '', dl(i), day(i).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' }), st.q.date === i ? `<span style="width:22px;color:var(--ok)">${ic('check')}</span>` : ' ')).join('')}</div>`,
      ),
    setd: (i) => {
      st.q.date = +i;
      save();
      shut();
      redraw();
    },
    find: () => {
      const q = st.q;
      if (!q.mode && !q.days.some((x) => x)) {
        toast('Pick at least one day.');
        return;
      }
      if (q.mode && q.date === 0) {
        const n = new Date();
        if (q.t < n.getHours() * 60 + n.getMinutes()) {
          toast('That time has passed today. Pick a later time.');
          return;
        }
      }
      push('results', { f: 0, ok: 0 });
    },
    flt: (i) => {
      top.p.f = +i;
      redraw();
    },
    ride: (n) => push('ride', { d: find().find((x) => x.name === n), c: 100 }),
    person: () => push('person', top.p.d),
    other: () => {
      top.p.o = top.p.o == null ? '' : null;
      redraw();
    },
    ask: () => {
      const p = top.p,
        d = p.d;
      if (!need() || !idok()) return;
      if (p.o != null && p.o.trim().length < 2) {
        err('Type their name first.');
        return;
      }
      if (live()) {
        toast('You already have a ride going.');
        return;
      }
      if (d.wo && st.u.g !== 'Woman') {
        toast('This ride is women only.');
        return;
      }
      if (!freeLeft()) {
        sheet(
          '<h2>Your free connections are used</h2><p class="m" style="margin:8px 0 18px">Plans start at ₹199 for 6 months, and we never take a cut of your ride.</p><button class="bt" data-a="go:plans">See plans</button>',
        );
        return;
      }
      if (st.u.plan) st.u.left--;
      st.cur = {
        role: 'r',
        w: d.name,
        a: d.a,
        b: d.b,
        t: d.t,
        car: d.car,
        plate: d.plate,
        bike: d.bike,
        walk: d.walk,
        people: d.people,
        total: d.total,
        pay: Math.round((d.fair * p.c) / 100),
        fo: p.o ? p.o.trim() : null,
        trust: d.trust,
        c1: four(),
        c2: four(),
        s: 'asked',
        at: Date.now(),
      };
      save();
      stack.slice(1).forEach((e) => e !== top && e.el.remove());
      stack = [stack[0], top];
      swap('trip');
    },
    lock: () => {
      to('go');
      say(st.cur.w, 'See you at the pickup!');
    },
    typed: () => to('ok1'),
    wrong: () => {
      toast('Good catch. The ride did not start.');
      to('go');
    },
    start: () => {
      st.cur.len = 26000;
      to('live');
    },
    closed: () => to('pay'),
    code1: () => {
      const T = st.cur;
      if ($('cc').value !== T.c1) {
        T.x = (T.x || 0) + 1;
        return err(T.x >= 5 ? 'Too many tries. Ask for a new code.' : 'That code does not match. Ask again.');
      }
      T.len = 26000;
      to('live');
    },
    code2: () => {
      if ($('cc').value !== st.cur.c2) return err('That code does not match. Ask again.');
      to('pay');
    },
    paid: () => {
      const T = st.cur,
        u = st.u,
        km = L.route(T.a, T.b).km;
      u.rides++;
      u.km += km;
      u.co2 += km * 0.12;
      u.saved += Math.max(0, T.role === 'r' ? km * 9 - T.pay : T.pay);
      tick2(T.role === 'r' ? `${rs(T.pay)} paid` : `${rs(T.pay)} received`);
      to('rate');
      setTimeout(() => toast('Test payment. No money moved.'), 1500);
    },
    star: (i) => {
      st.cur.star = +i;
      save();
      redraw();
    },
    tagg: (i) => {
      const T = st.cur;
      (T.tags = T.tags || [])[i] = !T.tags[i];
      redraw();
    },
    done: () => {
      const T = st.cur;
      if ((T.star || 0) > 3) party();
      T.s = 'done';
      T.at = Date.now();
      st.hist.unshift(T);
      st.cur = null;
      note(`Ride with ${T.w} finished. Receipt saved.`, 'rides');
      root('home');
    },
    yes: () => {
      st.u.used++;
      say(st.cur.w, 'Thank you! Waiting at the bus stop.');
      to('go');
    },
    no: () => {
      const T = st.cur,
        p = ['Pooja', 'Joel', 'Harika', 'Sai'];
      T.w = p[(p.indexOf(T.w) + 1) % 4];
      to('posted');
    },
    cancel: () =>
      sheet(
        `<h2>Cancel this ride?</h2><p class="m" style="margin:6px 0 6px">Tell ${st.cur.s === 'posted' ? 'us' : st.cur.w} why.</p>${['My plan changed', 'Found another ride', 'They did not come', 'I feel unsafe'].map((x) => it('cxl:' + x, '', x, x === 'I feel unsafe' ? 'We block them and look into it' : '')).join('')}<button class="bt s" style="margin-top:16px" id="kp">Keep my ride</button>`,
        () => ($('kp').onclick = shut),
      ),
    cxl: (w) => {
      const T = st.cur;
      if (T.role === 'r' && st.u.plan && (T.s === 'asked' || w === 'They did not come')) st.u.left++;
      else if (T.role === 'r' && !st.u.plan && w === 'They did not come' && T.met)
        st.u.used = Math.max(0, st.u.used - 1);
      if (w === 'I feel unsafe' && st.chats[T.w]) st.chats[T.w].bl = 1;
      T.why = w;
      T.s = 'gone';
      T.at = Date.now();
      if (T.w) st.hist.unshift(T);
      st.cur = null;
      save();
      root('home');
      toast('Ride cancelled.');
    },
    offer: () => {
      if (!need() || !idok()) return;
      if (live()) {
        toast('You already have a ride going.');
        return;
      }
      newOffer();
      push(st.u.veh ? 'offer' : 'vehicle');
    },
    seat: (i) => {
      OF.n = +i + 1;
      redraw();
    },
    vt: (i) => {
      top.p.type = ['Car', 'Bike', 'Scooter'][i];
      redraw();
    },
    vf: (i) => {
      top.p.fuel = ['petrol', 'diesel', 'ev'][i];
      redraw();
    },
    post: () => {
      const o = OF,
        v = st.u.veh,
        km = L.route(o.a, o.b).km,
        tot = km * RATE[v.fuel];
      if (o.days.some((x) => x)) st.rep.unshift({ a: o.a, b: o.b, t: o.t, days: [...o.days] });
      st.cur = {
        role: 'd',
        w: o.wo ? 'Kavya' : 'Sai',
        a: o.a,
        b: o.b,
        t: o.t,
        car: v.name,
        plate: v.plate,
        bike: v.two,
        walk: Math.min(o.flex || 60, 180),
        people: 2,
        total: tot,
        pay: Math.floor(tot / 2),
        trust: 81,
        c1: four(),
        c2: four(),
        s: 'posted',
        at: Date.now(),
      };
      save();
      swap('trip');
    },
    tog: (k) => {
      if (k === 'wo') {
        if (!OF.wo && st.u.g !== 'Woman') {
          toast('Only verified women can post a women only ride.');
          return;
        }
        OF.wo = !OF.wo;
      } else if (k === 'dark') {
        st.dark = !st.dark;
        app.classList.toggle('dark', st.dark);
        map && map.dark(st.dark);
        window.Phone && Phone.dark(st.dark);
      } else st.pr[k] = !st.pr[k];
      save();
      redraw();
    },
    rt: (i) => {
      (top.p = top.p || {}).i = +i;
      redraw();
    },
    pause: (i) => {
      st.rep[i].off = !st.rep[i].off;
      save();
      redraw();
    },
    unrep: (i) => {
      st.rep.splice(i, 1);
      save();
      redraw();
      toast('Deleted. Finished rides stay in Past.');
    },
    rec: (i) => push('rec', +i),
    again: (i) => {
      const h = st.hist[i];
      st.q.a = h.a;
      st.q.b = h.b;
      st.q.t = Math.round(h.t / 5) * 5;
      save();
      root('home');
    },
    chat: (n) => (top.n === 'chat' ? 0 : push('chat', n)),
    qk: (t) => send(top.p, t),
    call: (n) => {
      const c = $('cal');
      c.innerHTML = `${face(n)}<h1>${n}</h1><p id="cs2">Calling through a hidden number…</p><button class="bt" style="max-width:220px" id="hu">Hang up</button>`;
      c.classList.add('on');
      setTimeout(() => {
        const e = $('cs2');
        if (e) e.textContent = 'Test app, so no real call is made.';
      }, 1800);
      $('hu').onclick = () => c.classList.remove('on');
    },
    report: (n) =>
      sheet(
        `<h2>Report ${n}</h2>${['Rude or unsafe behaviour', 'Asked for extra money', 'Not the person in the photo'].map((x) => it('rep2:' + n + ',' + x, '', x, '')).join('')}<button class="bt" style="margin-top:16px" data-a="block:${n}">Block ${n}</button>`,
      ),
    rep2: () => {
      shut();
      note('Report saved. In the real app our safety team reads it.', 'help');
      toast('Thank you. Report saved.');
    },
    block: (n) => {
      (st.chats[n] = st.chats[n] || { m: [], un: 0, at: Date.now() }).bl = 1;
      save();
      shut();
      redraw();
      toast(`${n} is blocked.`);
    },
    share: () => {
      const T = st.cur,
        t = `I'm on a GoTogetherRides trip with ${T.w}, ${T.car} ${T.plate}, ${nm(T.a)} to ${nm(T.b)}.`;
      window.Phone
        ? Phone.share(t)
        : navigator.share
          ? navigator.share({ text: t }).catch(() => {})
          : navigator.clipboard
            ? navigator.clipboard.writeText(t).then(
                () => toast('Trip details copied.'),
                () => toast(t),
              )
            : toast(t);
    },
    invite: (c) => {
      const t = `Ride to work with me on GoTogetherRides. My code is ${c}.`;
      window.Phone
        ? Phone.share(t)
        : navigator.share
          ? navigator.share({ text: t }).catch(() => {})
          : navigator.clipboard
            ? navigator.clipboard.writeText(t).then(
                () => toast('Copied. Paste it to a friend.'),
                () => toast(t),
              )
            : toast(t);
    },
    buy: (s) => {
      const [a, b] = s.split(',');
      sheet(
        `<h2>${a} for ₹${b}</h2><p class="m" style="margin:8px 0 18px">10 ride requests. This is a test, so no money moves.</p><button class="bt" data-a="buy2:${a}">Pay ₹${b}</button>`,
      );
    },
    buy2: (a) => {
      st.u.plan = a;
      st.u.left = 10;
      save();
      shut();
      redraw();
      toast('Your plan is on. 10 requests ready.');
    },
    verify: () => {
      shut();
      sheet(
        '<h2>Checking your ID…</h2><div class="bar" style="margin:18px 0 8px;height:16px"><i style="width:100%;animation-duration:1.6s"></i></div><p class="m">Test app. Nothing is uploaded.</p>',
      );
      setTimeout(() => {
        st.u.id = 'DigiLocker';
        save();
        shut();
        redraw();
        toast('ID checked. You are ready to ride.');
      }, 1700);
    },
    useroad: () => {
      st.q.a = st.u.home;
      st.q.b = st.u.work;
      save();
      root('home');
    },
    out: () => {
      st.u = null;
      st.cur = null;
      save();
      root('login');
    },
    wipe: () =>
      sheet(
        '<h2>Delete everything?</h2><p class="m" style="margin:8px 0 18px">Your rides, chats, plan and trust score go away. This cannot be undone.</p><button class="bt" data-a="wipe2">Delete my account</button>',
      ),
    wipe2: () => {
      const d = st.dark;
      st = BLANK();
      st.dark = d;
      save();
      root('onb');
    },
    sos: () => {
      let n = 10;
      const T = st.cur;
      sheet(
        `<div style="text-align:center"><h1>SOS</h1><p style="margin:8px 0">Sending in</p><div class="big" id="sn" style="margin:10px 0 20px">10</div></div><p class="m" style="margin-bottom:16px">Goes to ${esc((st.u && st.u.en) || 'your emergency contact')} and our safety desk${T ? `, with ${T.w}'s vehicle and your route` : ''}. This is a test app, so nothing is really sent.</p><button class="bt s" id="ss">I'm safe, stop</button><a class="bt" style="margin-top:12px;text-decoration:none" href="tel:112">Call 112 now</a>`,
        (s) => {
          const iv = setInterval(() => {
            const e = $('sn');
            if (!shOn || !e) return clearInterval(iv);
            buzz(30);
            if (--n <= 0) {
              clearInterval(iv);
              s.querySelector('.c').innerHTML = `<h1>SOS test finished</h1><div style="margin:14px 0">${[
                ['Saved on this phone', 'check'],
                ['Location and photos: not sent, this is a test', 'x'],
                ['Nobody was contacted', 'x'],
              ]
                .map(([a, b]) => `<div class="it"><span style="width:22px">${ic(b)}</span><div>${a}</div></div>`)
                .join(
                  '',
                )}</div><p class="nt"><b>In a real emergency call 112.</b></p><a class="bt" style="text-decoration:none" href="tel:112">Call 112</a>`;
            } else e.textContent = n;
          }, 1000);
          $('ss').onclick = () => {
            clearInterval(iv);
            shut();
            toast('Stopped. Glad you are safe.');
          };
        },
      );
    },
  };
  /* ---------- the other person, played by the app ---------- */
  function tick() {
    const T = st.cur;
    $('of').style.display = navigator.onLine ? 'none' : 'block';
    if (!T) return;
    const w = Date.now() - T.at;
    if (T.s === 'asked' && w > 4000) {
      T.met = 1;
      st.u.used++;
      say(T.w, `Hi ${st.u.name}! Yes, I have a seat. ${T.walk} m from you, near the signal okay?`);
      note(`${T.w} said yes to your ride.`, 'trip');
      to('yes');
      party();
      toast(`${T.w} said yes!`, T.w);
    }
    if (T.s === 'posted' && w > 4000) {
      note(`${T.w} wants a seat in your ride.`, 'trip');
      to('req');
      toast(`${T.w} wants a seat.`, T.w);
    }
    if (T.s === 'live') {
      const u = Math.min(1, w / T.len);
      if (top.n === 'trip' && $('lv')) {
        $('lv').textContent = Math.max(1, Math.ceil(L.route(T.a, T.b).min * (1 - u))) + ' min';
        $('lb').style.transform = `scaleX(${u})`;
        map && map.move(u);
      }
      if (u >= 1) {
        note('You have arrived. Close the ride with the drop code.', 'trip');
        to('drop');
      }
    }
  }
  app.classList.toggle('dark', st.dark);
  if (window.Phone) {
    Phone.dark(st.dark);
    const R = document.documentElement.style;
    R.setProperty('--st', Phone.top() + 'px');
    R.setProperty('--sb', Phone.bottom() + 'px');
  }
  {
    const e = document.getElementById('spl');
    setTimeout(
      () => {
        e.classList.add('out');
        setTimeout(() => e.remove(), 420);
      },
      calm ? 350 : 1500,
    );
  }
  try {
    map = new GMap($('map'), st.dark);
  } catch (e) {
    map = null;
  }
  document.getElementById('side').insertAdjacentHTML('afterbegin', LOGO() + INK.SC.pool());
  root(st.on ? (st.u || st.on ? 'home' : 'login') : 'onb');
  setInterval(tick, 400);
  addEventListener('resize', () => top && after(top.v, top.el));
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.Capacitor)
    navigator.serviceWorker.register('sw.js').catch(() => {});
  window.__app = {
    get st() {
      return st;
    },
    get top() {
      return top;
    },
    map: () => map,
  };
})();
