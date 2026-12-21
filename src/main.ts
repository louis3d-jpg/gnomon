import './style.css';
import { position, mod } from './core/sun';
import { solarDay, HORIZON } from './core/events';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const pad = (n: number) => String(n).padStart(2, '0');
const split = (seconds: number) => [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60] as const;
const clock = (hours: number) => split(mod(Math.round(hours * 3600), 86400)).map(pad).join(':');
const degrees = (v: number) => `${v.toFixed(2).replace('.', ',')}°`;
const time = (d: Date | null) => d?.toLocaleTimeString('fr-FR') ?? 'aucun';

let place: { lat: number; lon: number } | null = null;
let chosen: Date | null = null;

const inRange = (lat: number, lon: number) => Math.abs(lat) <= 90 && Math.abs(lon) <= 180;

function setPlace(lat: number, lon: number) {
  place = { lat, lon };
  $<HTMLInputElement>('lat').value = lat.toFixed(5);
  $<HTMLInputElement>('lon').value = lon.toFixed(5);
  $('status').textContent = '';
  try { localStorage.setItem('place', JSON.stringify(place)); } catch { /* stockage indisponible */ }
  render();
}

function render() {
  const now = chosen ?? new Date();
  $('when').textContent = `${now.toLocaleDateString('fr-FR', { dateStyle: 'full' })}, ${time(now)}`;
  if (!place) return;
  const { lat, lon } = place;
  const p = position(now, lat, lon);
  const d = solarDay(now, lat, lon, $<HTMLInputElement>('standard').checked ? HORIZON.standard : HORIZON.geometric);
  const eot = Math.round(p.eot * 60);
  const [, m, s] = split(Math.abs(eot));
  const utc = mod(now.getTime() / 3600000, 24);

  $('solar').textContent = clock(mod(p.gast + lon - p.ra, 360) / 15 + 12);
  const rows: [string, string][] = [
    ['Heure légale', time(now)],
    ['Temps moyen local', clock(utc + lon / 15)],
    ['Équation du temps', `${eot < 0 ? '−' : '+'}${m} min ${pad(s)} s`],
    ['Azimut (depuis le nord)', degrees(p.azimuth)],
    ['Hauteur (sans réfraction)', degrees(p.altitude)],
    ['Déclinaison', degrees(p.dec)],
    ['Ascension droite', split(Math.round((p.ra / 15) * 3600) % 86400).map(pad).join(':')],
    ['Latitude', degrees(lat)],
    ['Longitude (est positive)', degrees(lon)],
    ['Lever', time(d.sunrise)],
    ['Midi vrai', time(d.noon)],
    ['Coucher', time(d.sunset)],
    ['Durée du jour', clock(d.daylight).replace('00:00:00', d.daylight ? '24:00:00' : '00:00:00')],
  ];
  $('values').innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
}

$('gps').addEventListener('click', () => {
  $('status').textContent = 'Recherche…';
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => setPlace(coords.latitude, coords.longitude),
    (e) => { $('status').textContent = `Position indisponible : ${e.message}. Saisissez-la à la main.`; },
    { enableHighAccuracy: true, timeout: 20000 },
  );
});

$('save').addEventListener('click', () => {
  const read = (id: string) => parseFloat($<HTMLInputElement>(id).value.replace(',', '.'));
  const lat = read('lat'), lon = read('lon');
  if (inRange(lat, lon)) setPlace(lat, lon);
  else $('status').textContent = 'Latitude entre -90 et 90, longitude entre -180 et 180.';
});

$('date').addEventListener('change', () => {
  const value = $<HTMLInputElement>('date').value;
  chosen = value ? new Date(value) : null;
  render();
});
$('now').addEventListener('click', () => {
  chosen = null;
  $<HTMLInputElement>('date').value = '';
  render();
});
$('standard').addEventListener('change', render);

try {
  const saved = JSON.parse(localStorage.getItem('place') ?? 'null');
  if (saved && inRange(saved.lat, saved.lon)) setPlace(saved.lat, saved.lon);
} catch { /* rien d'enregistré */ }
render();
setInterval(() => { if (!chosen) render(); }, 1000);
