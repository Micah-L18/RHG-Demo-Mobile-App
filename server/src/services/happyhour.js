import { config } from '../config.js';

function toMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function label12h(hhmm) {
  let [h, m] = hhmm.split(':').map(Number);
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return m === 0 ? `${h}:00 ${ap}` : `${h}:${String(m).padStart(2, '0')} ${ap}`;
}

// Is happy hour live right now at this location? Real per-location windows,
// with a demo override (DEMO_FORCE_HAPPY_HOUR) so the showcase always lights up.
export function happyHourInfo(loc, now = new Date()) {
  const start = loc.hh_start || '15:00';
  const end = loc.hh_end || '18:00';
  let active;
  if (config.forceHappyHour) {
    active = true;
  } else {
    const mins = now.getHours() * 60 + now.getMinutes();
    active = mins >= toMinutes(start) && mins < toMinutes(end);
  }
  return {
    active,
    start,
    end,
    startLabel: label12h(start),
    endLabel: label12h(end),
  };
}
