import type {
  AqiClassification,
  HourlyAqiPoint,
  PeakWindow,
  SafestWindow,
} from '../types/smog';

/**
 * Sanitizes raw user city input:
 * - Strips any HTML tags or angular brackets
 * - Removes control characters
 * - Normalizes multiple spaces/tabs into single space
 * - Trims leading/trailing whitespace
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
 */
export function classifyAqi(aqi: number): AqiClassification {
  const roundedAqi = Math.max(0, Math.round(aqi));

  if (roundedAqi <= 50) {
    return {
      label: 'Good',
      severity: 'good',
      guidance: 'Air quality is satisfactory. Ideal conditions for outdoor ventilation and physical exercise.',
      badgeTone: 'green',
    };
  }

  if (roundedAqi <= 100) {
    return {
      label: 'Moderate',
      severity: 'moderate',
      guidance: 'Air quality is acceptable. Very sensitive individuals may consider reducing prolonged outdoor exertion.',
      badgeTone: 'yellow',
    };
  }

  if (roundedAqi <= 150) {
    return {
      label: 'Unhealthy for Sensitive Groups',
      severity: 'unhealthy_sensitive',
      guidance: 'Children, elderly, and individuals with respiratory/heart conditions should limit outdoor activities.',
      badgeTone: 'orange',
    };
  }

  if (roundedAqi <= 200) {
    return {
      label: 'Unhealthy',
      severity: 'unhealthy',
      guidance: 'Everyone may begin to experience health effects. Keep windows sealed and wear N95/FFP2 masks outdoors.',
      badgeTone: 'red',
    };
  }

  if (roundedAqi <= 300) {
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

  const windowSize = Math.min(3, hourly.length);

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
