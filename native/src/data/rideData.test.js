const test = require('node:test');
const assert = require('node:assert/strict');
const {
  LinQ,
  cancelPendingBooking,
  findMatches,
  getRoute,
  routeCoordinatesAtProgress,
  sharedFare,
} = require('./rideData');

test('route lookup respects direction and uses the shared route fixture', () => {
  const outbound = getRoute('kphb', 'hitec');
  const inbound = getRoute('hitec', 'kphb');

  assert.ok(outbound.distanceKm > 0);
  assert.equal(outbound.distanceKm, inbound.distanceKm);
  assert.deepEqual(outbound.coords[0], inbound.coords.at(-1));
  assert.equal(getRoute('kphb', 'kphb'), null);
});

test('route progress draws from pickup to the complete fixture route', () => {
  const route = getRoute('kphb', 'hitec');
  const start = routeCoordinatesAtProgress(route, 0);
  const halfway = routeCoordinatesAtProgress(route, 0.5);

  assert.deepEqual(start, [route.coords[0]]);
  assert.deepEqual(halfway[0], route.coords[0]);
  assert.ok(halfway.length > 1);
  assert.notDeepEqual(halfway.at(-1), route.coords.at(-1));
  assert.deepEqual(routeCoordinatesAtProgress(route, 1), route.coords);
  assert.deepEqual(routeCoordinatesAtProgress(route, 2), route.coords);
  assert.deepEqual(routeCoordinatesAtProgress(null, 0.5), []);
});

test('matching uses the ride engine and filters vehicle and women-only preferences', () => {
  const all = findMatches({ from: 'kphb', to: 'hitec', time: 510 });
  const cars = findMatches({ from: 'kphb', to: 'hitec', time: 510, vehicle: 'car' });
  const womenOnly = findMatches({
    from: 'kphb',
    to: 'hitec',
    time: 510,
    womenOnly: true,
    gender: 'Woman',
  });
  const unavailable = findMatches({
    from: 'kphb',
    to: 'hitec',
    time: 510,
    womenOnly: true,
    gender: 'Man',
  });

  assert.ok(all.length > 0);
  assert.ok(all.every((ride) => ride.match.score >= 0 && ride.match.score <= 100));
  assert.ok(cars.length > 0 && cars.every((ride) => !['bike', 'scooter'].includes(ride.vehicle.type)));
  assert.ok(womenOnly.length > 0 && womenOnly.every((ride) => ride.womenOnly));
  assert.deepEqual(unavailable, []);
});

test('shared fare never exceeds the same solo trip cost', () => {
  const route = getRoute('kphb', 'hitec');
  const shared = sharedFare(route.distanceKm, LinQ.RATES.petrol, 4);
  const solo = route.distanceKm * LinQ.RATES.petrol;

  assert.ok(shared > 0);
  assert.ok(shared < solo);
});

test('cancelling a pending request is safe to repeat', () => {
  const booking = {
    status: 'Pending',
    flow: { state: 'pending', log: [] },
  };

  const cancelled = cancelPendingBooking(booking);
  const repeated = cancelPendingBooking(cancelled);

  assert.equal(cancelled.status, 'Cancelled');
  assert.equal(cancelled.flow.state, 'withdrawn');
  assert.strictEqual(repeated, cancelled);
});
