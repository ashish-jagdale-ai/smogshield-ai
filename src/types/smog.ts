import { z } from 'zod';

// ==========================================
// 1. User Profile Input & Schemas
// ==========================================

/** Household demographic category schema */
export const HouseholdTypeSchema = z.enum([
  'solo',
  'family_with_kids',
  'elderly_care',
  'community_group',
]);
export type HouseholdType = z.infer<typeof HouseholdTypeSchema>;

/** Primary daily commute mode schema */
export const CommuteModeSchema = z.enum([
  'car_petrol',
  'two_wheeler',
  'public_transit',
  'walk_cycle',
  'work_from_home',
]);
export type CommuteMode = z.infer<typeof CommuteModeSchema>;

/** Clinical respiratory and cardiovascular sensitivity category schema */
export const HealthSensitivitySchema = z.enum([
  'standard',
  'asthma_respiratory',
  'cardiovascular',
  'pregnant_or_infant',
]);
export type HealthSensitivity = z.infer<typeof HealthSensitivitySchema>;

/** Residential air filtration and envelope setup schema */
export const HomeSetupSchema = z.enum([
  'basic_ventilation',
  'ac_no_purifier',
  'hepa_purifier',
  'older_drafty_home',
]);
export type HomeSetup = z.infer<typeof HomeSetupSchema>;

/**
 * City name validator:
 * - 2 to 80 characters
 * - Strips control characters and script tags
 * - Allows common international geographic characters (letters, spaces, hyphens, periods, apostrophes)
 */
export const CityInputSchema = z
  .string()
  .trim()
  .min(2, { message: 'City name must be at least 2 characters long' })
  .max(80, { message: 'City name cannot exceed 80 characters' })
  .regex(/^[\p{L}\p{M}\s\-'.]+$/u, {
    message: 'City name contains invalid characters. Use letters, spaces, hyphens, or apostrophes only.',
  });

/** Validated user household profile schema */
export const UserProfileInputSchema = z.object({
  city: CityInputSchema,
  householdType: HouseholdTypeSchema,
  commuteMode: CommuteModeSchema,
  sensitivity: HealthSensitivitySchema,
  homeSetup: HomeSetupSchema,
});
export type UserProfileInput = z.infer<typeof UserProfileInputSchema>;

// ==========================================
// 2. Air Quality Live & Hourly Schemas
// ==========================================

/** Hourly aerosol and AQI forecast point schema */
export const HourlyAqiPointSchema = z.object({
  time: z.string(), // ISO string or local hour format
  pm25: z.number().min(0),
  aqi: z.number().min(0),
});
export type HourlyAqiPoint = z.infer<typeof HourlyAqiPointSchema>;

/** Continuous 3-hour sliding safest outdoor window schema */
export const SafestWindowSchema = z.object({
  startHour: z.string(),
  endHour: z.string(),
  avgPm25: z.number().min(0),
});
export type SafestWindow = z.infer<typeof SafestWindowSchema>;

/** Continuous 3-hour sliding peak smog inversion window schema */
export const PeakWindowSchema = z.object({
  startHour: z.string(),
  endHour: z.string(),
  avgPm25: z.number().min(0),
});
export type PeakWindow = z.infer<typeof PeakWindowSchema>;

/** EPA US AQI classification metadata schema */
export const AqiClassificationSchema = z.object({
  label: z.string(),
  severity: z.enum([
    'good',
    'moderate',
    'unhealthy_sensitive',
    'unhealthy',
    'very_unhealthy',
    'hazardous',
  ]),
  guidance: z.string(),
  badgeTone: z.enum(['green', 'yellow', 'orange', 'red', 'purple', 'maroon']),
});
export type AqiClassification = z.infer<typeof AqiClassificationSchema>;

/** Comprehensive real-time and 24h air quality telemetry schema */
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

// ==========================================
// 3. Action Recommendations & Action Plan
// ==========================================

/** Intervention category schema */
export const ActionCategorySchema = z.enum([
  'daily_routine',
  'indoor_hack',
  'sustainable_swap',
]);
export type ActionCategory = z.infer<typeof ActionCategorySchema>;

/** Implementation cost tier schema */
export const CostTierSchema = z.enum(['free', 'low', 'moderate']);
export type CostTier = z.infer<typeof CostTierSchema>;

/** Time-of-day execution window schema */
export const TimeOfDaySchema = z.enum(['morning', 'midday', 'evening', 'all_day']);
export type TimeOfDay = z.infer<typeof TimeOfDaySchema>;

/** Single precision mitigation recommendation schema */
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

/** Full structured response generated by Gemini model */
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

// ==========================================
// 4. API Request Payloads & Error Enums
// ==========================================

/** Payload schema sent to /api/plan endpoint */
export const PlanApiRequestSchema = z.object({
  profile: UserProfileInputSchema,
  airQuality: LiveAirQualityDataSchema,
});
export type PlanApiRequest = z.infer<typeof PlanApiRequestSchema>;

/** Error codes emitted by the Open-Meteo telemetry service */
export type AqiServiceErrorCode =
  | 'CITY_NOT_FOUND'
  | 'INVALID_INPUT'
  | 'TIMEOUT'
  | 'NETWORK_ERROR';

/** Custom typed error for air quality service operations */
export class AqiServiceError extends Error {
  readonly code: AqiServiceErrorCode;
  readonly status?: number;

  constructor(code: AqiServiceErrorCode, message: string, status?: number) {
    super(message);
    this.name = 'AqiServiceError';
    this.code = code;
    this.status = status;
    Object.setPrototypeOf(this, AqiServiceError.prototype);
  }
}

/** Error codes emitted by the AI plan generation service */
export type PlanServiceErrorCode =
  | 'VALIDATION_ERROR'
  | 'RATE_LIMITED'
  | 'SERVER_CONFIG_ERROR'
  | 'MODEL_ERROR'
  | 'TIMEOUT'
  | 'NETWORK_ERROR';

/** Custom typed error for plan generation API operations */
export class PlanServiceError extends Error {
  readonly code: PlanServiceErrorCode;
  readonly status?: number;
  readonly details?: unknown;

  constructor(
    code: PlanServiceErrorCode,
    message: string,
    status?: number,
    details?: unknown
  ) {
    super(message);
    this.name = 'PlanServiceError';
    this.code = code;
    this.status = status;
    this.details = details;
    Object.setPrototypeOf(this, PlanServiceError.prototype);
  }
}
