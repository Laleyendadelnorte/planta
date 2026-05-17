export type EnvironmentalContext = {
  source: "weather_api" | "user_cache" | "none";
  summary: string;
  temperatureC?: number;
  humidityPercent?: number;
  locationLabel?: string;
};

export type VisualSpeciesCandidate = {
  common_name: string;
  scientific_name: string;
  confidence: number;
};

export type VisualSymptomCandidate = {
  slug: string;
  label: string;
  confidence: number;
  evidence: string[];
};

export type VisualAnalysisResult = {
  provider: string;
  status: "completed" | "not_available" | "failed";
  probable_group: string;
  species_candidates: VisualSpeciesCandidate[];
  visible_symptoms: VisualSymptomCandidate[];
  overall_state: {
    label: "saludable" | "bajo estrés" | "signos visibles de problema" | "no concluyente";
    confidence: number;
    summary: string;
  };
  confidence_score: number;
  quality_score: number;
  evidence: string[];
  limitations: string[];
  needs_confirmation: boolean;
  request_more_photos: boolean;
  photo_requests: string[];
  metrics: Record<string, number>;
};

export type EvidenceItem = {
  kind: "symptom" | "context" | "history" | "climate" | "visual" | "knowledge_gap";
  detail: string;
};

export type DiagnosisCandidate = {
  slug: string;
  label: string;
  probability: number;
  description: string;
  causes: string[];
  safeActions: string[];
  escalationSigns: string[];
  contagious: boolean;
  severity: "Leve" | "Moderada" | "Crítica";
  evidence: EvidenceItem[];
  sourceReferences: string[];
};

export type PlantAiStructuredResponse = {
  engineVersion: string;
  mode: "chat" | "diagnosis";
  summaryTitle: string;
  plantIdentification: {
    commonName: string;
    scientificName: string;
    confidence: number;
    plantType: string;
    alternativeSpecies: Array<{
      commonName: string;
      scientificName: string;
      confidence: number;
    }>;
    shouldUpdateProfile?: boolean;
  };
  imageAnalysis: {
    status: "not_available" | "pending" | "completed";
    notes: string;
    confidence: number;
    visibleSymptoms: string[];
    probableGroup?: string;
    overallState?: string;
    requestMorePhotos?: boolean;
    photoRequests?: string[];
  };
  healthAssessment: {
    overallHealth: "healthy" | "needs_attention" | "critical";
    wateringIssues: {
      detected: boolean;
      type: "overwatering" | "underwatering" | "none";
      confidence: number;
      signs: string[];
    };
    lightIssues: {
      detected: boolean;
      type: "too_much" | "too_little" | "none";
      confidence: number;
      signs: string[];
    };
    nutrientIssues: {
      detected: boolean;
      deficiencies: string[];
      confidence: number;
    };
    pestsOrDiseases: {
      detected: boolean;
      types: string[];
      confidence: number;
      severity: "low" | "medium" | "high";
    };
  };
  mainDiagnosis: {
    problem: string;
    description: string;
    probability: number;
  };
  alternatives: Array<{
    problem: string;
    description: string;
    probability: number;
  }>;
  severity: "Leve" | "Moderada" | "Crítica";
  isContagious: boolean;
  confidenceScore: number;
  confidenceLabel: "low" | "medium" | "high";
  evidence: EvidenceItem[];
  causes: string[];
  limitations: string[];
  actionToday: string[];
  actionWeek: {
    description: string;
    steps: string[];
  };
  actionMonth: {
    description: string;
    steps: string[];
  };
  wateringRecommendation: {
    mlPerWatering: string;
    frequency: string;
    adjustmentFactors: {
      temperature: string;
      humidity: string;
      season: string;
    };
    signals: {
      excess: string[];
      defect: string[];
    };
    tips: string[];
  };
  lightRecommendation: {
    idealLight: string;
    currentAssessment: string;
    adjustments: string[];
  };
  ongoingCare: {
    wateringSchedule: {
      spring: string;
      summer: string;
      fall: string;
      winter: string;
      generalTips: string[];
    };
    fertilization: {
      frequency: string;
      type: string;
      applicationMethod: string;
      seasonalAdjustments: string[];
    };
    pruning: {
      frequency: string;
      bestTime: string;
      techniques: string[];
    };
    repotting: {
      frequency: string;
      bestTime: string;
      instructions: string[];
    };
    commonIssues: Array<{ issue: string; solution: string }>;
    seasonalCare: Array<{ season: string; recommendations: string[] }>;
  };
  preventionTips: string[];
  warnings: string[];
  toxicityWarning?: string;
  organicTreatment?: string;
  chemicalTreatment?: string;
  followUpQuestions: string[];
  quickQuestions: string[];
  followUpSchedule?: {
    daysUntilFollowUp: number;
    goal: string;
  };
  closingMessage: string;
  fullTextResponse: string;
  climateContext: EnvironmentalContext;
  sourceReferences: string[];
  needsMoreInfo: {
    needsAdditionalPhotos: boolean;
    photoRequests: string[];
    clarifyingQuestions: string[];
  };
  potMeasurements?: {
    estimatedDiameterCm?: number;
    estimatedHeightCm?: number;
    confidence: number;
    needsCalibration: boolean;
    calibrationInstructions?: string;
  };
  canopyMeasurements?: {
    estimatedAreaCm2?: number;
    confidence: number;
    method: string;
  };
};
