/* Shared facts for all five themes. Real roads and distances; the people are test data. */
(() => {
  const P = DATA.places,
    by = Object.fromEntries(P.map((p) => [p.id, p]));
  const route = (a, b) => {
    let r = DATA.routes[a + '-' + b],
      rev = 0;
    if (!r) {
      r = DATA.routes[b + '-' + a];
      rev = 1;
    }
    if (!r) return null;
    let pts = LinQ.decode(r[0]);
    if (rev) pts.reverse();
    return { pts, km: r[1] / 1000, min: Math.round((r[2] / 60) * 1.9) };
  };
  const total = (km) => Math.round(km * 9),
    fare = (km, n) => Math.round((km * 9) / n);
  const clock = (m) => {
    m = (m + 1440) % 1440;
    const h = Math.floor(m / 60);
    return (h % 12 || 12) + ':' + String(m % 60).padStart(2, '0') + (h < 12 ? ' AM' : ' PM');
  };
  const N = [
      'Kavya',
      'Rahul',
      'Imran',
      'Sneha',
      'Teja',
      'Farah',
      'Vikram',
      'Divya',
      'Nikhil',
      'Asma',
      'Rohan',
      'Pooja',
      'Sai',
      'Harika',
      'Joel',
      'Lakshmi',
    ],
    C = ['White Swift', 'Grey i20', 'Red Nexon', 'Blue Baleno', 'Silver City', 'White Venue'],
    B = ['Black Activa', 'Blue Jupiter', 'Red Classic 350', 'Grey Access'],
    W = ['Infosys', 'TCS', 'Deloitte', 'Wipro', 'Amazon', 'Tech Mahindra'];
  const rides = (a, b, t) => {
    const r = route(a, b);
    if (!r) return [];
    let s = [...(a + b)].reduce((x, c) => (x * 31 + c.charCodeAt(0)) >>> 0, 7) + Math.floor(t / 60);
    const R = () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32,
      used = new Set();
    return Array.from({ length: 6 }, () => {
      let i;
      do i = Math.floor(R() * N.length);
      while (used.has(i));
      used.add(i);
      const bike = R() < 0.3,
        off = Math.round(R() * 32 - 12),
        seats = bike ? 1 : 1 + Math.floor(R() * 3),
        n = bike ? 2 : Math.min(4, 2 + Math.floor(R() * 3)),
        walk = Math.round((60 + R() * 400) / 10) * 10;
      return {
        name: N[i],
        bike,
        t: t + off,
        off,
        seats,
        people: n,
        walk,
        car: bike ? B[Math.floor(R() * B.length)] : C[Math.floor(R() * C.length)],
        work: W[Math.floor(R() * W.length)],
        price: Math.max(5, Math.round((r.km * (bike ? 3.08 : 9)) / n)),
        fit: Math.round(99 - Math.abs(off) * 0.9 - walk / 60),
        trips: 12 + Math.floor(R() * 180),
      };
    }).sort((x, y) => y.fit - x.fit);
  };
  window.L = { P, by, route, total, fare, clock, rides, name: (i) => by[i].name };
  const n = +(location.pathname.match(/(\d)\.html/) || [])[1] || 0,
    T = ['', 'Pixel game', 'Chrome', 'Minimal', 'Morning show'];
  if (n) {
    const s = document.createElement('style');
    s.textContent =
      ':root{--b:34px}#sw{position:fixed;z-index:999;inset:0 0 auto 0;height:34px;background:#fff;color:#000;display:flex;align-items:center;justify-content:center;gap:2px;font:600 13px/1 system-ui,sans-serif;border-bottom:1px solid #000;box-sizing:border-box}#sw a{color:#000;text-decoration:none;min-width:38px;height:33px;display:grid;place-items:center}#sw a[aria-current]{background:#000;color:#fff}#sw span{position:absolute;left:14px}@media(max-width:560px){#sw span{display:none}}';
    document.head.append(s);
    const d = document.createElement('nav');
    d.id = 'sw';
    d.setAttribute('aria-label', 'Switch theme');
    d.innerHTML =
      `<span>${T[n]}</span>` +
      [1, 2, 3, 4].map((i) => `<a href="${i}.html" ${i == n ? 'aria-current="page"' : ''}>${i}</a>`).join('');
    document.body.prepend(d);
  }
})();
