// J. Meeus, chap. 15, résolu ici par itérations.
import { sun, hourAngle } from './sun';

const RAD = Math.PI / 180;
export const HORIZON = { geometric: 0, standard: -0.833 };

export interface Day {
  noon: Date;
  sunrise: Date | null;
  sunset: Date | null;
  /** Durée du jour en heures. */
  daylight: number;
}

/** Jour solaire moyen local qui contient l'instant donné. */
export function solarDay(date: Date, lat: number, lon: number, h0 = HORIZON.geometric): Day {
  const shift = lon * 240000;
  let noon = Math.floor((date.getTime() + shift) / 86400000) * 86400000 + 43200000 - shift;
  for (let i = 0; i < 4; i++) noon -= hourAngle(sun(new Date(noon)), lon) * 240000;

  const cosH0 = (dec: number) =>
    (Math.sin(h0 * RAD) - Math.sin(lat * RAD) * Math.sin(dec * RAD)) / (Math.cos(lat * RAD) * Math.cos(dec * RAD));

  const crossing = (side: -1 | 1): Date | null => {
    let t = noon + side * 21600000;
    for (let i = 0; i < 8; i++) {
      const s = sun(new Date(t));
      const c = cosH0(s.dec);
      if (Math.abs(c) > 1) return null;
      t -= (hourAngle(s, lon) - side * (Math.acos(c) / RAD)) * 240000;
    }
    return new Date(t);
  };

  const sunrise = crossing(-1), sunset = crossing(1);
  const daylight = sunrise && sunset
    ? (sunset.getTime() - sunrise.getTime()) / 3600000
    : cosH0(sun(new Date(noon)).dec) < 0 ? 24 : 0;
  return { noon: new Date(noon), sunrise, sunset, daylight };
}
