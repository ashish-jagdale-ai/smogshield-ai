import {
  type LiveAirQualityData,
  type PlanApiRequest,
  PlanApiRequestSchema,
  PlanServiceError,
  type SmogActionPlanResponse,
  SmogActionPlanResponseSchema,
  type UserProfileInput,
} from '../types/smog';

const PLAN_TIMEOUT_MS = 25000; // 25 seconds

/**
 * Sends validated household profile and live air quality data
 * to the secure serverless /api/plan endpoint to generate a personalized
 * Smog Action Plan.
 */
export async function generateSmogActionPlan(
  profile: UserProfileInput,
  airQuality: LiveAirQualityData
): Promise<SmogActionPlanResponse> {
  const payload: PlanApiRequest = { profile, airQuality };

  // Validate payload before sending over the wire
  const validation = PlanApiRequestSchema.safeParse(payload);
  if (!validation.success) {
    throw new PlanServiceError(
      'VALIDATION_ERROR',
      'The requested profile or air quality snapshot does not match schema requirements.',
      400,
      validation.error.flatten()
    );
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), PLAN_TIMEOUT_MS);

  try {
    let res: Response;
    try {
      res = await fetch('/api/plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(validation.data),
        signal: controller.signal,
      });
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') {
        throw new PlanServiceError(
          'TIMEOUT',
          'Plan generation timed out after 25 seconds. Please try again.'
        );
      }
      throw new PlanServiceError(
        'NETWORK_ERROR',
        'Could not connect to the plan generation endpoint. Please check your network connection.'
      );
    }

    if (!res.ok) {
      let errorBody: Record<string, unknown> = {};
      try {
        errorBody = (await res.json()) as Record<string, unknown>;
      } catch {
        // Fallback if response was not JSON
      }

      const errorMessage =
        typeof errorBody.message === 'string'
          ? errorBody.message
          : `Server returned error status ${res.status}`;

      if (res.status === 429) {
        throw new PlanServiceError('RATE_LIMITED', errorMessage, 429);
      }
      if (res.status === 503) {
        throw new PlanServiceError('SERVER_CONFIG_ERROR', errorMessage, 503);
      }
      if (res.status === 400) {
        throw new PlanServiceError(
          'VALIDATION_ERROR',
          errorMessage,
          400,
          errorBody.fieldErrors
        );
      }
      if (res.status === 500 || res.status === 502) {
        throw new PlanServiceError('MODEL_ERROR', errorMessage, res.status);
      }

      throw new PlanServiceError('MODEL_ERROR', errorMessage, res.status);
    }

    const data = await res.json();
    return SmogActionPlanResponseSchema.parse(data);
  } finally {
    clearTimeout(timeoutId);
  }
}
