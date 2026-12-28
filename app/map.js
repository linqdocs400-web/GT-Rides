/* One live map that stays under every screen. Real Hyderabad roads, no network needed. */
(() => {
  const C = {
    day: {
      bg: '#f3f5f8',
      w: '#bfe2f4',
      g: '#d8ebd4',
      c: '#dde3ec',
      s: '#ffffff',
      t: '#ffffff',
      m: '#ffe2a8',
      r: '#c9cfdb',
    },
    night: {
      bg: '#141a26',
      w: '#12304a',
      g: '#1a2f2c',
      c: '#0c111b',
      s: '#2a3345',
      t: '#364158',
      m: '#5a5442',
      r: '#3a4357',
    },
  };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    E = { type: 'FeatureCollection', features: [] };
  const CAR =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 72"><rect x="4" y="4" width="32" height="64" rx="12" fill="#1c5cf0" stroke="#fff" stroke-width="3"/><path d="M9 24C14 18 26 18 31 24L28 32H12Z" fill="#0c1a33"/><path d="M12 52H28L30 58C24 62 16 62 10 58Z" fill="#0c1a33"/><rect x="12" y="33" width="16" height="17" rx="4" fill="#4d82f7"/><path d="M9 9H14M26 9H31" stroke="#ffe9a8" stroke-width="3" stroke-linecap="round"/></svg>',
    BIKE =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 72"><rect x="14" y="6" width="12" height="60" rx="6" fill="#0c1a33" stroke="#fff" stroke-width="3"/><path d="M6 24H34" stroke="#0c1a33" stroke-width="5" stroke-linecap="round"/><circle cx="20" cy="38" r="10" fill="#1c5cf0" stroke="#fff" stroke-width="3"/></svg>';
  class GMap {
    constructor(el, dark) {
      this.q = null;
      this.mk = [];
      this.ok = false;
      const s = C[dark ? 'night' : 'day'],
        w = (a, b, c) => ['interpolate', ['exponential', 1.5], ['zoom'], 9, a, 12.5, b, 16, c],
        rd = (id, k, col, a, b, c) => ({
          id,
          type: 'line',
          source: 'c',
          filter: ['in', ['get', 'k'], ['literal', k]],
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': col, 'line-width': w(a, b, c) },
        }),
        fl = (id, k, col) => ({
          id,
          type: 'fill',
          source: 'c',
          filter: ['in', ['get', 'k'], ['literal', k]],
          paint: { 'fill-color': col },
        }),
        ln = (id, k, col, wd) => ({
          id,
          type: 'line',
          source: 'r',
          filter: ['==', ['get', 'k'], k],
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': col, 'line-width': wd },
        });
      try {
        this.m = new maplibregl.Map({
          container: el,
          center: [78.4, 17.44],
          zoom: 10.6,
          minZoom: 9,
          maxZoom: 16.5,
          attributionControl: false,
          dragRotate: false,
          pitchWithRotate: false,
          fadeDuration: 0,
          maxBounds: [
            [77.9, 16.9],
            [79, 17.9],
          ],
          style: {
            version: 8,
            sources: { c: { type: 'geojson', data: 'city.json', tolerance: 0.5 }, r: { type: 'geojson', data: E } },
            layers: [
              { id: 'bg', type: 'background', paint: { 'background-color': s.bg } },
              fl('g', ['g'], s.g),
              fl('w', ['w'], s.w),
              {
                ...rd('rl', ['r'], s.r, 0.6, 1.4, 3),
                layout: {},
                paint: { 'line-color': s.r, 'line-width': w(0.6, 1.4, 3), 'line-dasharray': [3, 2] },
              },
              rd('k1', ['s', 'e'], s.c, 0.5, 3, 15),
              rd('k2', ['p', 't', 'm'], s.c, 1.8, 6, 24),
              rd('e', ['e'], s.s, 0.2, 1.4, 10),
              rd('s', ['s'], s.s, 0.3, 2, 12),
              rd('t', ['t'], s.t, 0.8, 3.4, 17),
              rd('p', ['p'], s.t, 1, 3.8, 19),
              rd('mo', ['m'], s.m, 1.3, 4, 20),
              ln('a0', 'on', dark ? '#0a1a45' : '#ffffff', 10),
              ln('a1', 'on', '#1c5cf0', 5.5),
              ln('d1', 'done', '#a9b6cf', 5.5),
            ],
          },
        });
      } catch (e) {
        this.no = 1;
        return;
      }
      this.m.touchZoomRotate.disableRotation();
      this.m.on('load', () => {
        this.ok = true;
        this.q && this.show(this.q);
      });
      this.m.on('dragstart', () => (this.hold = 1));
      new ResizeObserver(() => this.m.resize()).observe(el);
      this.labs = [
        'hitec',
        'gachibowli',
        'kphb',
        'miyapur',
        'ameerpet',
        'secbad',
        'charminar',
        'findist',
        'mehdipatnam',
        'uppal',
        'airport',
        'kompally',
        'dilsukh',
      ].map((id) => {
        const e = document.createElement('div');
        e.className = 'mk';
        e.textContent = L.name(id);
        const p = L.by[id];
        new maplibregl.Marker({ element: e }).setLngLat([p.lon, p.lat]).addTo(this.m);
        e.id_ = id;
        return e;
      });
    }
    put(el, pt, o) {
      const k = new maplibregl.Marker({ element: el, ...o }).setLngLat(pt).addTo(this.m);
      this.mk.push(k);
      return k;
    }
    /* q: {a,b,pad,prog,faces:[{el,at}]} */
    show(q) {
      this.q = q;
      if (!this.ok) return;
      const key = [q.a, q.b, Math.round(q.pad / 40), q.k || ''].join();
      if (key === this.key) return;
      const nr = this.rk !== q.a + q.b;
      this.key = key;
      this.rk = q.a + q.b;
      this.hold = 0;
      this.mk.forEach((m) => m.remove());
      this.mk = [];
      this.car = null;
      cancelAnimationFrame(this.af);
      this.labs.forEach((e) => (e.style.visibility = e.id_ === q.a || e.id_ === q.b ? 'hidden' : ''));
      if (!q.b || !q.a) {
        this.m.getSource('r').setData(E);
        this.m.easeTo({
          center: q.a ? [L.by[q.a].lon, L.by[q.a].lat] : [78.42, 17.44],
          zoom: q.a ? 12.4 : 10.5,
          padding: { top: 60, bottom: q.pad, left: 0, right: 0 },
          duration: calm ? 0 : 700,
        });
        if (q.a) this.pin(L.name(q.a), q.a);
        return;
      }
      const pts = L.route(q.a, q.b).pts,
        l = (this.l = LinQ.line(pts)),
        bb = pts.reduce((b, p) => b.extend(p), new maplibregl.LngLatBounds(pts[0], pts[0])),
        h = this.m.getContainer().clientHeight;
      this.m.fitBounds(bb, {
        padding: { top: Math.min(120, h * 0.16), bottom: Math.min(q.pad + 34, h * 0.74), left: 56, right: 56 },
        duration: calm ? 0 : 750,
        maxZoom: 14.4,
      });
      this.pin(L.name(q.a), pts[0]);
      this.pin(L.name(q.b), pts[pts.length - 1], 1);
      (q.faces || []).forEach((f) => {
        const e = f.el;
        e.className = 'fc';
        this.put(e, LinQ.pointAt(l, l.len * f.at).pt, { anchor: 'bottom' });
      });
      if (q.prog != null) {
        const c = new Image();
        c.alt = '';
        c.src = 'data:image/svg+xml,' + encodeURIComponent(q.bike ? BIKE : CAR);
        c.className = 'car';
        this.u = q.prog;
        this.car = this.put(c, pts[0], { rotationAlignment: 'map' });
        this.move(q.prog);
        this.spin();
      } else {
        const t0 = performance.now(),
          go = (t) => {
            const u = calm || !nr ? 1 : Math.min(1, (t - t0) / 900),
              v = 1 - (1 - u) ** 3;
            this.line(v);
            if (u < 1) this.af = requestAnimationFrame(go);
          };
        go(t0);
      }
    }
    pin(t, p, e) {
      const d = document.createElement('div');
      d.className = 'pin' + (e ? ' e' : '');
      d.innerHTML = `<b>${t}</b><i></i>`;
      this.put(d, typeof p === 'string' ? [L.by[p].lon, L.by[p].lat] : p, { anchor: 'bottom' });
    }
    line(v) {
      this.m
        .getSource('r')
        .setData({
          type: 'FeatureCollection',
          features: [
            {
              type: 'Feature',
              properties: { k: 'on' },
              geometry: { type: 'LineString', coordinates: LinQ.slice(this.l, 0, Math.max(30, this.l.len * v)) },
            },
          ],
        });
    }
    move(u) {
      this.goal = u;
    }
    spin() {
      let last = 0,
        n = 0;
      const go = (t) => {
        if (!this.car) return;
        const dt = Math.min(80, t - last || 16);
        last = t;
        this.u += (this.goal - this.u) * Math.min(1, dt / 500);
        const a = LinQ.pointAt(this.l, this.l.len * this.u);
        let b = a.bearing;
        if (this.b == null) this.b = b;
        this.b += (((b - this.b + 540) % 360) - 180) * Math.min(1, dt / 220);
        this.car.setLngLat(a.pt).setRotation(this.b);
        if (n++ % 8 === 0) {
          const f = [];
          if (this.u > 0.004)
            f.push({
              type: 'Feature',
              properties: { k: 'done' },
              geometry: { type: 'LineString', coordinates: LinQ.slice(this.l, 0, this.l.len * this.u) },
            });
          f.push({
            type: 'Feature',
            properties: { k: 'on' },
            geometry: {
              type: 'LineString',
              coordinates: LinQ.slice(this.l, Math.min(this.l.len - 20, this.l.len * this.u), this.l.len),
            },
          });
          this.m.getSource('r').setData({ type: 'FeatureCollection', features: f });
        }
        this.af = requestAnimationFrame(go);
      };
      go(performance.now());
    }
    dark(d) {
      const s = C[d ? 'night' : 'day'];
      if (!this.ok) return;
      const P = (l, p, v) => this.m.setPaintProperty(l, p, v);
      P('bg', 'background-color', s.bg);
      P('g', 'fill-color', s.g);
      P('w', 'fill-color', s.w);
      [
        ['rl', 'r'],
        ['k1', 'c'],
        ['k2', 'c'],
        ['e', 's'],
        ['s', 's'],
        ['t', 't'],
        ['p', 't'],
        ['mo', 'm'],
      ].forEach(([l, k]) => P(l, 'line-color', s[k]));
    }
  }
  /* Plain canvas map for browsers without WebGL */
  class Flat {
    constructor(el, dark) {
      el.innerHTML = '';
      this.el = el;
      this.d = dark;
      this.c = document.createElement('canvas');
      this.c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
      el.append(this.c);
      this.mk = [];
      fetch('city.json')
        .then((r) => r.json())
        .then((j) => {
          this.g = j.features.map((f) => ({
            k: f.properties.k,
            p: f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates.flat() : f.geometry.coordinates,
          }));
          this.q && this.draw();
        })
        .catch(() => {});
      new ResizeObserver(() => this.q && this.draw()).observe(el);
    }
    show(q) {
      const k = [q.a, q.b, Math.round(q.pad / 40), q.k || ''].join();
      if (k === this.key) return;
      this.key = k;
      this.q = q;
      this.car = null;
      cancelAnimationFrame(this.af);
      this.draw();
      if (q.prog != null) {
        this.u = this.goal = q.prog;
        let l = 0;
        const go = (t) => {
          if (!this.car) return;
          const dt = Math.min(80, t - l || 16);
          l = t;
          this.u += (this.goal - this.u) * Math.min(1, dt / 500);
          this.put();
          this.af = requestAnimationFrame(go);
        };
        go(performance.now());
      }
    }
    move(u) {
      this.goal = u;
    }
    dark(d) {
      this.d = d;
      this.q && this.draw();
    }
    at(p) {
      return [(p[0] - this.x0) * this.k * 0.954 + this.ox, (this.y1 - p[1]) * this.k + this.oy];
    }
    add(e, p, b) {
      e.style.position = 'absolute';
      e.style.left = e.style.top = '0';
      const [x, y] = this.at(p);
      e.style.transform = `translate(${x}px,${y}px) translate(-50%,${b ? '-100%' : '-50%'})`;
      this.el.append(e);
      this.mk.push(e);
      return e;
    }
    lab(t, c) {
      const d = document.createElement('div');
      d.className = c;
      d.innerHTML = c === 'mk' ? t : `<b>${t}</b><i></i>`;
      return d;
    }
    draw() {
      const q = this.q,
        W = this.el.clientWidth,
        H = this.el.clientHeight,
        z = Math.min(2, devicePixelRatio || 1),
        s = C[this.d ? 'night' : 'day'],
        g = this.c.getContext('2d');
      if (!W || !q.a) return;
      this.c.width = W * z;
      this.c.height = H * z;
      g.scale(z, z);
      const pts = q.b ? L.route(q.a, q.b).pts : [[L.by[q.a].lon, L.by[q.a].lat]],
        xs = pts.map((p) => p[0]),
        ys = pts.map((p) => p[1]),
        x1 = Math.max(...xs),
        y0 = Math.min(...ys);
      this.x0 = Math.min(...xs);
      this.y1 = Math.max(...ys);
      const T = Math.min(120, H * 0.16),
        h = Math.max(40, H - T - Math.min(q.pad + 34, H * 0.74));
      this.k = Math.min(4200, (W - 112) / ((x1 - this.x0) * 0.954 || 0.01), h / (this.y1 - y0 || 0.01));
      this.ox = (W - (x1 - this.x0) * 0.954 * this.k) / 2;
      this.oy = T + (h - (this.y1 - y0) * this.k) / 2;
      g.fillStyle = s.bg;
      g.fillRect(0, 0, W, H);
      g.lineJoin = g.lineCap = 'round';
      const f = this.k / 2600,
        path = (l) => {
          const a = [];
          for (const p of l) {
            const v = this.at(p);
            a.push(v);
          }
          if (
            a.every((v) => v[0] < -40) ||
            a.every((v) => v[0] > W + 40) ||
            a.every((v) => v[1] < -40) ||
            a.every((v) => v[1] > H + 40)
          )
            return;
          a.forEach((v, i) => (i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])));
        },
        of = (k) => (this.g || []).filter((x) => k.includes(x.k));
      for (const [k, c] of [
        ['g', s.g],
        ['w', s.w],
      ]) {
        g.beginPath();
        of(k).forEach((x) => x.p.forEach(path));
        g.fillStyle = c;
        g.fill('evenodd');
      }
      for (const [k, c, w] of [
        ['r', s.r, 1],
        ['pm', s.c, 5],
        ['es', s.s, 1.2],
        ['t', s.t, 2.2],
        ['p', s.t, 3],
        ['m', s.m, 3.4],
      ]) {
        g.beginPath();
        of(k).forEach((x) => x.p.forEach(path));
        g.strokeStyle = c;
        g.lineWidth = Math.max(0.5, w * f);
        g.stroke();
      }
      this.mk.forEach((e) => e.remove());
      this.mk = [];
      if (q.b) {
        for (const [c, w] of [
          [this.d ? '#0a1a45' : '#fff', 10],
          ['#1c5cf0', 5.5],
        ]) {
          g.beginPath();
          path(pts);
          g.strokeStyle = c;
          g.lineWidth = w;
          g.stroke();
        }
        this.l = LinQ.line(pts);
      }
      for (const id of [
        'hitec',
        'gachibowli',
        'kphb',
        'miyapur',
        'ameerpet',
        'secbad',
        'findist',
        'mehdipatnam',
        'kompally',
        'uppal',
      ])
        if (id !== q.a && id !== q.b) {
          const p = [L.by[id].lon, L.by[id].lat],
            v = this.at(p);
          if (v[0] > 20 && v[0] < W - 20 && v[1] > 70 && v[1] < H) this.add(this.lab(L.name(id), 'mk'), p);
        }
      this.add(this.lab(L.name(q.a), 'pin'), pts[0], 1);
      if (q.b) this.add(this.lab(L.name(q.b), 'pin e'), pts[pts.length - 1], 1);
      (q.faces || []).forEach((o) => {
        o.el.className = 'fc';
        this.add(o.el, LinQ.pointAt(this.l, this.l.len * o.at).pt, 1);
      });
      if (q.prog != null) {
        const c = new Image();
        c.alt = '';
        c.src = 'data:image/svg+xml,' + encodeURIComponent(q.bike ? BIKE : CAR);
        c.className = 'car';
        this.car = this.add(c, pts[0]);
        this.u = this.u ?? q.prog;
        this.put();
      }
    }
    put() {
      const a = LinQ.pointAt(this.l, this.l.len * this.u),
        v = this.at(a.pt);
      this.car.style.transform = `translate(${v[0]}px,${v[1]}px) translate(-50%,-50%) rotate(${a.bearing}deg)`;
    }
  }
  window.GMap = function (el, d) {
    const m = new GMap(el, d);
    return m.no ? new Flat(el, d) : m;
  };
})();
