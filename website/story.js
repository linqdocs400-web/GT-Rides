/* The story: a real 3D street, drawn at pixel size with an ink outline, so it lives in the same world as the game. */
import * as T from './three.js';
const $ = (i) => document.getElementById(i),
  still = GT.still,
  cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
  sm = (a, b, v) => {
    v = cl((v - a) / (b - a));
    return v * v * (3 - 2 * v);
  },
  mix = (a, b, u) => a + (b - a) * u,
  A = PXA,
  vh = () => innerHeight;
/* ---- phone demo ---- */
const s = {
  a: 'kphb',
  b: 'hitec',
  t: 510,
  on: () => {
    who = 0;
    up();
  },
};
let who = 0;
GT.opts($('a'), $('b'), $('t'), s);
function up() {
  const r = L.route(s.a, s.b),
    R = L.rides(s.a, s.b, s.t)
      .filter((d) => !d.bike)
      .slice(0, 4),
    d = R[who] || R[0],
    f = '₹' + L.fare(r.km, 4);
  $('h2').textContent = `${R.length} rides found`;
  $('ls').innerHTML = '';
  R.forEach((q, i) => {
    const b = document.createElement('button');
    b.className = 'rw';
    b.append(GT.face(q.name));
    b.insertAdjacentHTML('beforeend', `<span><b>${q.name}</b>${L.clock(q.t)}</span><b>${f}</b>`);
    b.onclick = () => {
      who = i;
      up();
      go(9.35);
    };
    $('ls').append(b);
  });
  $('pf').replaceChildren(GT.face(d.name));
  $('h3').textContent = `${d.name} is here`;
  $('p3').textContent = `${d.car}, ${d.trips} shared rides`;
  $('pr').textContent = f;
  $('p4').textContent = `${L.name(s.a)} to ${L.name(s.b)}. Alone it was ₹${L.total(r.km)}.`;
}
up();
const go = (n) => scrollTo({ top: n * vh(), behavior: still ? 'auto' : 'smooth' });
document.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => go(+b.dataset.go)));
$('g_rl').onclick = () => GT.go('rides.html');
/* ---- questions the riders ask ---- */
const QA = [
  [
    'Meera',
    'Who am I getting in with?',
    'Someone checked.',
    'Phone and ID are verified, and drivers show their licence and vehicle papers. You see the name and past rides first.',
  ],
  [
    'Imran',
    'Will the driver overcharge me?',
    'Never.',
    'The fare comes from the distance. The driver pays a share too, and cannot add a rupee on top.',
  ],
  [
    'Sneha',
    'Can I ride only with women?',
    'Yes.',
    'A woman driver can mark a ride women only. Only verified women can see it or ask for a seat.',
  ],
  [
    'Teja',
    'And if something feels wrong?',
    'One tap.',
    'SOS stays on the ride screen. It sends your ride, vehicle and location to your contact and our safety desk.',
  ],
];
let qi = -1;
/* ---- scene ---- */
const cv = $('c'),
  g = new T.WebGLRenderer({ canvas: cv, antialias: false });
g.autoClear = false;
const sc = new T.Scene();
sc.fog = new T.Fog(0xffd0a0, 30, 125);
const cam = new T.PerspectiveCamera(40, 1, 0.3, 260);
const lin = (c) => new T.Color(c),
  B = (c, o = {}) => new T.MeshBasicMaterial({ color: lin(c), ...o }),
  La = (c, o = {}) => new T.MeshLambertMaterial({ color: lin(c), ...o });
sc.add(new T.HemisphereLight(0xffffff, 0x9d8fb8, 2.3));
const sun = new T.DirectionalLight(0xffffff, 1.5);
sun.position.set(-8, 14, 10);
sc.add(sun);
const flat = (w, d, m, x, y, z = -40) => {
  const q = new T.Mesh(new T.PlaneGeometry(w, d), m);
  q.rotation.x = -Math.PI / 2;
  q.position.set(x, y, z);
  sc.add(q);
  return q;
};
flat(400, 260, B('#f7d794'), 0, -0.04);
flat(17.4, 260, B('#fff1cf'), 0, -0.02);
flat(15, 260, B('#6f7dab'), 0, 0);
for (const x of [-7.5, 7.5]) flat(0.3, 260, B('#4a557e'), x, 0.01);
const M4 = new T.Matrix4(),
  V = (a, b, c) => new T.Vector3(a, b, c),
  QI = new T.Quaternion(),
  inst = (ge, m, n) => {
    const q = new T.InstancedMesh(ge, m, n);
    q.frustumCulled = false;
    sc.add(q);
    return q;
  };
const dg = new T.PlaneGeometry(0.26, 2.6);
dg.rotateX(-Math.PI / 2);
const dash = inst(dg, B('#ffe98a'), 81),
  sg = new T.PlaneGeometry(1, 0.5);
sg.rotateX(-Math.PI / 2);
const spk = inst(sg, B('#e3b268'), 160);
/* sprites from the game stand up as cardboard in the 3D street; their windows light up at night */
const uN = { value: 1 },
  stand = (cv, n, k, sw) => {
    const t = new T.CanvasTexture(cv);
    t.magFilter = t.minFilter = T.NearestFilter;
    t.generateMipmaps = false;
    t.colorSpace = T.SRGBColorSpace;
    const m = new T.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: T.DoubleSide });
    m.onBeforeCompile = (q) => {
      q.uniforms.uN = uN;
      q.fragmentShader =
        'uniform float uN;\n' +
        q.fragmentShader.replace(
          '#include <map_fragment>',
          '#include <map_fragment>\nvec3 kk=diffuseColor.rgb;if(kk.b>.6&&kk.b>kk.r+.14&&kk.g>.5)diffuseColor.rgb=mix(kk,vec3(3.4,2.1,.7),uN);',
        );
    };
    const ge = new T.PlaneGeometry(cv.width * k, cv.height * k);
    ge.translate(0, (cv.height * k) / 2, 0);
    const q = inst(ge, m, n);
    q.userData.p = [];
    return q;
  };
const rows = [],
  add = (cvs, k, n, f) =>
    cvs.forEach((c, j) => {
      const q = stand(c, n, k);
      for (let i = 0; i < n; i++) q.userData.p.push(f(i * cvs.length + j, n * cvs.length));
      rows.push(q);
    });
let sd = 11;
const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
add([A.gul, A.neem, A.bou], 0.155, 14, (i, n) => [(i % 2 ? 1 : -1) * (9.7 + R() * 0.5), (i / n) * 150]);
add(A.HS, 0.17, 9, (i, n) => [(i % 2 ? 17.5 : -15.5) + (R() - 0.5) * 2, (i / n) * 150 + R()]);
add(A.TW, 0.24, 7, (i, n) => [(i % 2 ? 1 : -1) * (27 + R() * 13), (i / n) * 150]);
add([A.neem, A.gul], 0.2, 9, (i, n) => [(i % 2 ? 1 : -1) * (21 + R() * 3), (i / n) * 150 + 2]);
const chm = stand(A.char, 1, 0.52);
chm.userData.fix = 1;
chm.material.fog = false;
/* metro line on the right */
const vi = new T.Group();
sc.add(vi);
const bx = (w, h, d, c, x, y, z, p = vi) => {
  const q = new T.Mesh(new T.BoxGeometry(w, h, d), La(c));
  q.position.set(x, y, z);
  p.add(q);
  return q;
};
bx(2.6, 0.8, 300, '#e4e7f2', 12.6, 6.9, -60);
const pier = inst(new T.BoxGeometry(0.9, 6.6, 0.9), La('#c9cde0'), 14),
  tr = new T.Group();
sc.add(tr);
for (let i = 0; i < 3; i++) {
  bx(2.1, 2.3, 8.6, '#f4f6ff', 12.6, 8.6, i * 9, tr);
  bx(2.16, 0.4, 8.62, '#e8473a', 12.6, 7.9, i * 9, tr);
  bx(2.18, 0.8, 7.6, '#4b6ea8', 12.6, 9, i * 9, tr);
}
/* hatchbacks */
const shp = (p) => {
    const q = new T.Shape();
    p.forEach((a, i) => (i ? q.lineTo(...a) : q.moveTo(...a)));
    return q;
  },
  ex = (p, d) => {
    const e = new T.ExtrudeGeometry(shp(p), { depth: d, bevelEnabled: false });
    e.translate(0, 0, -d / 2);
    e.rotateY(-Math.PI / 2);
    return e;
  },
  gb = ex(
    [
      [-1.95, 0.36],
      [-1.95, 0.92],
      [-1.6, 1.06],
      [0.74, 1.06],
      [1.8, 0.92],
      [1.98, 0.66],
      [1.98, 0.36],
    ],
    1.72,
  ),
  gc = ex(
    [
      [-1.72, 1.06],
      [-1.44, 1.62],
      [0.1, 1.62],
      [0.98, 1.06],
    ],
    1.42,
  ),
  gr = ex(
    [
      [-1.5, 1.6],
      [-1.4, 1.72],
      [0.02, 1.72],
      [0.16, 1.6],
    ],
    1.46,
  ),
  gw = new T.CylinderGeometry(0.37, 0.37, 0.26, 10);
gw.rotateZ(Math.PI / 2);
const gh = new T.BoxGeometry(0.46, 0.2, 0.08),
  HL = new T.MeshBasicMaterial({ color: 0xffffff }),
  TL = B('#ff4a3a'),
  RUB = B('#23233c'),
  GL = La('#8fd8f2'),
  HUB = B('#d7dbea');
const gk = document.createElement('canvas');
gk.width = gk.height = 64;
const kx = gk.getContext('2d'),
  kg = kx.createRadialGradient(32, 32, 0, 32, 32, 32);
kg.addColorStop(0, '#fff');
kg.addColorStop(0.3, '#ffe49a88');
kg.addColorStop(1, '#ffd06000');
kx.fillStyle = kg;
kx.fillRect(0, 0, 64, 64);
const gm = new T.SpriteMaterial({
    map: new T.CanvasTexture(gk),
    blending: T.AdditiveBlending,
    depthWrite: false,
    transparent: true,
    fog: false,
  }),
  bc = document.createElement('canvas');
bc.width = 32;
bc.height = 64;
const qx = bc.getContext('2d'),
  qg = qx.createLinearGradient(0, 0, 0, 64);
qg.addColorStop(0, '#ffe6a8');
qg.addColorStop(1, '#ffe6a800');
qx.fillStyle = qg;
qx.beginPath();
qx.moveTo(11, 0);
qx.lineTo(21, 0);
qx.lineTo(32, 64);
qx.lineTo(0, 64);
qx.fill();
const bm = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(bc),
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    fog: false,
  }),
  bg = new T.PlaneGeometry(2.8, 8);
bg.rotateX(-Math.PI / 2);
const shm = new T.MeshBasicMaterial({ color: lin('#2b2b4a'), transparent: true, opacity: 0.32, depthWrite: false }),
  shg = new T.PlaneGeometry(2.3, 4.3);
shg.rotateX(-Math.PI / 2);
const LN = [-5.6, -1.9, 1.9, 5.6],
  GR = ['#fff6e2', '#ffcf3d', '#e8685a', '#56b8a4', '#c9cde0', '#f2b33d', '#8a6fe0', '#dfe6ee'],
  KEEP = [5, 2, 8],
  LX = [-1.9, 1.9, -1.9],
  LZ = [4, -4, -12],
  cars = [],
  men = [];
for (let i = 0; i < 12; i++) {
  const o = new T.Group(),
    body = La(GR[i % 8]),
    ad = (ge, m, x = 0, y = 0, z = 0) => {
      const q = new T.Mesh(ge, m);
      q.position.set(x, y, z);
      o.add(q);
      return q;
    };
  ad(gb, body);
  ad(gc, GL);
  ad(gr, body);
  ad(shg, shm, 0.25, 0.03, 0);
  for (const x of [-0.82, 0.82])
    for (const z of [-1.2, 1.2]) {
      ad(gw, RUB, x, 0.37, z);
      const h = ad(new T.BoxGeometry(0.3, 0.3, 0.3), HUB, x, 0.37, z);
    }
  for (const x of [-0.56, 0.56]) {
    ad(gh, HL, x, 0.76, 1.99);
    ad(gh, TL, x, 0.8, -1.97);
    const q = new T.Sprite(gm);
    q.position.set(x, 0.78, 2.2);
    q.scale.set(2.1, 2.1, 1);
    o.add(q);
  }
  ad(bg, bm, 0, 0.05, 6.1);
  o.userData = {
    x: LN[i % 4] + (R() - 0.5) * 0.4,
    z: 6.4 - Math.floor(i / 4) * 8 - ((i % 4) % 2) * 2.6 - R() * 1.2,
    body,
    c0: body.color.clone(),
    k: KEEP.indexOf(i),
    w: R() * 7,
  };
  sc.add(o);
  cars.push(o);
}
const NM = ['Kavya', 'Rahul', 'Meera', 'Imran', 'Teja', 'Farah', 'Vikram', 'Divya', 'Nikhil', 'Asma', 'Joel', 'Pooja'];
NM.forEach((n, i) => {
  const w = GT.who(n);
  w.cl = ['#f279b2', '#56b8a4', '#ffcf3d', '#e8685a', '#fff6e2', '#8a6fe0'][(i * 5 + ((i / 4) | 0)) % 6];
  const q = stand(A.man(w), 1, 0.09);
  q.userData.fix = 1;
  men.push({ q, car: i, to: 0, seat: 0 });
});
{
  let n = [1, 1, 1],
    j = 0;
  for (const m of men) {
    const k = KEEP.indexOf(m.car);
    if (k >= 0) m.to = k;
    else {
      m.to = j++ % 3;
      m.seat = n[m.to]++;
    }
  }
}
/* ---- pixel pass: outline, few colours, stepped sky, one sun ---- */
let RT;
const U = {
  tD: { value: null },
  tC: { value: null },
  px: { value: new T.Vector2() },
  nf: { value: new T.Vector2(0.3, 260) },
  tint: { value: lin('#fff') },
  s0: { value: lin('#fff') },
  s1: { value: lin('#fff') },
  sun: { value: new T.Vector2(0.5, 0.6) },
  sr: { value: 0.1 },
  sc: { value: lin('#ffd35c') },
  ink: { value: lin('#2b2b4a') },
  hz: { value: 0.5 },
};
const post = new T.Mesh(
  new T.PlaneGeometry(2, 2),
  new T.ShaderMaterial({
    uniforms: U,
    depthTest: false,
    depthWrite: false,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 v;uniform sampler2D tC,tD;uniform vec2 px,nf,sun;uniform vec3 tint,s0,s1,sc,ink;uniform float sr,hz;
float D(vec2 o){return texture2D(tD,v+o*px).r;}float Z(float d){return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
float by(vec2 p){vec2 q=floor(mod(p,4.));vec2 a=mod(q,2.),b=floor(q/2.);float x=mod(a.x+a.y,2.)*2.+a.y,y=mod(b.x+b.y,2.)*2.+b.y;return(x*4.+y+.5)/16.-.5;}
void main(){vec2 fp=floor(v/px);float d=D(vec2(0.)),b=by(fp);vec3 c;if(d>.99995){float t=clamp((v.y-hz)/(1.-hz),0.,1.);t=clamp(floor(t*9.+b*.9+.5)/9.,0.,1.);c=mix(s1,s0,t);vec2 q=(floor(v/px)-floor(sun/px))*px;q.x*=px.y/px.x;if(length(q)<sr)c=sc;}
else{c=texture2D(tC,v).rgb*tint;float z=Z(d),l=0.;vec2 e[2];e[0]=vec2(1.,0.);e[1]=vec2(0.,1.);for(int i=0;i<2;i++){float a=D(e[i]),k=D(-e[i]);l=max(l,a+k-2.*d);}float dz=l*z*z/nf.x;if(dz>.45&&z<70.)c=mix(c,ink*mix(vec3(.35),vec3(1.),tint.g),.92*(1.-smoothstep(40.,70.,z)));}
c=pow(clamp(c,0.,1.),vec3(1./2.2));c=floor(c*18.+b*.8+.5)/18.;gl_FragColor=vec4(c,1.);}`,
  }),
);
const ps = new T.Scene();
ps.add(post);
const pc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
let PXS = 4,
  W,
  H;
const size = () => {
  W = innerWidth;
  H = innerHeight;
  PXS = Math.max(2, Math.round(Math.min(W / (W < 700 ? 170 : 340), H / 190)));
  const w = Math.ceil(W / PXS),
    h = Math.ceil(H / PXS);
  g.setPixelRatio(1);
  g.setSize(w, h, false);
  cv.style.width = w * PXS + 'px';
  cv.style.height = h * PXS + 'px';
  RT && RT.dispose();
  RT = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter });
  RT.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType);
  U.tC.value = RT.texture;
  U.tD.value = RT.depthTexture;
  U.px.value.set(1 / w, 1 / h);
  cam.aspect = w / h;
  cam.fov = W < 760 ? 52 : 40;
  cam.updateProjectionMatrix();
};
size();
addEventListener('resize', size);
/* ---- camera and light over the story ---- */
const K = [
    [0, [0, 1.5, 19], [0, 3.4, 0]],
    [1, [-1.4, 2.6, 20], [0, 3.2, 0]],
    [2, [-7, 5.8, 20], [3, 1.6, -3]],
    [2.8, [-9, 11, 20], [2.6, 0.6, -5]],
    [3.9, [-8, 9, 19], [3, 1, -5]],
    [4.7, [-0.2, 46, 2], [0, 0, -3]],
    [6.9, [-0.2, 46, 2], [0, 0, -3]],
    [7.7, [-6.6, 3, 13], [2, 3, -3]],
    [10.9, [-9, 3.4, 11], [1, 3.4, -3]],
    [11.8, [0, 4.2, 21], [0, 5.4, -20]],
    [15, [0, 2.2, 14], [0, 7, -20]],
  ],
  KP = K.map(([a, p, l], i) => [
    a,
    i < 5 ? [p[0] * 0.7, p[1] * 1.25, p[2] * 1.32] : i < 7 ? p : [p[0] * 0.6, p[1] * 1.1, p[2] * 1.25],
    i === 7 || i === 8 ? [l[0], 7.5, l[2]] : i === 0 ? [0, 9.4, 0] : l,
  ]);
const camAt = (S) => {
  const k = W < 760 ? KP : K;
  let i = 0;
  while (i < k.length - 2 && k[i + 1][0] < S) i++;
  const u = sm(k[i][0], k[i + 1][0], S);
  return [1, 2].map((j) => k[i][j].map((v, n) => mix(v, k[i + 1][j][n], u)));
};
const C = [
    [0, '#10163f', '#6a4a8e', '#5f5c9c', '#ffb35c'],
    [1.2, '#2c2f74', '#e8735f', '#7d74b8', '#ffc25c'],
    [2.4, '#6f8fd8', '#ffb67a', '#d9b3b6', '#ffe07a'],
    [3.7, '#6fc0f0', '#ffe9bd', '#ffffff', '#fff2a8'],
    [15, '#6fc0f0', '#ffe9bd', '#ffffff', '#fff2a8'],
  ],
  c1 = lin('#fff'),
  c2 = lin('#fff'),
  col = (S, j, t) => {
    let i = 0;
    while (i < C.length - 2 && C[i + 1][0] < S) i++;
    t.copy(c1.set(C[i][j])).lerp(c2.set(C[i + 1][j]), cl((S - C[i][0]) / (C[i + 1][0] - C[i][0])));
  };
const vis = (e, S, a, b, c, d, y = 40) => {
  const i = sm(a, b, S),
    o = sm(c, d, S);
  e.style.opacity = i * (1 - o) > 0.5 ? 1 : i * (1 - o) * 2;
  e.style.transform = `translateY(${Math.round(((1 - i) * y - o * y) / PXS) * PXS}px)`;
  e.style.visibility = i * (1 - o) > 0.01 ? 'visible' : 'hidden';
};
let Q = scrollY / vh(),
  z = 0,
  t0 = 0;
const GM = $('game'),
  flow = $('flow'),
  scr = [...document.querySelectorAll('.sc')],
  li = [...$('steps').children],
  BL = lin('#2f7df6'),
  tmp = V(0, 0, 0),
  sunp = V(0, 0, 0);
function frame(t) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (t - t0) / 1000);
  t0 = t;
  const to = scrollY / vh();
  Q += (to - Q) * (still ? 1 : Math.min(1, dt * 7));
  if (Math.abs(to - Q) < 0.0004) Q = to;
  const S = Q,
    ft = flow.getBoundingClientRect().top,
    m = cl((S - 2.45) / 1.3);
  const u1 = sm(0.06, 1, S),
    o0 = W < 760 ? 26 : 30;
  $('sh').style.transform = `translateY(${Math.round(-mix((o0 / 100) * H, H * 1.1, u1) / PXS) * PXS}px)`;
  $('sh').style.visibility = S > 1.05 ? 'hidden' : 'visible';
  vis($('A1'), S, 1, 1.3, 2.1, 2.4);
  vis($('A2'), S, 2.5, 2.8, 3.85, 4.05);
  vis($('st'), S, 1.1, 1.4, 3.85, 4.05, 20);
  const q = sm(0.45, 0.85, m);
  $('s1').textContent = Math.round(mix(12, 3, q));
  $('s3').textContent = Math.round(mix(36, 0, q));
  $('s4').textContent = '₹' + Math.round(mix(56, 14, q));
  const ga = cl(Math.floor(Math.min((S - 4.35) / 0.4, (7.05 - S) / 0.4) * 5 + 0.001) / 5);
  GM.style.opacity = ga;
  GM.style.visibility = ga > 0 ? 'visible' : 'hidden';
  GM.style.pointerEvents = ga > 0.7 ? 'auto' : 'none';
  window.__gameOn = ga > 0;
  vis($('A3'), S, 7.15, 7.5, 10.9, 11.2);
  const pi = sm(7.1, 7.6, S) * (1 - sm(10.9, 11.2, S)),
    P = $('ph'),
    fit = Math.min(1, (H - (W < 760 ? 250 : 120)) / 600);
  P.style.visibility = pi > 0.01 ? 'visible' : 'hidden';
  P.style.opacity = pi > 0.4 ? 1 : pi * 2.5;
  P.style.transform = `translateY(${Math.round(((1 - pi) * 300) / PXS) * PXS}px) scale(${fit})`;
  const n = cl(Math.floor((S - 7.45) / 0.85), 0, 3);
  scr.forEach((e, i) => e.classList.toggle('on', i === n));
  li.forEach((e, i) => e.classList.toggle('on', i === n));
  vis($('A4'), S, 11.4, 11.7, 98, 99);
  const k = cl(Math.floor((S - 11.6) / 0.8), 0, 3);
  if (k !== qi) {
    qi = k;
    const [a, b, c, d] = QA[k];
    $('qf').replaceChildren(GT.face(a));
    $('qn').textContent = a;
    $('qq').textContent = b;
    $('qa').textContent = c;
    $('qd').textContent = d;
    $('A4').dataset.k = k;
  }
  if (ga >= 1 || ft <= 70) return;
  /* light */ U.hz.value = 0.5;
  col(S, 1, U.s0.value);
  col(S, 2, U.s1.value);
  col(S, 3, U.tint.value);
  col(S, 4, U.sc.value);
  sc.fog.color.copy(U.s1.value);
  const nt = 1 - sm(1.3, 3, S);
  uN.value = nt;
  sc.fog.near = mix(40, 26, nt);
  const ti = U.tint.value;
  sc.fog.color.r /= ti.r;
  sc.fog.color.g /= ti.g;
  sc.fog.color.b /= ti.b;
  HL.color.setRGB(mix(1, 5, nt), mix(0.95, 4, nt), mix(0.7, 2.4, nt));
  gm.color.setScalar(nt * 2.4);
  bm.color.setScalar(nt * 1.5);
  z += dt * (still ? 0 : mix(2.4, 10, sm(0.6, 1, m)));
  const [cp, lk] = camAt(S);
  cam.position.set(...cp);
  cam.lookAt(...lk);
  cam.updateMatrixWorld();
  for (let i = 0; i < 81; i++) {
    M4.makeTranslation([-3.75, 0, 3.75][i % 3], 0.02, 26 - ((Math.floor(i / 3) * 5 + 500 - (z % 5)) % 135));
    dash.setMatrixAt(i, M4);
  }
  dash.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < 160; i++) {
    const x = (i % 2 ? 1 : -1) * (10 + ((i * 7.3) % 30)),
      Z = ((i * 13.7 + z) % 150) - 125;
    M4.makeTranslation(x, -0.03, Z);
    spk.setMatrixAt(i, M4);
  }
  spk.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < 14; i++) {
    M4.makeTranslation(12.6, 3.3, ((i * 11 + z) % 154) - 128);
    pier.setMatrixAt(i, M4);
  }
  pier.instanceMatrix.needsUpdate = true;
  for (const w of rows) {
    w.userData.p.forEach((p, i) => {
      const Z = ((p[1] + z) % 150) - 126;
      M4.compose(tmp.set(p[0], 0, Z), cam.quaternion, ONE);
      w.setMatrixAt(i, M4);
    });
    w.instanceMatrix.needsUpdate = true;
  }
  M4.compose(tmp.set(0, 0, -96), cam.quaternion, ONE);
  chm.setMatrixAt(0, M4);
  chm.instanceMatrix.needsUpdate = true;
  tr.position.z = ((t * 0.011) % 260) - 190;
  cars.forEach((o, i) => {
    const w = o.userData,
      bob = still ? 0 : Math.sin(t * 0.0007 + w.w) * 0.35 * (1 - m);
    if (w.k >= 0) {
      const e = sm(0.62, 1, m);
      o.position.set(mix(w.x, LX[w.k], e), 0, mix(w.z, LZ[w.k], e) + bob);
      w.body.color.copy(w.c0).lerp(BL, sm(0.42, 0.66, m));
    } else {
      const e = sm(0.5 + (i % 5) * 0.05, 0.76 + (i % 5) * 0.05, m),
        k = 1 - e || 0.001;
      o.position.set(w.x, -e * 0.4, w.z + bob);
      o.scale.set(k, k, k);
      o.visible = e < 0.995;
    }
  });
  men.forEach((p, i) => {
    const h = cars[KEEP[p.to]].position,
      own = cars[p.car].position,
      mv = !KEEP.includes(p.car),
      e = sm(0.08 + (i % 6) * 0.035, 0.4 + (i % 6) * 0.035, m),
      sx = [-0.62, 0.62, -0.62, 0.62][p.seat],
      sz = [0.35, 0.35, -0.95, -0.95][p.seat],
      up = sm(1, 1.4, S),
      y = 1.66 + Math.sin(Math.PI * e) * (mv ? 3.6 : 0) + (still ? 0 : Math.max(0, Math.sin(t * 0.005 + i * 2)) * 0.12);
    M4.compose(
      tmp.set(mix(own.x, h.x + sx * sm(0.3, 0.6, m), e), y, mix(own.z - 0.6, h.z - 0.6 + sz, e)),
      cam.quaternion,
      V(up || 0.001, up || 0.001, up || 0.001),
    );
    p.q.setMatrixAt(0, M4);
    p.q.instanceMatrix.needsUpdate = true;
  });
  sunp.set(0, mix(-4, 46, sm(0.3, 4.4, S)), -200).project(cam);
  U.sun.value.set(sunp.x * 0.5 + 0.5, sunp.y * 0.5 + 0.5);
  U.sr.value = W < 760 ? 0.17 : 0.27;
  tmp.set(cam.position.x + (lk[0] - cp[0]) * 20, 0, -250).project(cam);
  U.hz.value = cl(tmp.y * 0.5 + 0.5, 0, 0.95);
  g.setRenderTarget(RT);
  g.setClearColor(0, 1);
  g.clear();
  g.render(sc, cam);
  g.setRenderTarget(null);
  g.render(ps, pc);
}
const ONE = V(1, 1, 1);
requestAnimationFrame(frame);
