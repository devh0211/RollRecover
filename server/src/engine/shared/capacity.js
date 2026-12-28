const { toMs } = require('./cost');

function remainingOf(sailing) {
  return Math.max(
    0,
    sailing.capacityTonnes - sailing.bookedTonnes - (sailing.reservedTonnes || 0)
  );
}

function leg(s) {
  return {
    sailingId: s.id,
    from: s.from,
    to: s.to,
    vessel: s.vessel,
    service: s.service,
    departure: toMs(s.departure),
    arrival: toMs(s.arrival),
  };
}

function fmtDay(ms) {
  return new Date(ms).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}

module.exports = { remainingOf, leg, fmtDay };