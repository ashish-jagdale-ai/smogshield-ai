import {
  AqiServiceError,
  type HourlyAqiPoint,
  type LiveAirQualityData,
  LiveAirQualityDataSchema,
} from '../types/smog';
import { classifyAqi, findSafestOutdoorWindow, sanitizeCityInput } from '../utils/aqiMath';

interface CacheEntry {
  data: LiveAirQualityData;
  timestamp: number;
}

const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const FETCH_TIMEOUT_MS = 10000; // 10 seconds

const cache = new Map<string, CacheEntry>();
const inFlightRequests = new Map<string, Promise<LiveAirQualityData>>();

interface GeocodingResultItem {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
}

interface GeocodingApiResponse {
  results?: GeocodingResultItem[];
}

interface OpenMeteoAirQualityResponse {
  current?: {
    time: string;
    pm10?: number;
    pm2_5?: number;
    nitrogen_dioxide?: number;
    us_aqi?: number;
  };
  hourly?: {
    time: string[];
    pm2_5?: (number | null)[];
    us_aqi?: (number | null)[];
  };
}

/**
 * Fetches live and 24-hour forecast air quality metrics for any city worldwide
 * using Open-Meteo's open endpoints. Includes 10-minute caching, in-flight
 * deduplication, and typed error handling.
 */
export async function getLiveAirQuality(cityRaw: string): Promise<LiveAirQualityData> {
  const sanitized = sanitizeCityInput(cityRaw);

  if (!sanitized || sanitized.length < 2) {
    throw new AqiServiceError(
      'INVALID_INPUT',
      'Please enter a valid city name (at least 2 letters).'
    );
  }

  const cacheKey = sanitized.toLowerCase();

  // Check cache freshness
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  // Deduplicate in-flight requests for the same city
  const inFlight = inFlightRequests.get(cacheKey);
  if (inFlight) {
    return inFlight;
  }

  const requestPromise = (async () => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    try {
      // 1. Geocode city name to lat/lon coordinates
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        sanitized
      )}&count=1&language=en&format=json`;

      let geoRes: Response;
      try {
        geoRes = await fetch(geoUrl, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') {
          throw new AqiServiceError('TIMEOUT', `Request timed out searching for '${sanitized}'.`);
        }
        throw new AqiServiceError('NETWORK_ERROR', 'Unable to reach the geocoding service. Please check your network connection.');
      }

      if (!geoRes.ok) {
        throw new AqiServiceError(
          'NETWORK_ERROR',
          `Geocoding service returned status ${geoRes.status}`,
          geoRes.status
        );
      }

      const geoData = (await geoRes.json()) as GeocodingApiResponse;
      if (!geoData.results || geoData.results.length === 0) {
        throw new AqiServiceError(
          'CITY_NOT_FOUND',
          `Could not locate coordinates for city: "${sanitized}". Check spelling or try a major nearby city.`
        );
      }

      const location = geoData.results[0];
      if (!location) {
        throw new AqiServiceError('CITY_NOT_FOUND', `No location found for "${sanitized}".`);
      }

      const { latitude, longitude, name: resolvedName, country, admin1 } = location;

      // 2. Query Open-Meteo Air Quality endpoint
      const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=pm10,pm2_5,nitrogen_dioxide,us_aqi&hourly=pm2_5,us_aqi&forecast_days=1&timezone=auto`;

      let aqiRes: Response;
      try {
        aqiRes = await fetch(aqiUrl, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') {
          throw new AqiServiceError('TIMEOUT', `Air quality request timed out for '${resolvedName}'.`);
        }
        throw new AqiServiceError('NETWORK_ERROR', 'Network error while fetching air quality data.');
      }

      if (!aqiRes.ok) {
        throw new AqiServiceError(
          'NETWORK_ERROR',
          `Air quality service returned status ${aqiRes.status}`,
          aqiRes.status
        );
      }

      const aqiData = (await aqiRes.json()) as OpenMeteoAirQualityResponse;

      const current = aqiData.current ?? {
        time: new Date().toISOString(),
        pm10: 0,
        pm2_5: 0,
        nitrogen_dioxide: 0,
        us_aqi: 0,
      };

      // 3. Format 24-hour points
      const times = aqiData.hourly?.time ?? [];
      const pm25List = aqiData.hourly?.pm2_5 ?? [];
      const usAqiList = aqiData.hourly?.us_aqi ?? [];

      const hourlyPoints: HourlyAqiPoint[] = [];
      const maxPoints = Math.min(24, times.length);

      for (let i = 0; i < maxPoints; i++) {
        const t = times[i] ?? `Hour ${i}`;
        const p25 = Math.max(0, pm25List[i] ?? 0);
        const aqiVal = Math.max(0, usAqiList[i] ?? 0);
        hourlyPoints.push({
          time: t,
          pm25: Math.round(p25 * 10) / 10,
          aqi: Math.round(aqiVal),
        });
      }

      if (hourlyPoints.length === 0) {
        hourlyPoints.push({
          time: new Date().toISOString(),
          pm25: current.pm2_5 ?? 0,
          aqi: current.us_aqi ?? 0,
        });
      }

      // Calculate sliding safest and peak windows
      const windowAnalysis = findSafestOutdoorWindow(hourlyPoints);
      const currentUsAqi = Math.round(current.us_aqi ?? 0);
      const classification = classifyAqi(currentUsAqi);

      const parsed: LiveAirQualityData = LiveAirQualityDataSchema.parse({
        city: resolvedName,
        country: country || 'Unknown',
        admin1: admin1 || undefined,
        latitude,
        longitude,
        currentPm25: Math.round((current.pm2_5 ?? 0) * 10) / 10,
        currentPm10: Math.round((current.pm10 ?? 0) * 10) / 10,
        currentAqi: currentUsAqi,
        currentNo2: Math.round((current.nitrogen_dioxide ?? 0) * 10) / 10,
        severityBand: classification.label,
        hourly: hourlyPoints,
        safestWindow: windowAnalysis.safest,
        peakWindow: windowAnalysis.peak,
        fetchedAt: new Date().toISOString(),
      });

      // Save to cache
      cache.set(cacheKey, { data: parsed, timestamp: Date.now() });
      return parsed;
    } finally {
      clearTimeout(timeoutId);
      inFlightRequests.delete(cacheKey);
    }
  })();

  inFlightRequests.set(cacheKey, requestPromise);
  return requestPromise;
}

/**
 * Exposed utility to manually clear cache (useful in testing or manual refresh)
 */
export function clearAqiCache(): void {
  cache.clear();
  inFlightRequests.clear();
}
