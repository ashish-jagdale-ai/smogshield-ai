import { GoogleGenAI, Type } from '@google/genai';
import type { IncomingHttpHeaders, IncomingMessage, ServerResponse } from 'http';
import { z } from 'zod';

// ==========================================
// 1. Self-Contained Runtime Zod Schemas & Types
// ==========================================

export const HouseholdTypeSchema = z.enum([
  'solo',
  'family_with_kids',
  'elderly_care',
  'community_group',
]);
export type HouseholdType = z.infer<typeof HouseholdTypeSchema>;

export const CommuteModeSchema = z.enum([
  'car_petrol',
  'two_wheeler',
  'public_transit',
  'walk_cycle',
  'work_from_home',
]);
export type CommuteMode = z.infer<typeof CommuteModeSchema>;

export const HealthSensitivitySchema = z.enum([
  'standard',
  'asthma_respiratory',
  'cardiovascular',
  'pregnant_or_infant',
]);
export type HealthSensitivity = z.infer<typeof HealthSensitivitySchema>;

export const HomeSetupSchema = z.enum([
  'basic_ventilation',
  'ac_no_purifier',
  'hepa_purifier',
  'older_drafty_home',
]);
export type HomeSetup = z.infer<typeof HomeSetupSchema>;

export const CityInputSchema = z
  .string()
  .trim()
  .min(2, { message: 'City name must be at least 2 characters long' })
  .max(80, { message: 'City name cannot exceed 80 characters' })
  .regex(/^[\p{L}\p{M}\s\-'.]+$/u, {
    message: 'City name contains invalid characters. Use letters, spaces, hyphens, or apostrophes only.',
  });

export const UserProfileInputSchema = z.object({
  city: CityInputSchema,
  householdType: HouseholdTypeSchema,
  commuteMode: CommuteModeSchema,
  sensitivity: HealthSensitivitySchema,
  homeSetup: HomeSetupSchema,
});
export type UserProfileInput = z.infer<typeof UserProfileInputSchema>;

export const HourlyAqiPointSchema = z.object({
  time: z.string(),
  pm25: z.number().min(0),
  aqi: z.number().min(0),
});
export type HourlyAqiPoint = z.infer<typeof HourlyAqiPointSchema>;

export const SafestWindowSchema = z.object({
  startHour: z.string(),
  endHour: z.string(),
  avgPm25: z.number().min(0),
});
export type SafestWindow = z.infer<typeof SafestWindowSchema>;

export const PeakWindowSchema = z.object({
  startHour: z.string(),
  endHour: z.string(),
  avgPm25: z.number().min(0),
});
export type PeakWindow = z.infer<typeof PeakWindowSchema>;

export const LiveAirQualityDataSchema = z.object({
  city: z.string(),
  country: z.string(),
  admin1: z.string().optional(),
  latitude: z.number(),
  longitude: z.number(),
  currentPm25: z.number().min(0),
  currentPm10: z.number().min(0),
  currentAqi: z.number().min(0),
  currentNo2: z.number().min(0),
  severityBand: z.string(),
  hourly: z.array(HourlyAqiPointSchema).min(1),
  safestWindow: SafestWindowSchema,
  peakWindow: PeakWindowSchema.optional(),
  fetchedAt: z.string().datetime(),
});
export type LiveAirQualityData = z.infer<typeof LiveAirQualityDataSchema>;

export const ActionCategorySchema = z.enum([
  'daily_routine',
  'indoor_hack',
  'sustainable_swap',
]);
export type ActionCategory = z.infer<typeof ActionCategorySchema>;

export const CostTierSchema = z.enum(['free', 'low', 'moderate']);
export type CostTier = z.infer<typeof CostTierSchema>;

export const TimeOfDaySchema = z.enum(['morning', 'midday', 'evening', 'all_day']);
export type TimeOfDay = z.infer<typeof TimeOfDaySchema>;

export const ActionRecommendationSchema = z.object({
  id: z.string(),
  category: ActionCategorySchema,
  title: z.string().min(3),
  actionStep: z.string().min(10),
  directImpactExplanation: z.string().min(10),
  estimatedCo2SavedKgPerDay: z.number().min(0).max(15),
  estimatedPm25ReductionPct: z.number().min(0).max(60),
  costTier: CostTierSchema,
  timeOfDay: TimeOfDaySchema,
});
export type ActionRecommendation = z.infer<typeof ActionRecommendationSchema>;

export const SmogActionPlanResponseSchema = z.object({
  summary: z.string().min(15),
  smogRiskReason: z.string().min(15),
  recommendations: z
    .array(ActionRecommendationSchema)
    .min(3)
    .refine(
      (items) => {
        const categories = new Set(items.map((i) => i.category));
        return (
          categories.has('daily_routine') &&
          categories.has('indoor_hack') &&
          categories.has('sustainable_swap')
        );
      },
      { message: 'Must contain recommendations across all 3 categories' }
    ),
  communityTip: z.string().min(10),
  promptPreview: z.string(),
  modelUsed: z.string(),
  generatedAt: z.string().datetime(),
});
export type SmogActionPlanResponse = z.infer<typeof SmogActionPlanResponseSchema>;

export const PlanApiRequestSchema = z.object({
  profile: UserProfileInputSchema,
  airQuality: LiveAirQualityDataSchema,
});
export type PlanApiRequest = z.infer<typeof PlanApiRequestSchema>;

// ==========================================
// 2. Serverless Request / Response Interfaces
// ==========================================

export interface VercelApiRequest extends IncomingMessage {
  query?: Partial<Record<string, string | string[]>>;
  cookies?: Partial<Record<string, string>>;
  body?: unknown;
  headers: IncomingHttpHeaders;
}

export interface VercelApiResponse extends ServerResponse {
  status(statusCode: number): this;
  json(data: unknown): this;
  send(data: unknown): this;
}

// In-memory sliding window rate limiter: 20 requests per 10 minutes per IP
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 20;
const ipRequestTimestamps = new Map<string, number[]>();

function isRateLimited(clientIp: string): boolean {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;

  const timestamps = ipRequestTimestamps.get(clientIp) ?? [];
  const validTimestamps = timestamps.filter((t) => t > windowStart);

  if (validTimestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    ipRequestTimestamps.set(clientIp, validTimestamps);
    return true;
  }

  validTimestamps.push(now);
  ipRequestTimestamps.set(clientIp, validTimestamps);
  return false;
}

function getClientIp(req: VercelApiRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') {
    return forwarded.split(',')[0]?.trim() || '127.0.0.1';
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0]?.split(',')[0]?.trim() || '127.0.0.1';
  }
  return req.socket.remoteAddress || '127.0.0.1';
}

// ==========================================
// 3. Main Serverless Handler
// ==========================================

export default async function handler(
  req: VercelApiRequest,
  res: VercelApiResponse
): Promise<void> {
  // 1. Enforce POST only
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({
      error: 'Method Not Allowed',
      message: `HTTP ${req.method ?? 'UNKNOWN'} is not supported on this endpoint. Use POST.`,
    });
    return;
  }

  // 2. Rate limiting check
  const clientIp = getClientIp(req);
  if (isRateLimited(clientIp)) {
    res.status(429).json({
      error: 'Rate Limit Exceeded',
      message: 'Maximum 20 plan generation requests allowed per 10 minutes per IP.',
    });
    return;
  }

  // 3. Request body validation with Zod
  const parseResult = PlanApiRequestSchema.safeParse(req.body);
  if (!parseResult.success) {
    res.status(400).json({
      error: 'Invalid Request Payload',
      message: 'Provided profile or air quality snapshot failed schema validation.',
      fieldErrors: parseResult.error.flatten(),
    });
    return;
  }

  const { profile, airQuality } = parseResult.data;

  // 4. Server environment configuration check
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '' || apiKey.includes('your_google_ai_studio_api_key_here')) {
    res.status(503).json({
      error: 'Server Configuration Error',
      message:
        'The Gemini API Key is not configured on the server. Please set GEMINI_API_KEY in .env.local.',
    });
    return;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    // 5. Construct comprehensive domain context & prompt
    const promptPreview = [
      `Target City: ${airQuality.city}, ${airQuality.country}`,
      `Current PM2.5: ${airQuality.currentPm25} µg/m³ (US AQI: ${airQuality.currentAqi} - ${airQuality.severityBand})`,
      `Safest Outdoor Window: ${airQuality.safestWindow.startHour} to ${airQuality.safestWindow.endHour} (Avg PM2.5: ${airQuality.safestWindow.avgPm25} µg/m³)`,
      `Household Profile: ${profile.householdType} | Sensitivity: ${profile.sensitivity}`,
      `Commute Mode: ${profile.commuteMode} | Home Setup: ${profile.homeSetup}`,
    ].join(' | ');

    const systemPrompt = `You are an elite urban environmental health physician and sustainability engineer specializing in severe winter smog mitigation.
Your task is to produce a hyper-targeted, scientifically defensible, and actionable Smog Action Plan for a household.

User Profile:
- Location: ${airQuality.city}, ${airQuality.country} (Coordinates: ${airQuality.latitude}, ${airQuality.longitude})
- Current Particulate Pollution: PM2.5 ${airQuality.currentPm25} µg/m³, PM10 ${airQuality.currentPm10} µg/m³, US AQI ${airQuality.currentAqi} (${airQuality.severityBand}), NO2 ${airQuality.currentNo2} µg/m³
- Computed Safest Outdoor Air Window: ${airQuality.safestWindow.startHour} to ${airQuality.safestWindow.endHour} (Expected avg PM2.5: ${airQuality.safestWindow.avgPm25} µg/m³)
- Household Structure: ${profile.householdType}
- Clinical Sensitivity: ${profile.sensitivity}
- Daily Commute Mode: ${profile.commuteMode}
- Home Air Setup: ${profile.homeSetup}

Requirements for the Action Plan:
1. Provide a sharp, empathetic 2-3 sentence 'summary'.
2. In 'smogRiskReason', explain the physical winter weather dynamics (e.g. thermal inversion, nocturnal cooling, stagnant winds) and local emission factors exacerbating particulate buildup in this region.
3. Generate EXACTLY 9 'recommendations' (strictly 3 per category):
   - Category 'daily_routine': 3 actions adapting outdoor movement, school/work commute timing around the safest window, and physical exertion limits.
   - Category 'indoor_hack': 3 practical indoor containment steps (filtration, wet-mopping, ventilation sealing, door draft snakes, safe cooking methods tailored to home setup).
   - Category 'sustainable_swap': 3 emissions-cutting alternatives targeting the user's specific commute and heating/energy profile that lower community-level pollution.
4. For EVERY recommendation:
   - 'title': Concise title (under 8 words).
   - 'actionStep': Clear, concrete instruction with specific timing or equipment specs.
   - 'directImpactExplanation': Rigorously explain WHY this helps their personal respiratory/cardiovascular health AND/OR cuts urban emissions.
   - 'estimatedCo2SavedKgPerDay': Realistic number between 0.0 and 15.0 kg CO2/day.
   - 'estimatedPm25ReductionPct': Realistic percentage between 5 and 60% reduction in personal exposure for this vector.
   - 'costTier': 'free', 'low', or 'moderate'.
   - 'timeOfDay': 'morning', 'midday', 'evening', or 'all_day'.
5. 'communityTip': 1 actionable neighborhood-level tip (e.g., stopping leaf/waste burning, reporting industrial flare-ups, carpooling networks).`;

    // Strict Gemini Response Schema matching SmogActionPlanResponse
    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        smogRiskReason: { type: Type.STRING },
        recommendations: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              category: {
                type: Type.STRING,
                enum: ['daily_routine', 'indoor_hack', 'sustainable_swap'],
              },
              title: { type: Type.STRING },
              actionStep: { type: Type.STRING },
              directImpactExplanation: { type: Type.STRING },
              estimatedCo2SavedKgPerDay: { type: Type.NUMBER },
              estimatedPm25ReductionPct: { type: Type.NUMBER },
              costTier: {
                type: Type.STRING,
                enum: ['free', 'low', 'moderate'],
              },
              timeOfDay: {
                type: Type.STRING,
                enum: ['morning', 'midday', 'evening', 'all_day'],
              },
            },
            required: [
              'id',
              'category',
              'title',
              'actionStep',
              'directImpactExplanation',
              'estimatedCo2SavedKgPerDay',
              'estimatedPm25ReductionPct',
              'costTier',
              'timeOfDay',
            ],
          },
        },
        communityTip: { type: Type.STRING },
      },
      required: ['summary', 'smogRiskReason', 'recommendations', 'communityTip'],
    };

    // Strict Gemini 3.x compliance: strip unsupported parameters (temperature, topP, topK, thinkingBudget)
    const genConfig = {
      responseMimeType: 'application/json',
      responseSchema,
    };

    let responseText: string | undefined;
    let actualModelUsed = 'gemini-3.8-flash';

    try {
      const primaryResponse = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: [
          {
            role: 'user',
            parts: [{ text: systemPrompt }],
          },
        ],
        config: genConfig,
      });
      responseText = primaryResponse.text;
    } catch (primaryErr: unknown) {
      const errStr = primaryErr instanceof Error ? primaryErr.message : String(primaryErr);
      const isTransient =
        errStr.includes('503') ||
        errStr.includes('429') ||
        errStr.includes('UNAVAILABLE') ||
        errStr.includes('RESOURCE_EXHAUSTED') ||
        errStr.includes('overloaded');

      if (isTransient) {
        // Automatic fallback: wait 700ms and retry with gemini-3.5-flash-lite
        await new Promise((resolve) => setTimeout(resolve, 700));
        try {
          const fallbackResponse = await ai.models.generateContent({
            model: 'gemini-3.5-flash-lite',
            contents: [
              {
                role: 'user',
                parts: [{ text: systemPrompt }],
              },
            ],
            config: genConfig,
          });
          responseText = fallbackResponse.text;
          actualModelUsed = 'gemini-3.5-flash-lite';
        } catch {
          throw new Error('AI advisor is temporarily busy—please retry in a few seconds.');
        }
      } else {
        throw primaryErr;
      }
    }

    if (!responseText) {
      res.status(502).json({
        error: 'Model Generation Error',
        message: 'The AI model returned an empty response. Please retry.',
      });
      return;
    }

    const rawJson = JSON.parse(responseText) as Record<string, unknown>;

    // Ensure recommendations have IDs if the model didn't supply unique ones
    const rawRecs = Array.isArray(rawJson.recommendations)
      ? (rawJson.recommendations as Partial<ActionRecommendation>[])
      : [];

    const recommendations: ActionRecommendation[] = rawRecs.map((rec, idx) => ({
      id: typeof rec.id === 'string' && rec.id.length > 0 ? rec.id : `rec-${idx + 1}`,
      category: rec.category ?? (idx % 3 === 0 ? 'daily_routine' : idx % 3 === 1 ? 'indoor_hack' : 'sustainable_swap'),
      title: rec.title ?? 'Targeted Smog Mitigation Step',
      actionStep: rec.actionStep ?? 'Implement proactive outdoor reduction and indoor containment.',
      directImpactExplanation:
        rec.directImpactExplanation ??
        'Significantly reduces inhalation of fine airborne particulates and reduces municipal emissions.',
      estimatedCo2SavedKgPerDay:
        typeof rec.estimatedCo2SavedKgPerDay === 'number'
          ? Math.min(15, Math.max(0, rec.estimatedCo2SavedKgPerDay))
          : 0,
      estimatedPm25ReductionPct:
        typeof rec.estimatedPm25ReductionPct === 'number'
          ? Math.min(60, Math.max(0, rec.estimatedPm25ReductionPct))
          : 15,
      costTier: rec.costTier ?? 'low',
      timeOfDay: rec.timeOfDay ?? 'all_day',
    }));

    const planPayload: SmogActionPlanResponse = {
      summary: String(rawJson.summary || ''),
      smogRiskReason: String(rawJson.smogRiskReason || ''),
      recommendations,
      communityTip: String(rawJson.communityTip || ''),
      promptPreview,
      modelUsed: actualModelUsed,
      generatedAt: new Date().toISOString(),
    };

    // 6. Runtime validation with Zod
    const validatedPlan = SmogActionPlanResponseSchema.parse(planPayload);

    res.status(200).json(validatedPlan);
  } catch (err: unknown) {
    const rawMsg = err instanceof Error ? err.message : 'Unknown generation failure';
    let cleanMessage = rawMsg;
    if (
      rawMsg.includes('503') ||
      rawMsg.includes('429') ||
      rawMsg.includes('UNAVAILABLE') ||
      rawMsg.includes('busy')
    ) {
      cleanMessage = 'AI advisor is temporarily busy—please retry in a few seconds.';
    } else if (
      rawMsg.includes('API_KEY') ||
      rawMsg.includes('apiKey') ||
      rawMsg.includes('unregistered') ||
      rawMsg.includes('PERMISSION_DENIED')
    ) {
      cleanMessage = 'Gemini API authentication issue. Please verify your GEMINI_API_KEY.';
    }
    res.status(500).json({
      error: 'Plan Generation Failed',
      message: cleanMessage,
    });
  }
}
