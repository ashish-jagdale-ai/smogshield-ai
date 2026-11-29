import { describe, expect, it } from 'vitest';
import type { HourlyAqiPoint } from '../types/smog';
import { classifyAqi, findSafestOutdoorWindow, sanitizeCityInput } from './aqiMath';

describe('sanitizeCityInput', () => {
  it('strips HTML tags and angular brackets', () => {
    expect(sanitizeCityInput('<script>alert("xss")</script>Delhi')).toBe('alert("xss")Delhi');
    expect(sanitizeCityInput('<b>Lahore</b>')).toBe('Lahore');
  });

  it('collapses multiple whitespace characters and trims', () => {
    expect(sanitizeCityInput('   New    Delhi   ')).toBe('New Delhi');
    expect(sanitizeCityInput('\tBeijing\n\r')).toBe('Beijing');
  });

  it('handles empty or null-like inputs gracefully', () => {
    expect(sanitizeCityInput('')).toBe('');
  });
});

describe('classifyAqi', () => {
  it('classifies Good AQI (0-50)', () => {
    const res = classifyAqi(25);
    expect(res.label).toBe('Good');
    expect(res.severity).toBe('good');
    expect(res.badgeTone).toBe('green');
  });

  it('classifies Moderate AQI (51-100)', () => {
    const res = classifyAqi(75);
    expect(res.label).toBe('Moderate');
    expect(res.badgeTone).toBe('yellow');
  });

  it('classifies Unhealthy for Sensitive Groups (101-150)', () => {
    const res = classifyAqi(130);
    expect(res.label).toBe('Unhealthy for Sensitive Groups');
    expect(res.badgeTone).toBe('orange');
  });

  it('classifies Unhealthy (151-200)', () => {
    const res = classifyAqi(180);
    expect(res.label).toBe('Unhealthy');
    expect(res.badgeTone).toBe('red');
  });

  it('classifies Very Unhealthy (201-300)', () => {
    const res = classifyAqi(250);
    expect(res.label).toBe('Very Unhealthy');
    expect(res.badgeTone).toBe('purple');
  });

  it('classifies Hazardous (301+)', () => {
    const res = classifyAqi(450);
    expect(res.label).toBe('Hazardous');
    expect(res.badgeTone).toBe('maroon');
  });
});

describe('findSafestOutdoorWindow', () => {
  it('finds sliding 3-hour window with lowest and highest average PM2.5', () => {
    const hourly: HourlyAqiPoint[] = [
      { time: '2026-11-29T00:00:00Z', pm25: 120, aqi: 180 },
      { time: '2026-11-29T01:00:00Z', pm25: 140, aqi: 195 },
      { time: '2026-11-29T02:00:00Z', pm25: 130, aqi: 190 }, // Window 0-2: avg = 130
      { time: '2026-11-29T03:00:00Z', pm25: 70, aqi: 155 },
      { time: '2026-11-29T04:00:00Z', pm25: 50, aqi: 135 },
      { time: '2026-11-29T05:00:00Z', pm25: 45, aqi: 125 }, // Window 3-5: avg = 55 (safest)
      { time: '2026-11-29T06:00:00Z', pm25: 90, aqi: 165 },
      { time: '2026-11-29T07:00:00Z', pm25: 190, aqi: 240 },
      { time: '2026-11-29T08:00:00Z', pm25: 210, aqi: 260 },
      { time: '2026-11-29T09:00:00Z', pm25: 200, aqi: 250 }, // Window 7-9: avg = 200 (peak)
    ];

    const result = findSafestOutdoorWindow(hourly);

    expect(result.safest.startHour).toBe('2026-11-29T03:00:00Z');
    expect(result.safest.endHour).toBe('2026-11-29T05:00:00Z');
    expect(result.safest.avgPm25).toBe(55);

    expect(result.peak.startHour).toBe('2026-11-29T07:00:00Z');
    expect(result.peak.endHour).toBe('2026-11-29T09:00:00Z');
    expect(result.peak.avgPm25).toBe(200);
  });

  it('handles small datasets (< 3 items)', () => {
    const hourly: HourlyAqiPoint[] = [
      { time: '2026-11-29T00:00:00Z', pm25: 60, aqi: 150 },
      { time: '2026-11-29T01:00:00Z', pm25: 40, aqi: 110 },
    ];
    const result = findSafestOutdoorWindow(hourly);
    expect(result.safest.avgPm25).toBe(50);
  });
});
