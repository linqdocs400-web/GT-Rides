const test = require('node:test'),
  assert = require('node:assert'),
  fs = require('fs'),
  path = require('path');
const L = require('../app/engine.js'),
  data = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/routes.json')));
const P = Object.fromEntries(data.places.map((p) => [p.id, [p.lon, p.lat]]));
const road = (a, b) => {
  const k = data.routes[`${a}-${b}`],
    r = k || data.routes[`${b}-${a}`],
    c = L.decode(r[0]);
  return { line: L.line(k ? c : c.reverse()), durationS: r[2] };
};
const ride = (o = {}) => ({
  id: 'x',
  driver: 'd',
  status: 'open',
  seatsLeft: 3,
  time: 510,
  trust: 90,
  vehicle: { type: 'petrol' },
  ...road('kphb', 'findist'),
  ...o,
});
const need = (o = {}) => ({
  line: road('kphb', 'findist').line,
  from: P.kphb,
  to: P.findist,
  time: 510,
  tolerance: 2000,
  ...o,
});
const me = { id: 'r', verified: true, gender: 'm' },
  her = { id: 'h', verified: true, gender: 'f' };
const at = (s) => ({ state: s });

test('decoded road length agrees with the router within 2%', () => {
  for (const k in data.routes) {
    const l = L.line(L.decode(data.routes[k][0])).len;
    assert.ok(Math.abs(l - data.routes[k][1]) / data.routes[k][1] < 0.02, k);
  }
});
test('weights add to 100', () =>
  assert.equal(
    Object.values(L.WEIGHTS).reduce((a, b) => a + b),
    100,
  ));
test('same road, same time scores high and never above 100', () => {
  const m = L.match(ride(), me, need());
  assert.ok(m.ok && m.score >= 95 && m.score <= 100, m.score);
});
test('opposite direction is not a match', () =>
  assert.equal(L.match(ride(), me, need({ from: P.findist, to: P.kphb })).ok, false));
test('far pickup is not a match', () => assert.equal(L.match(ride(), me, need({ from: P.uppal })).why, 'too_far'));
test('a full ride is filtered, not scored low', () =>
  assert.equal(L.match(ride({ seatsLeft: 0 }), me, need()).why, 'no_seats'));
test('unverified rider sees no rides', () =>
  assert.equal(L.match(ride(), { ...me, verified: false }, need()).why, 'not_verified'));
test('women-only blocks men and unverified women, allows verified women', () => {
  const w = ride({ womenOnly: true });
  assert.equal(L.match(w, me, need()).why, 'women_only');
  assert.equal(L.match(w, { ...her, verified: false }, need()).ok, false);
  assert.ok(L.match(w, her, need()).ok);
});
test('one rider, full route: half each', () => {
  const s = L.split(10000, 900, [{ id: 'a', from: 0, to: 10000 }]);
  assert.deepEqual([s.total, s.shares.a, s.driver], [9000, 4500, 4500]);
});
test('riders pay only for their own stretch', () => {
  const s = L.split(10000, 900, [
    { id: 'a', from: 0, to: 10000 },
    { id: 'b', from: 5000, to: 10000 },
  ]);
  assert.equal(s.shares.a, 2250 + 1500);
  assert.equal(s.shares.b, 1500);
  assert.equal(s.driver, 2250 + 1500);
});
test('driver never profits, over 2,000 random trips', () => {
  for (let i = 0; i < 2000; i++) {
    const len = 2000 + Math.random() * 30000,
      rs = Array.from({ length: 1 + (i % 4) }, (_, k) => {
        const a = Math.random() * len * 0.8;
        return { id: 'p' + k, from: a, to: a + Math.random() * (len - a) };
      });
    const s = L.split(len, Object.values(L.RATES)[i % 5], rs),
      got = Object.values(s.shares).reduce((a, b) => a + b, 0);
    assert.ok(got < s.total && s.driver >= s.total / (rs.length + 1) - 5);
    assert.equal(got + s.driver, s.total);
    assert.ok(Object.values(s.shares).every(Number.isInteger));
  }
});
test('contribution cannot be pushed above the fair share', () => {
  assert.equal(L.contribution(4500, 250), 4500);
  assert.equal(L.contribution(4500, -5), 0);
  assert.equal(L.contribution(4500, 50), 2250);
  assert.throws(() => L.contribution(4500, 'x'));
});
test('last seat cannot be sold twice', () => {
  const r = ride({ seatsLeft: 1 }),
    a = at('pending'),
    b = at('pending');
  L.accept(r, a);
  assert.throws(() => L.accept(r, b), /No seats/);
  assert.equal(r.seatsLeft, 0);
  assert.equal(b.state, 'pending');
});
test('cancelling returns the seat and records who', () => {
  const r = ride({ seatsLeft: 1 }),
    a = at('pending');
  L.accept(r, a);
  L.cancel(r, a, 'r', 'Plans changed');
  assert.equal(r.seatsLeft, 1);
  assert.equal(a.state, 'cancelled_by_passenger');
});
test('rider cannot accept their own request, or skip steps', () => {
  assert.throws(() => L.move(at('pending'), 'accepted', 'r'));
  assert.throws(() => L.move(at('pending'), 'completed', 's'));
  assert.throws(() => L.move(at('completed'), 'in_progress', 's'));
});
test('ride cannot start or finish without both confirmations', () => {
  const b = { state: 'confirmed', pickup: L.newCode(), drop: L.newCode() };
  assert.throws(() => L.move(b, 'in_progress', 's'));
  L.enterCode(b.pickup, b.pickup.code);
  assert.throws(() => L.move(b, 'in_progress', 's'));
  L.agree(b.pickup);
  L.move(b, 'in_progress', 's');
  assert.throws(() => L.move(b, 'completed', 's'));
});
test('codes are single use, expire, and lock after 5 wrong tries', () => {
  const c = L.newCode(() => 0.5, 0);
  assert.ok(L.enterCode(c, c.code, 1).ok);
  assert.equal(L.enterCode(c, c.code, 2).why, 'used');
  const e = L.newCode(() => 0.5, 0);
  assert.equal(L.enterCode(e, e.code, 11 * 60000).why, 'expired');
  const w = L.newCode(() => 0.5, 0);
  for (let i = 0; i < 5; i++) L.enterCode(w, '0000', 1);
  assert.equal(L.enterCode(w, w.code, 1).why, 'locked');
});
test('two free connections, then a plan with 10 requests', () => {
  assert.ok(L.allowance({ connections: 1 }).ok);
  assert.equal(L.allowance({ connections: 2 }).ok, false);
  assert.ok(L.allowance({ plan: 'six', requestsLeft: 10 }).ok);
  assert.equal(L.allowance({ plan: 'six', requestsLeft: 0 }).ok, false);
});
test('weekday schedule makes separate rides and skips weekends', () => {
  const x = L.instances({ id: 's', days: [1, 2, 3, 4, 5], time: 510 }, new Date(2026, 11, 25), 5);
  assert.equal(new Set(x.map((i) => i.id)).size, 5);
  assert.ok(x.every((i) => ![0, 6].includes(new Date(i.day).getDay())));
  assert.equal(L.instances({ id: 's', days: [1], paused: true }, new Date(), 5).length, 0);
});
test('clock and money read well', () => {
  assert.equal(L.clock(510), '8:30 AM');
  assert.equal(L.clock(0), '12:00 AM');
  assert.equal(L.rupees(19900), '₹199');
  assert.equal(L.rupees(4550), '₹45.50');
});
