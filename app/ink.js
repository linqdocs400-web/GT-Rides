/* Hand drawn ink people, cars and scenes, made in code. Thick black line, grainy colour. */
(() => {
  const K = '#14141c',
    P = '#fffefb',
    C = {
      pink: ['#f3a6cf', '#e06bab'],
      vio: ['#8f7bd6', '#43299a'],
      och: ['#e8bd7b', '#cf9443'],
      blue: ['#6ea4ff', '#1c5cf0'],
      cyan: ['#a6e4f5', '#4fc0e4'],
      grn: ['#9ad7b2', '#3f9d6c'],
      red: ['#ff9f8c', '#e2543f'],
      ink: ['#33334a', '#14141c'],
      wht: ['#fffefb', '#fffefb'],
    };
  let uid = 0;
  const defs = (id) =>
    `<defs>${Object.entries(C)
      .map(
        ([k, [a, b]]) =>
          `<radialGradient id="${id}${k}" cx=".5" cy=".48" r=".72"><stop offset=".1" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`,
      )
      .join(
        '',
      )}<filter id="${id}g" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".32" numOctaves="3" seed="4" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -12 7.9" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="a"/><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="8"/><feDisplacementMap in="a" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter><filter id="${id}w" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="3.5" xChannelSelector="R" yChannelSelector="G"/></filter></defs>`;
  /* heads look right, neck at 0,0 */
  const HAIR = {
    short: 'M-17-20C-31-38-24-66 2-66C18-66 24-56 21-46C10-51 5-46 4-38C1-34-3-36-5-30C-9-26-8-18-17-20Z',
    bob: 'M-13-4C-24-2-30-6-28-14C-34-44-26-68 0-67C17-67 24-56 21-47C10-52 3-46 2-36C-4-30-4-14-13-4Z',
    long: 'M-20 34C-32 22-30-4-28-16C-32-46-24-69 1-68C17-67 25-56 21-47C10-52 3-46 2-36C-4-30-3-6-6 24C-9 36-16 38-20 34Z',
    pony: 'M-15-22C-30-38-24-67 2-67C18-67 24-56 21-47C10-52 4-46 3-37C-3-33-7-26-15-22ZM-21-50C-40-58-48-34-44-10C-36-14-22-28-18-42Z',
    bun: 'M-15-22C-29-38-22-66 2-66C18-66 24-56 21-47C10-52 4-46 3-37C-3-33-7-26-15-22ZM-20-54m-13-6a13 13 0 1 0 26 0a13 13 0 1 0-26 0',
    curl: 'M-14-18C-26-18-28-28-24-33C-33-38-29-51-21-51C-23-63-8-71 0-64C8-73 23-66 21-56C27-51 23-44 18-46C10-50 6-46 5-39C0-34-5-34-6-28C-8-20-10-17-14-18Z',
    side: 'M-17-20C-29-36-26-58-8-64C8-70 28-64 25-50C14-50 4-54-2-48C2-40-3-36-6-30C-9-24-10-18-17-20Z',
  };
  const head = (o) => {
    const h = o.hair || 'short',
      f = [];
    f.push(
      `<path d="M-15-24C-20-46-6-58 10-54C16-50 16-44 16-40C33-43 37-28 21-26C22-20 21-14 14-12C10-9 6-9 3-9L4 8L-14 8Z" fill="${P}"/>`,
    );
    f.push(
      `<g fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M16-49L16-40C33-43 37-28 21-26C22-20 21-13 14-11C10-9 6-9 4-9L5 6M-14-20L-14 6"/><path d="M14-21C17-19 20-19 21-20" stroke-width="3.5"/></g><circle cx="11" cy="-35" r="2.8" fill="${K}"/>`,
    );
    if (h === 'wrap')
      f.push(
        `<path d="M10-9C0 2-6 6-22 20C-38 6-34-30-26-48C-16-72 14-72 20-52C6-54 0-40 2-26C3-16 6-10 10-9Z" fill="${C[o.wc || 'cyan'][1]}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>`,
      );
    else if (h === 'turban')
      f.push(
        `<path d="M-24-34C-34-62-10-82 10-74C28-68 30-50 20-46C4-54-10-46-24-34Z" fill="${C[o.wc || 'och'][1]}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M-20-48C-8-62 8-64 22-56" stroke="${K}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-14-26C-12-6 6 0 18-10C16-18 8-20 6-18C-2-18-4-24-4-32Z" fill="${K}"/>`,
      );
    else f.push(`<path d="${HAIR[h]}" fill="${K}" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>`);
    if (h !== 'wrap' && h !== 'turban')
      f.push(`<path d="M-3-26C-13-30-12-16-4-18" fill="${P}" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`);
    if (o.beard) f.push(`<path d="M-5-20C-4-4 8-2 17-11C16-17 10-18 8-15C2-15 0-20-1-24Z" fill="${K}"/>`);
    if (o.gl)
      f.push(
        `<g fill="none" stroke="${K}" stroke-width="3.5"><circle cx="11" cy="-35" r="8"/><path d="M3-36L-6-33"/></g>`,
      );
    if (o.cap)
      f.push(
        `<path d="M-22-42C-24-70 22-72 21-49L38-47C38-41 30-42 18-42Z" fill="${C[o.cap][1]}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>`,
      );
    if (o.helmet)
      f.push(
        `<path d="M-24-16C-40-66 10-86 26-54L24-42L6-42L4-20C-6-10-18-10-24-16Z" fill="${C[o.helmet][1]}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M8-42L27-42" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`,
      );
    return f.join('');
  };
  const mk = (id) => {
    const L = (d, w = 6, f = 'none') =>
        `<path d="${d}" fill="${f}" stroke="${K}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,
      F = (d, c) =>
        c === 'ink' ? `<path d="${d}" fill="${K}"/>` : `<path d="${d}" fill="url(#${id}${c})" filter="url(#${id}g)"/>`,
      FL = (d, c, w) => `<path d="${d}" fill="${P}"/>` + F(d, c) + L(d, w);
    const at = (x, y, s, g, fl) => `<g transform="translate(${x} ${y}) scale(${fl ? -s : s} ${s})">${g}</g>`;
    const legs = {
      trs: (c) =>
        FL('M-28 76L-25 176L-3 176L1 104L8 176L29 176L30 76Z', c) +
        L(
          'M-25 176C-26 186-20 188-4 188L6 187C6 180-2 178-4 176M8 176C7 186 12 188 28 188L40 187C40 180 32 178 28 176',
          6,
          P,
        ),
      dress: (c) =>
        L('M-14 146L-15 180L6 184M10 146L11 180L32 184', 6) +
        FL('M-24 60C-34 100-38 130-36 150C-10 158 24 158 40 148C40 118 32 88 24 60Z', c),
      step: (c) =>
        FL(
          'M-26 76C-34 110-44 140-50 172L-26 176C-18 148-6 122 0 108C12 112 24 114 34 114L40 146L62 142C62 122 58 100 50 90C40 80 24 78 20 76Z',
          c,
        ) +
        L(
          'M-50 172C-54 184-48 186-22 186C-20 180-24 178-26 176M40 146C38 156 44 158 74 152C74 144 66 144 62 142',
          6,
          P,
        ),
    };
    const tops = { T: 'M-16 6C-34 12-38 40-33 82C-10 88 14 88 32 82C35 50 36 18 14 6C6 12-8 12-16 6Z' };
    const arms = {
      phone: (c) =>
        FL('M-8 22C-22 42-18 66 0 74L18 70L14 56C4 58 0 50 6 34Z', c) +
        L('M16 70L32 60C38 56 40 64 36 68M14 56L30 48', 5.5, P) +
        L('M30 66L40 34L56 39L46 71Z', 5, P),
      bag: (c) =>
        FL('M-10 22C-22 44-22 72-10 94L8 92C2 74 2 52 8 36Z', c) +
        L('M-8 94C-6 106 6 106 6 94', 5.5, P) +
        L('M-24 112L24 108L28 148L-22 152ZM-8 111C-8 98 8 96 9 109', 5.5, P),
      wave: (c) =>
        FL('M-2 20C14 22 28 10 34-14L50-6C46 22 28 44 4 46Z', c) +
        L('M36-14C32-30 34-40 40-40C42-34 42-30 44-28C46-42 52-42 52-30C58-32 60-24 50-6', 5.5, P),
      hold: (c) =>
        FL('M-8 22C-24 44-18 68 2 72L26 60L20 48C8 54 0 50 8 34Z', c) +
        L('M24 60C36 58 42 50 36 46C30 44 24 46 20 48', 5.5, P),
      down: (c) => FL('M-10 20C-24 44-24 74-14 98L4 96C0 74 0 52 8 34Z', c) + L('M-13 98C-12 112 4 112 3 97', 5.5, P),
    };
    const who = (o) =>
      legs[o.legs || 'trs'](o.b || 'ink') +
      FL(tops.T, o.t || 'pink') +
      (o.collar ? L('M-14 8L0 24L13 8', 5, P) : '') +
      arms[o.arm || 'down'](o.t || 'pink') +
      (o.tag ? L('M-6 12L4 44L12 12M-3 44L12 44L12 62L-3 62Z', 4, P) : '') +
      head(o);
    const wheel = (x, y, r = 40) =>
      `<circle cx="${x}" cy="${y}" r="${r}" fill="${P}" stroke="${K}" stroke-width="12"/><circle cx="${x}" cy="${y}" r="${r * 0.42}" fill="none" stroke="${K}" stroke-width="6"/>`;
    /* a hatchback seen from the side, 520 wide, ground at y=0 */
    const car = (c, ins = '', door) =>
      `<path d="M14-60C8-110 26-128 78-136C112-196 150-214 232-216C318-218 352-196 392-140C452-136 498-122 506-92C510-74 508-62 504-58Z" fill="${P}"/>` +
      ins +
      `<path d="M12-60C8-108 24-126 76-132L396-134C454-132 498-120 505-92C508-74 508-64 502-56Z" fill="${P}"/>` +
      F('M12-60C8-108 24-126 76-132L396-134C454-132 498-120 505-92C508-74 508-64 502-56Z', c) +
      `<path d="M18-92L504-88" stroke="${P}" stroke-width="7"/>` +
      L(
        'M14-56C6-108 24-128 78-136C112-196 150-214 232-216C318-218 352-196 392-140C452-136 498-122 506-92C510-74 508-62 502-54',
        9,
      ) +
      L('M174-52L366-52', 9) +
      L('M106-140C126-178 156-194 214-196L214-140M236-196C304-198 332-180 358-140L236-140Z', 7) +
      L('M224-196L226-58M372-134L366-84', 6) +
      L('M244-112L268-112M130-112L154-112', 6) +
      L('M478-112L500-108L504-90L480-92Z', 6, '#ffe9a8') +
      wheel(118, -44) +
      wheel(422, -44);
    const scooter = (c) =>
      FL(
        'M-10-60C10-96 60-92 96-84C120-78 126-52 140-46L176-44L200-120L216-120L206-40C196-26 172-26 150-26L40-26C10-26-14-36-10-60Z',
        c,
        7,
      ) +
      L('M208-120L196-160M182-164L222-156', 8) +
      L('M206-112L230-108', 6) +
      L('M-4-86C30-98 70-94 100-86', 9) +
      wheel(20, -30, 28) +
      wheel(222, -30, 28);
    return { L, F, FL, at, who, car, scooter, wheel, head };
  };
  const svg = (w, h, fn, cls = '') => {
    const id = 'i' + uid++ + '_',
      m = mk(id);
    return `<svg class="ink ${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${defs(id)}<g filter="url(#${id}w)">${fn(m)}</g></svg>`;
  };
  const A = {
    kavya: { hair: 'pony', t: 'pink', b: 'vio', arm: 'phone', legs: 'dress' },
    rahul: { hair: 'short', t: 'cyan', b: 'ink' },
    meera: { hair: 'bob', t: 'vio', b: 'blue', arm: 'bag' },
    farah: { hair: 'wrap', wc: 'cyan', t: 'och', b: 'ink' },
    teja: { hair: 'curl', t: 'blue', b: 'ink' },
    arjun: { hair: 'turban', wc: 'red', t: 'grn', b: 'ink' },
  };
  const sun = (m, x, y, c = 'och') => m.F(`M${x - 46} ${y}a46 46 0 1 0 92 0a46 46 0 1 0-92 0`, c);
  /* a scene is a pile of flat layers, so each one can move without redrawing */
  const lay = (w, h, l) =>
    `<div class="inkb" style="aspect-ratio:${w}/${h}">${l.map(([c, f], i) => svg(w, h, f, c).replace('<svg ', `<svg style="--i:${i}" `)).join('')}</div>`;
  const SC = {
    pool: () =>
      lay(720, 560, [
        ['a-sun', (m) => sun(m, 590, 110)],
        ['', (m) => m.F('M40 470L690 462L690 474L40 484Z', 'cyan')],
        [
          'a-drv',
          (m) =>
            m.at(
              150,
              470,
              1,
              m.car(
                'blue',
                m.at(290, -112, 1.02, m.head({ hair: 'short', beard: 1 })) +
                  m.at(180, -112, 1, m.head({ hair: 'bun' })),
              ),
            ),
        ],
        ['a-up', (m) => m.at(82, 300, 0.98, m.who({ ...A.kavya }))],
        ['a-up a-wav o-r', (m) => m.at(640, 296, 0.98, m.who({ hair: 'curl', t: 'och', b: 'vio', arm: 'wave' }), 1)],
      ]),
    twin: () =>
      lay(720, 560, [
        ['a-blb', (m) => m.F('M96 90C180 40 280 60 300 150C316 240 240 300 150 280C60 262 30 150 96 90Z', 'cyan')],
        ['a-blb', (m) => m.F('M430 100C520 50 640 70 664 170C680 260 600 310 510 296C410 280 360 150 430 100Z', 'och')],
        [
          'a-arw',
          (m) =>
            m.L('M250 190C300 150 420 150 470 190', 7) + m.L('M452 172L472 192L446 202M268 172L248 192L274 202', 7),
        ],
        ['a-lft', (m) => m.at(190, 300, 1.22, m.who({ hair: 'bob', t: 'pink', b: 'ink', arm: 'phone' }))],
        ['a-rgt', (m) => m.at(530, 300, 1.22, m.who({ hair: 'short', gl: 1, t: 'blue', b: 'vio', arm: 'phone' }), 1)],
      ]),
    safe: () =>
      lay(720, 560, [
        [
          'a-pop',
          (m) =>
            m.F(
              'M360 60C440 100 500 104 556 104C566 270 500 380 360 440C220 380 154 270 164 104C220 104 280 100 360 60Z',
              'cyan',
            ) +
            m.L(
              'M360 60C440 100 500 104 556 104C566 270 500 380 360 440C220 380 154 270 164 104C220 104 280 100 360 60Z',
              9,
            ),
        ],
        [
          'a-up',
          (m) => m.at(250, 310, 1.18, m.who({ hair: 'long', t: 'vio', b: 'pink', arm: 'down', legs: 'dress', tag: 1 })),
        ],
        ['a-up', (m) => m.at(372, 304, 1.2, m.who({ ...A.farah, arm: 'hold', legs: 'dress', b: 'vio' }))],
        ['a-up a-wav o-c', (m) => m.at(494, 310, 1.18, m.who({ hair: 'bun', t: 'red', b: 'ink', arm: 'wave' }))],
      ]),
    scoot: () =>
      lay(560, 360, [
        ['', (m) => m.F('M20 318L540 312L540 324L20 330Z', 'cyan')],
        [
          'a-bob',
          (m) =>
            m.at(150, 320, 1, m.scooter('red')) +
            m.at(
              176,
              196,
              0.9,
              m.FL('M-18 60C-20 90-10 110 30 108L60 104L66 140L88 138C90 110 86 84 70 80L24 78Z', 'ink') +
                m.FL('M-16 6C-34 12-36 40-32 72C-10 78 10 78 26 72C32 50 34 18 14 6C6 12-8 12-16 6Z', 'pink') +
                m.L('M4 40C24 46 46 44 62 36', 14) +
                m.L('M4 40C24 46 46 44 62 36', 5, 'none').replace(K, '#fffefb') +
                m.head({ helmet: 'cyan', hair: 'bob' }),
            ) +
            m.at(
              252,
              184,
              0.95,
              m.FL('M-18 60C-20 90-10 110 30 108L52 104L62 136L84 134C84 108 80 84 64 80L24 78Z', 'vio') +
                m.FL('M-16 6C-34 12-36 40-32 72C-10 78 10 78 26 72C32 50 34 18 14 6C6 12-8 12-16 6Z', 'blue') +
                m.L('M6 24C28 40 56 34 92-16', 15) +
                m.head({ helmet: 'och' }),
            ),
        ],
        ['a-wnd', (m) => m.L('M60 160L112 160', 7)],
        ['a-wnd', (m) => m.L('M40 200L104 200', 7)],
        ['a-wnd', (m) => m.L('M66 240L108 240', 7)],
      ]),
    wait: () =>
      lay(560, 400, [
        ['', (m) => m.F('M30 366L530 360L530 372L30 378Z', 'cyan')],
        [
          'a-pop',
          (m) =>
            m.L('M390 366L390 70', 9) +
            m.FL('M340 60L446 56L448 118L342 122Z', 'blue', 7) +
            m.L('M362 92L426 88', 7).replace(K, '#fffefb'),
        ],
        ['a-up a-swy o-m', (m) => m.at(200, 184, 0.98, m.who({ ...A.meera }))],
        ['a-up a-swy o-n', (m) => m.at(290, 184, 0.98, m.who({ hair: 'curl', t: 'och', b: 'ink', arm: 'phone' }))],
      ]),
    talk: () =>
      lay(560, 380, [
        ['a-up', (m) => m.at(200, 180, 1, m.who({ hair: 'pony', t: 'vio', b: 'ink', arm: 'phone' }))],
        [
          'a-pop a-flo',
          (m) =>
            m.FL(
              'M330 40C410 20 520 40 516 104C512 150 450 160 414 158L388 190L382 154C320 146 270 70 330 40Z',
              'cyan',
              7,
            ) + m.L('M360 88L364 88M404 88L408 88M448 88L452 88', 12),
        ],
      ]),
    seats: () =>
      lay(720, 330, [
        ['', (m) => m.F('M30 296L690 290L690 302L30 308Z', 'och')],
        ['a-drv', (m) => m.at(100, 298, 1, m.car('blue', m.at(290, -112, 1.02, m.head({ hair: 'side' }))))],
      ]),
    done: () =>
      lay(560, 360, [
        ['', (m) => m.F('M30 336L530 330L530 342L30 348Z', 'cyan')],
        [
          'a-lft a-wav o-m',
          (m) => m.at(190, 150, 1, m.who({ hair: 'short', beard: 1, t: 'grn', b: 'ink', arm: 'wave' })),
        ],
        ['a-rgt a-wav o-q', (m) => m.at(370, 150, 1, m.who({ hair: 'bun', t: 'pink', b: 'vio', arm: 'wave' }), 1)],
      ]),
    map: () =>
      lay(560, 360, [
        [
          'a-up',
          (m) =>
            m.FL('M60 90L200 60L350 96L500 64L500 300L350 330L200 296L60 326Z', 'cyan', 7) +
            m.L('M200 60L200 296M350 96L350 330', 5) +
            m.L('M110 260C180 200 240 260 280 200C320 150 400 190 440 130', 9),
        ],
        ['a-drp', (m) => m.FL('M440 130C404 96 410 40 446 40C482 40 484 98 440 130Z', 'red', 7)],
      ]),
  };
  /* portraits for lists */
  const F = ['bob', 'pony', 'bun', 'long', 'wrap'],
    M = ['short', 'curl', 'side', 'turban', 'short'],
    T = ['pink', 'vio', 'och', 'blue', 'cyan', 'grn', 'red'],
    BG = ['#ffd9ea', '#dcd6fb', '#fbe6c5', '#cfe0ff', '#cdf0fa', '#d3f0de', '#ffdcd5'];
  const por = (h, fem) => {
    const t = T[h % 7],
      b = BG[(((h >>> 4) % 6) + (h % 7) + 1) % 7],
      o = {
        hair: (fem ? F : M)[(h >>> 7) % 5],
        gl: (h >>> 11) % 5 === 0,
        beard: !fem && (h >>> 14) % 3 === 0,
        wc: T[(h >>> 9) % 7],
      };
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${b}"/><g transform="translate(45 76) scale(.9)"><path d="M-16 6C-40 10-44 30-44 50L46 50C46 24 36 8 14 6C6 12-8 12-16 6Z" fill="${C[t][1]}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>${head(o)}</g></svg>`;
  };
  window.INK = { SC, por, svg, C };
})();
