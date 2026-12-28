const LinQ = require('../../../app/engine.js');
const city = require('../../../tests/data/routes.json');

const placesById = Object.fromEntries(city.places.map((place) => [place.id, place]));

const demoDrivers = [
  {
    id: 'twin-kavya',
    name: 'Kavya R.',
    gender: 'Woman',
    vehicle: { type: 'petrol', label: 'White Swift' },
    seatsLeft: 2,
    people: 4,
    timeOffset: -3,
    flexM: 350,
    trust: 96,
    womenOnly: true,
  },
  {
    id: 'twin-rahul',
    name: 'Rahul K.',
    gender: 'Man',
    vehicle: { type: 'petrol', label: 'Grey i20' },
    seatsLeft: 1,
    people: 3,
    timeOffset: 5,
    flexM: 500,
    trust: 91,
    womenOnly: false,
  },
  {
    id: 'twin-sneha',
    name: 'Sneha M.',
    gender: 'Woman',
    vehicle: { type: 'diesel', label: 'Silver City' },
    seatsLeft: 2,
    people: 3,
    timeOffset: 8,
    flexM: 250,
    trust: 89,
    womenOnly: true,
  },
  {
    id: 'twin-teja',
    name: 'Teja P.',
    gender: 'Man',
    vehicle: { type: 'bike', label: 'Blue Jupiter' },
    seatsLeft: 1,
    people: 2,
    timeOffset: -10,
    flexM: 200,
    trust: 86,
    womenOnly: false,
  },
  {
    id: 'twin-farah',
    name: 'Farah A.',
    gender: 'Woman',
    vehicle: { type: 'petrol', label: 'Red Nexon' },
    seatsLeft: 1,
    people: 2,
    timeOffset: 12,
    flexM: 700,
    trust: 94,
    womenOnly: true,
  },
  {
    id: 'twin-vikram',
    name: 'Vikram S.',
    gender: 'Man',
    vehicle: { type: 'scooter', label: 'Black Activa' },
    seatsLeft: 1,
    people: 2,
    timeOffset: 18,
    flexM: 300,
    trust: 82,
    womenOnly: false,
  },
];

function getRoute(from, to) {
  if (!placesById[from] || !placesById[to] || from === to) return null;

  const forward = city.routes[`${from}-${to}`];
  const reverse = !forward;
  const route = forward || city.routes[`${to}-${from}`];
  if (!route) return null;

  const coords = LinQ.decode(route[0]);
  if (reverse) coords.reverse();

  return {
    coords,
    line: LinQ.line(coords),
    distanceKm: route[1] / 1000,
    durationS: route[2],
    durationMinutes: Math.round(route[2] / 60),
  };
}

function routeCoordinatesAtProgress(route, progress) {
  if (!route || !Number.isFinite(progress) || progress <= 0) {
    return route ? [route.coords[0]] : [];
  }
  if (progress >= 1) return route.coords;
  return LinQ.slice(route.line, 0, route.line.len * progress);
}

function sharedFare(distanceKm, ratePaise, people) {
  const riders = Array.from({ length: Math.max(1, people - 1) }, (_, index) => ({
    id: index === 0 ? 'you' : `rider-${index}`,
    from: 0,
    to: distanceKm * 1000,
  }));
  return LinQ.split(distanceKm * 1000, ratePaise, riders).shares.you || 0;
}

function findMatches({ from, to, time = 510, vehicle = 'any', womenOnly = false, gender = 'Man' }) {
  const route = getRoute(from, to);
  if (!route) return [];

  const pickup = [placesById[from].lon, placesById[from].lat];
  const drop = [placesById[to].lon, placesById[to].lat];
  const need = {
    line: route.line,
    from: pickup,
    to: drop,
    time,
    tolerance: 2000,
    vehicle,
    womenOnly,
  };
  const rider = {
    id: 'demo-rider',
    verified: true,
    gender: gender === 'Woman' ? 'f' : 'm',
  };

  return demoDrivers
    .map((driver) => {
      const rideRoute = getRoute(from, to);
      const ratePaise = LinQ.RATES[driver.vehicle.type];
      const ride = {
        ...driver,
        driver: driver.id,
        status: 'open',
        time: time + driver.timeOffset,
        ...rideRoute,
      };
      const match = LinQ.match(ride, rider, need);
      if (!match.ok) return null;

      return {
        ...driver,
        time: ride.time,
        route,
        match,
        farePaise: sharedFare(match.km, ratePaise, driver.people),
        ratePaise,
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.match.score - a.match.score);
}

function cancelPendingBooking(booking) {
  if (booking.flow.state !== 'pending') return booking;
  const flow = { ...booking.flow, log: [...booking.flow.log] };
  LinQ.cancel({ seatsLeft: 1 }, flow, 'r', 'Changed plans');
  return { ...booking, flow, status: 'Cancelled' };
}

module.exports = {
  LinQ,
  places: city.places,
  placesById,
  demoDrivers,
  getRoute,
  routeCoordinatesAtProgress,
  sharedFare,
  findMatches,
  cancelPendingBooking,
};
