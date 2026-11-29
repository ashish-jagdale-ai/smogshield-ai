import { describe, expect, it } from 'vitest';
import handler, { type VercelApiRequest, type VercelApiResponse } from '../../api/plan';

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
});
