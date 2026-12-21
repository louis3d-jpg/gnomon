// J. Meeus, Astronomical Algorithms, 2e éd., chap. 12, 13, 22, 25, 28, 32.
import { EARTH } from './vsop-earth';

const RAD = Math.PI / 180;
/** TT - UT en secondes, valeur actuelle utilisée pour toutes les dates. */
const DELTA_T = 69.2;
export const mod = (a: number, n: number) => ((a % n) + n) % n;

function series(terms: number[][][], tau: number): number {
  return terms.reduce((total, list, n) =>
    total + tau ** n * list.reduce((s, [a, b, c]) => s + a! * Math.cos(b! + c! * tau), 0), 0);
}

export interface Sun {
  /** Degrés. */
  ra: number; dec: number;
  /** Convention française : temps moyen moins temps vrai, en minutes (positive le 1er janvier). */
  eot: number;
  /** Temps sidéral apparent de Greenwich, degrés. */
  gast: number;
  /** Distance Terre-Soleil, ua. */
  distance: number;
}

export function sun(date: Date): Sun {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const tau = (jd + DELTA_T / 86400 - 2451545) / 365250;
  const T = tau * 10;
  const R = series(EARTH.R, tau);

  const omega = (125.04452 - 1934.136261 * T) * RAD;
  const Ls = (280.4665 + 36000.7698 * T) * RAD;
  const Lm = (218.3165 + 481267.8813 * T) * RAD;
  const dPsi = (-17.2 * Math.sin(omega) - 1.32 * Math.sin(2 * Ls)
    - 0.23 * Math.sin(2 * Lm) + 0.21 * Math.sin(2 * omega)) / 3600;
  const dEps = (9.2 * Math.cos(omega) + 0.57 * Math.cos(2 * Ls)
    + 0.1 * Math.cos(2 * Lm) - 0.09 * Math.cos(2 * omega)) / 3600;
  const eps = (23.4392911 - (46.815 * T + 0.00059 * T * T - 0.001813 * T ** 3) / 3600 + dEps) * RAD;

  // Longitude géocentrique apparente : repère FK5, nutation, aberration.
  const lon = (series(EARTH.L, tau) / RAD + 180 + dPsi + (-0.09033 - 20.4898 / R) / 3600) * RAD;
  const lat = -series(EARTH.B, tau);

  const ra = mod(Math.atan2(Math.sin(lon) * Math.cos(eps) - Math.tan(lat) * Math.sin(eps), Math.cos(lon)) / RAD, 360);
  const dec = Math.asin(Math.sin(lat) * Math.cos(eps) + Math.cos(lat) * Math.sin(eps) * Math.sin(lon)) / RAD;

  const Tu = (jd - 2451545) / 36525;
  const gast = mod(280.46061837 + 360.98564736629 * (jd - 2451545)
    + 0.000387933 * Tu * Tu - Tu ** 3 / 38710000 + dPsi * Math.cos(eps), 360);

  const L0 = 280.4664567 + 360007.6982779 * tau + 0.03032028 * tau * tau;
  const e = mod(L0 - 0.0057183 - ra + dPsi * Math.cos(eps) + 180, 360) - 180;
  return { ra, dec, eot: -e * 4, gast, distance: R };
}

/** Angle horaire en degrés, de -180 à 180, positif après midi. Longitude positive vers l'est. */
export const hourAngle = (s: Sun, lon: number) => mod(s.gast + lon - s.ra + 180, 360) - 180;

/** Azimut depuis le nord vers l'est et hauteur vraie (sans réfraction), en degrés. */
export function position(date: Date, lat: number, lon: number) {
  const s = sun(date);
  const H = hourAngle(s, lon) * RAD, p = lat * RAD, d = s.dec * RAD;
  const geo = Math.asin(Math.sin(p) * Math.sin(d) + Math.cos(p) * Math.cos(d) * Math.cos(H)) / RAD;
  const altitude = geo - (8.794 / 3600 / s.distance) * Math.cos(geo * RAD); // parallaxe
  const azimuth = mod(Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(p) - Math.tan(d) * Math.cos(p)) / RAD + 180, 360);
  return { ...s, azimuth, altitude };
}

/** Réfraction moyenne en degrés (Sæmundsson), à ajouter à la hauteur vraie. */
export const refraction = (h: number) =>
  h < -1 ? 0 : 1.02 / Math.tan((h + 10.3 / (h + 5.11)) * RAD) / 60;
