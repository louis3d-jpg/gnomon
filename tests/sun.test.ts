// Références : Skyfield avec l'éphéméride JPL DE421 (hauteurs sans réfraction).
import { describe, it, expect } from 'vitest';
import { position, mod } from '../src/core/sun';
import { solarDay } from '../src/core/events';
import refs from './reference.json';

const angle = (a: number, b: number) => Math.abs(mod(a - b + 180, 360) - 180);

describe.each(refs)('$name', (r) => {
  const p = position(new Date(r.time), r.lat, r.lon);

  it('position à 0,01° près', () => {
    expect(angle(p.ra, r.ra) * Math.cos((r.dec * Math.PI) / 180)).toBeLessThan(0.01);
    expect(Math.abs(p.dec - r.dec)).toBeLessThan(0.01);
    expect(angle(p.azimuth, r.azimuth) * Math.cos((r.altitude * Math.PI) / 180)).toBeLessThan(0.01);
    expect(Math.abs(p.altitude - r.altitude)).toBeLessThan(0.01);
  });

  it('équation du temps à 2 s près', () => {
    expect(Math.abs(p.eot - r.eot) * 60).toBeLessThan(2);
  });

  it('lever, midi et coucher à 1 min près', () => {
    const d = solarDay(new Date(r.time), r.lat, r.lon);
    for (const key of ['sunrise', 'noon', 'sunset'] as const) {
      expect(Math.abs(d[key]!.getTime() - r[key])).toBeLessThan(60000);
    }
  });
});

describe('régions polaires', () => {
  it('soleil de minuit et nuit polaire', () => {
    const summer = solarDay(new Date('2026-06-21T12:00Z'), 78, 15);
    const winter = solarDay(new Date('2026-12-21T12:00Z'), 78, 15);
    expect([summer.sunrise, summer.daylight]).toEqual([null, 24]);
    expect([winter.sunrise, winter.daylight]).toEqual([null, 0]);
  });
});

it('équation du temps à la française : positive le 1er janvier', () => {
  const eot = position(new Date('2027-01-01T12:00Z'), 0, 0).eot;
  expect(eot).toBeGreaterThan(3);
  expect(eot).toBeLessThan(4);
});
