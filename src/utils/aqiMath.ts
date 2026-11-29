import type {
  AqiClassification,
  HourlyAqiPoint,
  PeakWindow,
  SafestWindow,
} from '../types/smog';

// ==========================================
// Named AQI Breakpoints & Constants
// ==========================================

export const AQI_GOOD_MAX = 50;
export const AQI_MODERATE_MAX = 100;
export const AQI_UNHEALTHY_SENSITIVE_MAX = 150;
export const AQI_UNHEALTHY_MAX = 200;
export const AQI_VERY_UNHEALTHY_MAX = 300;
export const SLIDING_WINDOW_HOURS = 3;

/**
 * Formats an ISO datetime string into a user-friendly local hour (e.g., "02:00 PM").
 * Gracefully falls back to the raw string if parsing fails.
 *
 * @param isoString - ISO formatted datetime string or hour identifier
 * @returns Formatted hour string
 */
export function formatHour(isoString: string): string {
  if (!isoString) return '';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return isoString;
  }
}

/**
 * Sanitizes raw user city input:
 * - Strips any HTML tags or angular brackets
 * - Removes control characters
 * - Normalizes multiple spaces/tabs into single space
 * - Trims leading/trailing whitespace
 *
 * @param raw - Unprocessed user city string
 * @returns Cleaned and sanitized city string
 */
export function sanitizeCityInput(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/<[^>]*>/g, '') // remove HTML tags
    .replace(/[\x00-\x1F\x7F]/g, '') // strip control chars
    .replace(/\s+/g, ' ') // collapse multi-spaces
    .trim();
}

/**
 * Classifies an EPA US AQI value into standard severity bands,
 * clinical guidance, and visual badge tones.
 *
 * @param aqi - Numeric US AQI score
 * @returns AqiClassification object containing label, severity, guidance, and tone
 */
export function classifyAqi(aqi: number): AqiClassification {
  const roundedAqi = Math.max(0, Math.round(aqi));

  if (roundedAqi <= AQI_GOOD_MAX) {
    return {
      label: 'Good',
      severity: 'good',
      guidance: 'Air quality is satisfactory. Ideal conditions for outdoor ventilation and physical exercise.',
      badgeTone: 'green',
    };
  }

  if (roundedAqi <= AQI_MODERATE_MAX) {
    return {
      label: 'Moderate',
      severity: 'moderate',
      guidance: 'Air quality is acceptable. Very sensitive individuals may consider reducing prolonged outdoor exertion.',
      badgeTone: 'yellow',
    };
  }

  if (roundedAqi <= AQI_UNHEALTHY_SENSITIVE_MAX) {
    return {
      label: 'Unhealthy for Sensitive Groups',
      severity: 'unhealthy_sensitive',
      guidance: 'Children, elderly, and individuals with respiratory/heart conditions should limit outdoor activities.',
      badgeTone: 'orange',
    };
  }

  if (roundedAqi <= AQI_UNHEALTHY_MAX) {
    return {
      label: 'Unhealthy',
      severity: 'unhealthy',
      guidance: 'Everyone may begin to experience health effects. Keep windows sealed and wear N95/FFP2 masks outdoors.',
      badgeTone: 'red',
    };
  }

  if (roundedAqi <= AQI_VERY_UNHEALTHY_MAX) {
    return {
      label: 'Very Unhealthy',
      severity: 'very_unhealthy',
      guidance: 'Health alert: serious risk of respiratory aggravation for entire population. Run HEPA filtration on high.',
      badgeTone: 'purple',
    };
  }

  return {
    label: 'Hazardous',
    severity: 'hazardous',
    guidance: 'Emergency conditions. Entire population is likely to be severely affected. Avoid all outdoor exposure.',
    badgeTone: 'maroon',
  };
}

export interface OutdoorWindowAnalysis {
  safest: SafestWindow;
  peak: PeakWindow;
}

/**
 * Finds the safest (lowest PM2.5) and peak risk (highest PM2.5)
 * continuous 3-hour sliding windows across the hourly forecast.
 *
 * @param hourly - Array of 24-hour forecast data points
 * @returns OutdoorWindowAnalysis containing safest and peak 3-hour sliding windows
 */
export function findSafestOutdoorWindow(
  hourly: HourlyAqiPoint[]
): OutdoorWindowAnalysis {
  if (hourly.length === 0) {
    const fallbackTime = new Date().toISOString();
    return {
      safest: { startHour: fallbackTime, endHour: fallbackTime, avgPm25: 0 },
      peak: { startHour: fallbackTime, endHour: fallbackTime, avgPm25: 0 },
    };
  }

  const windowSize = Math.min(SLIDING_WINDOW_HOURS, hourly.length);

  let minAvg = Number.POSITIVE_INFINITY;
  let maxAvg = Number.NEGATIVE_INFINITY;

  let safestStartIndex = 0;
  let peakStartIndex = 0;

  for (let i = 0; i <= hourly.length - windowSize; i++) {
    let sumPm25 = 0;
    for (let j = 0; j < windowSize; j++) {
      const point = hourly[i + j];
      if (point) {
        sumPm25 += point.pm25;
      }
    }
    const avg = sumPm25 / windowSize;

    if (avg < minAvg) {
      minAvg = avg;
      safestStartIndex = i;
    }

    if (avg > maxAvg) {
      maxAvg = avg;
      peakStartIndex = i;
    }
  }

  const safestEndIndex = safestStartIndex + windowSize - 1;
  const peakEndIndex = peakStartIndex + windowSize - 1;

  const safestStartPoint = hourly[safestStartIndex];
  const safestEndPoint = hourly[safestEndIndex];
  const peakStartPoint = hourly[peakStartIndex];
  const peakEndPoint = hourly[peakEndIndex];

  return {
    safest: {
      startHour: safestStartPoint ? safestStartPoint.time : '',
      endHour: safestEndPoint ? safestEndPoint.time : '',
      avgPm25: Math.round(minAvg * 10) / 10,
    },
    peak: {
      startHour: peakStartPoint ? peakStartPoint.time : '',
      endHour: peakEndPoint ? peakEndPoint.time : '',
      avgPm25: Math.round(maxAvg * 10) / 10,
    },
  };
}
