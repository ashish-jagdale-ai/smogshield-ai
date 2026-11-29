import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearAqiCache, getLiveAirQuality } from './aqiService';

describe('aqiService live telemetry & caching', () => {
  beforeEach(() => {
    clearAqiCache();
    vi.restoreAllMocks();
  });

  const mockGeoSuccess = {
    results: [
      {
        id: 123,
        name: 'Delhi',
        country: 'India',
        latitude: 28.61,
        longitude: 77.23,
      },
    ],
  };

  const mockAirQualitySuccess = {
    current: {
      time: '2026-11-29T10:00:00Z',
      pm10: 210,
      pm2_5: 145.5,
      nitrogen_dioxide: 42.1,
      us_aqi: 198,
    },
    hourly: {
      time: Array.from({ length: 24 }, (_, i) => `2026-11-29T${String(i).padStart(2, '0')}:00:00Z`),
      pm2_5: Array.from({ length: 24 }, () => 140),
      us_aqi: Array.from({ length: 24 }, () => 190),
    },
  };

  it('successfully fetches and classifies live air quality data', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockGeoSuccess,
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockAirQualitySuccess,
      } as Response);

    const data = await getLiveAirQuality('Delhi');
    expect(data.city).toBe('Delhi');
    expect(data.currentPm25).toBe(145.5);
    expect(data.currentAqi).toBe(198);
    expect(data.severityBand).toBe('Unhealthy');
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it('utilizes in-memory cache on subsequent requests for the same city', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockGeoSuccess,
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockAirQualitySuccess,
      } as Response);

    const data1 = await getLiveAirQuality('Delhi');
    const data2 = await getLiveAirQuality('delhi'); // Case-insensitive cache hit

    expect(data1).toEqual(data2);
    expect(fetchSpy).toHaveBeenCalledTimes(2); // Only called once for first lookup
  });

  it('throws CITY_NOT_FOUND when geocoding results are empty', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({ results: [] }),
    } as Response);

    await expect(getLiveAirQuality('Xyz123NotACity')).rejects.toMatchObject({
      code: 'CITY_NOT_FOUND',
    });
  });

  it('throws INVALID_INPUT when city query is too short or empty', async () => {
    await expect(getLiveAirQuality('')).rejects.toMatchObject({
      code: 'INVALID_INPUT',
    });
    await expect(getLiveAirQuality('A')).rejects.toMatchObject({
      code: 'INVALID_INPUT',
    });
  });

  it('throws NETWORK_ERROR on fetch failure', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Connection failed'));

    await expect(getLiveAirQuality('Delhi')).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
    });
  });
});
