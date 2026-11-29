import { describe, expect, it, vi } from 'vitest';
import handler, { type VercelApiRequest, type VercelApiResponse } from '../../api/plan';
import type { SmogActionPlanResponse } from '../../src/types/smog';

// Mock @google/genai to verify strict model fallback without network hits
vi.mock('@google/genai', () => {
  return {
    Type: {
      OBJECT: 'OBJECT',
      ARRAY: 'ARRAY',
      STRING: 'STRING',
      NUMBER: 'NUMBER',
    },
    GoogleGenAI: class MockGoogleGenAI {
      models = {
        generateContent: vi.fn().mockImplementation(async ({ model }: { model: string }) => {
          if (model === 'gemini-3.8-flash' && process.env.TEST_SIMULATE_503 === 'true') {
            throw new Error('503 Service Unavailable: High cluster load');
          }
          return {
            text: JSON.stringify({
              summary: 'Mocked plan summary for testing fallback model.',
              smogRiskReason: 'Mocked inversion meteorology explanation.',
              recommendations: [
                {
                  id: 'rec-1',
                  category: 'daily_routine',
                  title: 'Routine test action',
                  actionStep: 'Action step for test routine.',
                  directImpactExplanation: 'Direct explanation why it cuts inhalation.',
                  estimatedCo2SavedKgPerDay: 1.0,
                  estimatedPm25ReductionPct: 20,
                  costTier: 'free',
                  timeOfDay: 'morning',
                },
                {
                  id: 'rec-2',
                  category: 'indoor_hack',
                  title: 'Indoor test action',
                  actionStep: 'Action step for indoor filter.',
                  directImpactExplanation: 'Direct explanation why it stops drafts.',
                  estimatedCo2SavedKgPerDay: 0.5,
                  estimatedPm25ReductionPct: 30,
                  costTier: 'low',
                  timeOfDay: 'evening',
                },
                {
                  id: 'rec-3',
                  category: 'sustainable_swap',
                  title: 'Swap test action',
                  actionStep: 'Action step for transit swap.',
                  directImpactExplanation: 'Direct explanation why it removes tailpipes.',
                  estimatedCo2SavedKgPerDay: 2.0,
                  estimatedPm25ReductionPct: 15,
                  costTier: 'low',
                  timeOfDay: 'all_day',
                },
              ],
              communityTip: 'Mocked community tip for clean air.',
            }),
          };
        }),
      };
    },
  };
});

function createMockRes(): {
  res: VercelApiResponse;
  statusCode: number;
  data: unknown;
  headers: Record<string, string>;
} {
  const result = {
    statusCode: 200,
    data: null as unknown,
    headers: {} as Record<string, string>,
  };

  const res = {
    statusCode: 200,
    status(code: number) {
      result.statusCode = code;
      return res;
    },
    json(data: unknown) {
      result.data = data;
      return res;
    },
    send(data: unknown) {
      result.data = data;
      return res;
    },
    setHeader(key: string, value: string) {
      result.headers[key] = value;
      return res;
    },
  } as unknown as VercelApiResponse;

  return { res, ...result, get statusCode() { return result.statusCode; }, get data() { return result.data; } };
}

const validPayload = {
  profile: {
    city: 'Delhi',
    householdType: 'solo',
    commuteMode: 'public_transit',
    sensitivity: 'standard',
    homeSetup: 'basic_ventilation',
  },
  airQuality: {
    city: 'Delhi',
    country: 'India',
    latitude: 28.6,
    longitude: 77.2,
    currentPm25: 180,
    currentPm10: 250,
    currentAqi: 230,
    currentNo2: 45,
    severityBand: 'Very Unhealthy',
    hourly: [{ time: '2026-11-29T10:00:00Z', pm25: 180, aqi: 230 }],
    safestWindow: {
      startHour: '2026-11-29T14:00:00Z',
      endHour: '2026-11-29T17:00:00Z',
      avgPm25: 85,
    },
    fetchedAt: '2026-11-29T10:00:00.000Z',
  },
};

describe('api/plan.ts handler security & validation', () => {
  it('returns 405 Method Not Allowed for GET requests', async () => {
    const mockReq = {
      method: 'GET',
      headers: {},
      socket: { remoteAddress: '127.0.0.1' },
    } as unknown as VercelApiRequest;

    const mock = createMockRes();
    await handler(mockReq, mock.res);

    expect(mock.statusCode).toBe(405);
    expect((mock.data as Record<string, unknown>).error).toBe('Method Not Allowed');
  });

  it('returns 400 Bad Request on invalid payload', async () => {
    const mockReq = {
      method: 'POST',
      body: { invalid: 'data' },
      headers: {},
      socket: { remoteAddress: '127.0.0.1' },
    } as unknown as VercelApiRequest;

    const mock = createMockRes();
    await handler(mockReq, mock.res);

    expect(mock.statusCode).toBe(400);
    expect((mock.data as Record<string, unknown>).error).toBe('Invalid Request Payload');
  });

  it('returns 503 Service Unavailable when GEMINI_API_KEY is missing', async () => {
    const originalKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;

    const mockReq = {
      method: 'POST',
      body: validPayload,
      headers: {},
      socket: { remoteAddress: '127.0.0.1' },
    } as unknown as VercelApiRequest;

    const mock = createMockRes();
    try {
      await handler(mockReq, mock.res);
      expect(mock.statusCode).toBe(503);
      expect((mock.data as Record<string, unknown>).error).toBe('Server Configuration Error');
    } finally {
      process.env.GEMINI_API_KEY = originalKey;
    }
  });

  it('enforces IP rate limiting (429) after 20 requests', async () => {
    const rateLimitIp = '192.168.1.99';
    const mockReq = {
      method: 'POST',
      body: { invalid: 'test' },
      headers: {},
      socket: { remoteAddress: rateLimitIp },
    } as unknown as VercelApiRequest;

    for (let i = 0; i < 20; i++) {
      const mock = createMockRes();
      await handler(mockReq, mock.res);
      expect(mock.statusCode).toBe(400);
    }

    const limitMock = createMockRes();
    await handler(mockReq, limitMock.res);
    expect(limitMock.statusCode).toBe(429);
    expect((limitMock.data as Record<string, unknown>).error).toBe('Rate Limit Exceeded');
  });

  it('falls back from gemini-3.8-flash (503) to gemini-3.5-flash-lite (200)', async () => {
    process.env.GEMINI_API_KEY = 'valid_test_api_key';
    process.env.TEST_SIMULATE_503 = 'true';

    const mockReq = {
      method: 'POST',
      body: validPayload,
      headers: {},
      socket: { remoteAddress: '10.0.0.55' },
    } as unknown as VercelApiRequest;

    const mock = createMockRes();
    try {
      await handler(mockReq, mock.res);
      expect(mock.statusCode).toBe(200);
      const resData = mock.data as SmogActionPlanResponse;
      expect(resData.modelUsed).toBe('gemini-3.5-flash-lite');
      expect(resData.recommendations.length).toBe(3);
    } finally {
      delete process.env.TEST_SIMULATE_503;
      delete process.env.GEMINI_API_KEY;
    }
  });
});
