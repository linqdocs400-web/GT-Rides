/* GoTogetherRides ride engine. Pure rules, no screen code, so it can move to Supabase Edge Functions as it is.
   Covers matching, cost sharing, booking states, pickup codes, plans, trust score and CO2.
   Money is always whole paise. */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.LinQ = make();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------- geometry ---------- */
  const R = 6371000,
    rad = Math.PI / 180;
  function decode(s) {
    const out = [];
    let i = 0,
      lat = 0,
      lon = 0;
    while (i < s.length) {
      for (const k of [0, 1]) {
        let b,
          shift = 0,
          v = 0;
        do {
          b = s.charCodeAt(i++) - 63;
          v |= (b & 31) << shift;
          shift += 5;
        } while (b >= 32);
        const d = v & 1 ? ~(v >> 1) : v >> 1;
        if (k) lon += d;
        else lat += d;
      }
      out.push([lon / 1e5, lat / 1e5]);
    }
    return out;
  }
  function dist(a, b) {
    const x = (b[0] - a[0]) * rad * Math.cos(((a[1] + b[1]) / 2) * rad),
      y = (b[1] - a[1]) * rad;
    return Math.sqrt(x * x + y * y) * R;
  }
  function line(coords) {
    const cum = [0];
    for (let i = 1; i < coords.length; i++) cum.push(cum[i - 1] + dist(coords[i - 1], coords[i]));
    return { coords, cum, len: cum[cum.length - 1] };
  }
  /** Closest point on a line: metres away, metres along, coordinate. */
  function nearest(ln, p) {
    const c = ln.coords,
      k = Math.cos(p[1] * rad);
    let best = { d: Infinity, at: 0, pt: c[0] };
    for (let i = 1; i < c.length; i++) {
      const ax = (c[i - 1][0] - p[0]) * k,
        ay = c[i - 1][1] - p[1],
        bx = (c[i][0] - p[0]) * k,
        by = c[i][1] - p[1];
      const dx = bx - ax,
        dy = by - ay,
        q = dx * dx + dy * dy,
        t = q ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / q)) : 0;
      const x = ax + dx * t,
        y = ay + dy * t,
        d = Math.sqrt(x * x + y * y) * rad * R;
      if (d < best.d) best = { d, at: ln.cum[i - 1] + (ln.cum[i] - ln.cum[i - 1]) * t, pt: [p[0] + x / k, p[1] + y] };
    }
    return best;
  }
  function pointAt(ln, m) {
    m = Math.max(0, Math.min(ln.len, m));
    let i = 1;
    while (i < ln.cum.length - 1 && ln.cum[i] < m) i++;
    const a = ln.coords[i - 1],
      b = ln.coords[i],
      t = (m - ln.cum[i - 1]) / (ln.cum[i] - ln.cum[i - 1] || 1);
    return {
      pt: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
      bearing: Math.atan2((b[0] - a[0]) * Math.cos(a[1] * rad), b[1] - a[1]) / rad,
    };
  }
  function slice(ln, from, to) {
    const out = [pointAt(ln, from).pt];
    ln.cum.forEach((m, i) => {
      if (m > from && m < to) out.push(ln.coords[i]);
    });
    out.push(pointAt(ln, to).pt);
    return out;
  }
  /** Metres of `a` that run within `gap` metres of `b`. */
  function overlap(a, b, gap = 160) {
    const step = 120;
    let n = 0,
      hit = 0;
    for (let m = 0; m <= a.len; m += step) {
      n++;
      if (nearest(b, pointAt(a, m).pt).d <= gap) hit++;
    }
    return n ? hit / n : 0;
  }

  /* ---------- cost sharing ---------- */
  const RATES = { bike: 308, scooter: 328, petrol: 900, diesel: 650, ev: 250 }; // paise per km, illustrative, set by admin
  const costPerKm = (fuelPaise, kmPerUnit, maintPaise) => Math.round(fuelPaise / kmPerUnit + maintPaise);
  /** riders: [{id, from, to}] in metres along the route. The driver covers the whole route.
      Every stretch is divided by the people inside for that stretch. Rounding always favours riders,
      so the driver can never collect more than the riders' true share. */
  function split(lenM, ratePaise, riders) {
    const cuts = [...new Set([0, lenM, ...riders.flatMap((r) => [r.from, r.to])])]
      .filter((m) => m >= 0 && m <= lenM)
      .sort((a, b) => a - b);
    const due = Object.fromEntries(riders.map((r) => [r.id, 0])),
      segments = [];
    let total = 0;
    for (let i = 1; i < cuts.length; i++) {
      const a = cuts[i - 1],
        b = cuts[i],
        on = riders.filter((r) => r.from <= a && r.to >= b),
        cost = ((b - a) / 1000) * ratePaise,
        each = cost / (on.length + 1);
      on.forEach((r) => {
        due[r.id] += each;
      });
      total += cost;
      segments.push({
        from: a,
        to: b,
        people: on.length + 1,
        cost: Math.round(cost),
        each: Math.floor(each + 1e-6),
        on: on.map((r) => r.id),
      });
    }
    total = Math.round(total);
    const shares = Object.fromEntries(Object.entries(due).map(([k, v]) => [k, Math.floor(v + 1e-6)]));
    const collected = Object.values(shares).reduce((s, v) => s + v, 0);
    return { total, segments, shares, driver: total - collected };
  }
  /** Contribution slider: 0 to 100 percent of the fair share, never above it. */
  function contribution(sharePaise, percent = 100) {
    const p = Number(percent);
    if (!Number.isFinite(p)) throw new Error('Contribution must be a number');
    return Math.min(sharePaise, Math.floor((sharePaise * Math.max(0, Math.min(100, p))) / 100));
  }

  /* ---------- matching ---------- */
  const WEIGHTS = { overlap: 30, pickup: 15, drop: 15, time: 15, detour: 10, vehicle: 5, prefs: 5, trust: 5 };
  const LABELS = {
    overlap: 'Route overlap',
    pickup: 'Pickup distance',
    drop: 'Drop distance',
    time: 'Departure time',
    detour: 'Driver detour',
    vehicle: 'Vehicle',
    prefs: 'Preferences',
    trust: 'Trust',
  };
  const clamp = (v) => Math.max(0, Math.min(1, v));
  /** Hard rules first. Returns a reason to hide the ride, or null. */
  function blocked(ride, rider, need) {
    if (ride.driver === rider.id) return 'own_ride';
    if (ride.status !== 'open') return 'not_open';
    if (ride.seatsLeft < (need.seats || 1)) return 'no_seats';
    if (!rider.verified) return 'not_verified';
    if (ride.womenOnly && !(rider.gender === 'f' && rider.verified)) return 'women_only';
    if (need.womenOnly && !ride.womenOnly) return 'wants_women_only';
    if (
      need.vehicle &&
      need.vehicle !== 'any' &&
      need.vehicle !== (ride.vehicle.type === 'bike' || ride.vehicle.type === 'scooter' ? 'bike' : 'car')
    )
      return 'vehicle';
    return null;
  }
  /** need: {line, from, to, time (minutes), tolerance (m), womenOnly, vehicle}. ride.line is the driver's road. */
  function match(ride, rider, need) {
    const why = blocked(ride, rider, need);
    if (why) return { ok: false, why };
    const a = nearest(ride.line, need.from),
      b = nearest(ride.line, need.to),
      tol = need.tolerance || 2000;
    if (b.at - a.at < 800) return { ok: false, why: 'wrong_way' };
    if (a.d > tol || b.d > tol) return { ok: false, why: 'too_far' };
    const pace = ride.durationS / ride.line.len,
      pickupTime = ride.time + (a.at * pace) / 60,
      gap = Math.abs(pickupTime - need.time);
    if (gap > 60) return { ok: false, why: 'time' };
    const flex = ride.flexM || 0,
      detour = 2 * (Math.min(flex, a.d) + Math.min(flex, b.d));
    const share = overlap(need.line, ride.line),
      parts = {
        overlap: WEIGHTS.overlap * share,
        pickup: WEIGHTS.pickup * clamp(1 - a.d / tol),
        drop: WEIGHTS.drop * clamp(1 - b.d / tol),
        time: WEIGHTS.time * clamp(1 - gap / 60),
        detour: WEIGHTS.detour * clamp(1 - detour / 4000),
        vehicle: WEIGHTS.vehicle * (need.vehicle === 'any' || !need.vehicle ? 0.8 : 1),
        prefs:
          WEIGHTS.prefs *
          (need.prefs && ride.prefs && need.prefs.length
            ? need.prefs.filter((p) => ride.prefs.includes(p)).length / need.prefs.length
            : 1),
        trust: WEIGHTS.trust * clamp((ride.trust || 0) / 100),
      };
    for (const k in parts) parts[k] = Math.round(parts[k]);
    return {
      ok: true,
      score: Object.values(parts).reduce((s, v) => s + v, 0),
      parts,
      overlap: share,
      pickup: { ...a, walk: Math.max(0, a.d - flex) },
      drop: { ...b, walk: Math.max(0, b.d - flex) },
      pickupTime,
      dropTime: ride.time + (b.at * pace) / 60,
      detour,
      km: (b.at - a.at) / 1000,
    };
  }

  /* ---------- booking states ---------- */
  const FLOW = {
    pending: { accepted: 'd', rejected: 'd', withdrawn: 'r', expired: 's' },
    accepted: { chat_enabled: 's', cancelled_by_passenger: 'r', cancelled_by_driver: 'd' },
    chat_enabled: { confirmed: 'r', cancelled_by_passenger: 'r', cancelled_by_driver: 'd' },
    confirmed: { in_progress: 's', cancelled_by_passenger: 'r', cancelled_by_driver: 'd', no_show: 's' },
    in_progress: { completed: 's', disputed: 'rd' },
    completed: { payment_pending: 's', disputed: 'rd' },
    payment_pending: { payment_failed: 's', disputed: 'rd' },
    payment_failed: { payment_pending: 's' },
    no_show: { disputed: 'rd' },
    disputed: {},
    rejected: {},
    withdrawn: {},
    expired: {},
    cancelled_by_passenger: {},
    cancelled_by_driver: {},
  };
  const HOLDS_SEAT = ['accepted', 'chat_enabled', 'confirmed', 'in_progress'];
  /** who: 'r' rider, 'd' driver, 's' system. Throws on anything the rules do not allow. */
  function move(booking, to, who, now = Date.now()) {
    const next = FLOW[booking.state];
    if (!next || !next[to]) throw new Error(`Cannot go from ${booking.state} to ${to}`);
    if (!next[to].includes(who)) throw new Error(`Not allowed: ${who} cannot set ${to}`);
    if (to === 'in_progress' && !proven(booking.pickup)) throw new Error('Pickup is not confirmed by both people');
    if (to === 'completed' && !proven(booking.drop)) throw new Error('Drop is not confirmed by both people');
    booking.log = booking.log || [];
    booking.log.push({ from: booking.state, to, who, at: now });
    booking.state = to;
    return booking;
  }
  /** Takes a seat and accepts in one step, so the last seat cannot be sold twice. */
  function accept(ride, booking, now) {
    const seats = booking.seats || 1;
    if (ride.seatsLeft < seats) throw new Error('No seats left');
    move(booking, 'accepted', 'd', now);
    ride.seatsLeft -= seats;
    move(booking, 'chat_enabled', 's', now);
    return booking;
  }
  function cancel(ride, booking, who, reason, now) {
    const held = HOLDS_SEAT.includes(booking.state);
    move(
      booking,
      booking.state === 'pending' ? 'withdrawn' : who === 'd' ? 'cancelled_by_driver' : 'cancelled_by_passenger',
      who,
      now,
    );
    booking.reason = reason || '';
    if (held) ride.seatsLeft += booking.seats || 1;
    return booking;
  }

  /* ---------- pickup and drop codes ---------- */
  const TTL = 10 * 60000,
    TRIES = 5;
  function newCode(random = Math.random, now = Date.now()) {
    return {
      code: String(1000 + Math.floor(random() * 9000)),
      made: now,
      tries: 0,
      used: false,
      entered: false,
      agreed: false,
    };
  }
  /** One person types the code the other one reads out. */
  function enterCode(c, typed, now = Date.now()) {
    if (c.used) return { ok: false, why: 'used' };
    if (now - c.made > TTL) return { ok: false, why: 'expired' };
    if (c.tries >= TRIES) return { ok: false, why: 'locked' };
    if (String(typed) !== c.code) {
      c.tries++;
      return { ok: false, why: c.tries >= TRIES ? 'locked' : 'wrong', left: TRIES - c.tries };
    }
    c.used = true;
    c.entered = true;
    return { ok: true };
  }
  /** The other person separately says yes on their own phone. */
  const agree = (c) => {
    c.agreed = true;
    return c;
  };
  const proven = (c) => !!(c && c.entered && c.agreed);

  /* ---------- plans ---------- */
  const PLANS = {
    six: { id: 'six', name: '6 months', paise: 19900, months: 6, requests: 10 },
    year: { id: 'year', name: '1 year', paise: 24900, months: 12, requests: 10 },
  };
  const FREE = 2;
  function allowance(u) {
    if (u.plan) return { kind: 'plan', left: u.requestsLeft, ok: u.requestsLeft > 0 };
    return { kind: 'free', left: Math.max(0, FREE - (u.connections || 0)), ok: (u.connections || 0) < FREE };
  }
  const REFERRALS = [
    { friends: 10, text: '6 months for ₹99' },
    { friends: 19, text: '6 months free' },
  ];

  /* ---------- trust and CO2 ---------- */
  function trust(u) {
    const parts = {
      'Identity verified': u.verified ? 40 : 0,
      'Rides completed': Math.min(25, Math.round((u.rides || 0) / 2)),
      'Both codes confirmed': Math.round(15 * (u.rides ? 1 - (u.missedCodes || 0) / u.rides : 0)),
      Ratings: Math.round(20 * Math.max(0, ((u.rating || 0) - 3) / 2)),
    };
    return {
      score: Object.values(parts).reduce((a, b) => a + b, 0),
      parts,
      max: { 'Identity verified': 40, 'Rides completed': 25, 'Both codes confirmed': 15, Ratings: 20 },
    };
  }
  const CO2_KG_PER_KM = 0.12; // assumption: each rider would have driven a small petrol car alone
  const co2 = (km) => km * CO2_KG_PER_KM;

  /* ---------- repeating rides ---------- */
  /** days: [0..6], Sunday first. One separate ride per date. */
  function instances(schedule, start, count) {
    const out = [],
      d = new Date(start);
    d.setHours(0, 0, 0, 0);
    if (!schedule.days.length || schedule.paused) return out;
    for (let i = 0; out.length < count && i < 120; i++, d.setDate(d.getDate() + 1))
      if (schedule.days.includes(d.getDay()))
        out.push({
          id: `${schedule.id}-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`,
          day: +d,
          time: schedule.time,
          status: 'open',
          bookings: [],
        });
    return out;
  }

  const rupees = (p, dec) =>
    '₹' + (dec || p % 100 ? (p / 100).toFixed(p % 100 || dec ? 2 : 0) : (p / 100).toLocaleString('en-IN'));
  const clock = (m) => {
    m = Math.round(m);
    m = ((m % 1440) + 1440) % 1440;
    const h = Math.floor(m / 60);
    return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
  };
  const metres = (m) => (m < 1000 ? Math.max(0, Math.round(m / 10) * 10) + ' m' : (m / 1000).toFixed(1) + ' km');

  return {
    decode,
    dist,
    line,
    nearest,
    pointAt,
    slice,
    overlap,
    RATES,
    costPerKm,
    split,
    contribution,
    WEIGHTS,
    LABELS,
    blocked,
    match,
    FLOW,
    move,
    accept,
    cancel,
    newCode,
    enterCode,
    agree,
    proven,
    PLANS,
    FREE,
    allowance,
    REFERRALS,
    trust,
    co2,
    CO2_KG_PER_KM,
    instances,
    rupees,
    clock,
    metres,
  };
});
