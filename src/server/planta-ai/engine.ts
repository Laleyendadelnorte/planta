import type { Plant, PlantMessage } from "@prisma/client";

import {
  getPlantProfileByName,
  normalizeText,
  plantCareProfiles,
  symptomRules,
} from "~/server/planta-ai/knowledge-base";
import type {
  DiagnosisCandidate,
  EnvironmentalContext,
  EvidenceItem,
  PlantAiStructuredResponse,
  VisualAnalysisResult,
} from "~/server/planta-ai/types";

const ENGINE_VERSION = "planta-ai-expert-v0.2-vision";

type BuildPlantAiResponseInput = {
  mode: "chat" | "diagnosis";
  userMessage: string;
  plant?: Plant | null;
  history?: PlantMessage[];
  environmentalContext?: EnvironmentalContext;
  imageKeys?: string[];
  userProvidedSpecies?: string | null;
  anonymousContext?: {
    potSize?: string | null;
    substrate?: string | null;
    location?: string | null;
    climate?: string | null;
  };
  visualAnalyses?: VisualAnalysisResult[];
};

export function buildPlantAiResponse(
  input: BuildPlantAiResponseInput,
): PlantAiStructuredResponse {
  const primaryVisualAnalysis = pickPrimaryVisualAnalysis(input.visualAnalyses);
  const combinedText = normalizeText(
    [
      input.userMessage,
      input.plant?.plantName,
      input.plant?.speciesCommon,
      input.plant?.speciesScientific,
      input.plant?.notes,
      input.anonymousContext?.substrate,
      input.anonymousContext?.location,
      input.anonymousContext?.climate,
      ...flattenVisualKeywords(input.visualAnalyses),
      ...(input.history?.slice(-4).map((message) => message.text) ?? []),
    ]
      .filter(Boolean)
      .join(" "),
  );

  const plantProfile = getPlantProfileByName(
    input.plant?.speciesCommon ??
      input.plant?.speciesScientific ??
      primaryVisualAnalysis?.species_candidates[0]?.common_name ??
      input.userProvidedSpecies ??
      input.plant?.plantName ??
      input.userMessage,
  );

  const plantIdentificationConfidence = calculateIdentificationConfidence({
    plant: input.plant,
    userMessage: input.userMessage,
    profileSlug: plantProfile.slug,
    visualAnalysis: primaryVisualAnalysis,
  });

  const candidates = buildCandidates(
    combinedText,
    plantProfile,
    input.environmentalContext,
    input.visualAnalyses,
  );
  const sortedCandidates = candidates.sort((left, right) => right.probability - left.probability);
  const mainCandidate = sortedCandidates[0] ?? buildFallbackCandidate(plantProfile);
  const alternatives = sortedCandidates.slice(1, 3);

  const evidence = dedupeEvidence([
    ...mainCandidate.evidence,
    ...buildVisualEvidence(input.visualAnalyses),
    ...buildContextEvidence(input.plant, input.environmentalContext, input.anonymousContext),
  ]);

  const limitations = buildLimitations({
    plant: input.plant,
    imageKeys: input.imageKeys,
    environmentalContext: input.environmentalContext,
    identificationConfidence: plantIdentificationConfidence,
    candidateCount: sortedCandidates.length,
    visualAnalyses: input.visualAnalyses,
  });

  const confidenceScore = computeConfidenceScore(mainCandidate, evidence, limitations);
  const confidenceLabel = confidenceScore >= 75 ? "high" : confidenceScore >= 50 ? "medium" : "low";
  const severity = mainCandidate.severity;
  const overallHealth =
    severity === "Crítica" ? "critical" : severity === "Moderada" ? "needs_attention" : "healthy";

  const wateringType =
    mainCandidate.slug === "overwatering"
      ? "overwatering"
      : mainCandidate.slug === "underwatering"
        ? "underwatering"
        : "none";
  const lightType =
    mainCandidate.slug === "too-much-light"
      ? "too_much"
      : mainCandidate.slug === "too-little-light"
        ? "too_little"
        : "none";

  const wateringRecommendation = buildWateringRecommendation(
    plantProfile,
    input.plant,
    input.environmentalContext,
    wateringType,
  );
  const lightRecommendation = buildLightRecommendation(plantProfile, input.plant, mainCandidate.slug);
  const followUpQuestions = buildFollowUpQuestions(mainCandidate.slug, limitations, input.mode);
  const actionToday = buildActionToday(mainCandidate, plantProfile, limitations);
  const actionWeek = buildActionWeek(mainCandidate);
  const actionMonth = buildActionMonth(plantProfile, mainCandidate.slug);
  const sourceReferences = dedupeStrings([
    ...mainCandidate.sourceReferences,
    ...plantProfile.sources,
    ...(primaryVisualAnalysis ? [primaryVisualAnalysis.provider] : []),
  ]);

  const response: PlantAiStructuredResponse = {
    engineVersion: ENGINE_VERSION,
    mode: input.mode,
    summaryTitle:
      input.mode === "chat"
        ? `Analisis para ${input.plant?.plantName ?? "tu planta"}`
        : "Diagnostico inicial de planta",
    plantIdentification: {
      commonName:
        primaryVisualAnalysis?.species_candidates[0]?.common_name ??
        plantProfile.commonNames[0] ??
        "Planta no identificada",
      scientificName:
        primaryVisualAnalysis?.species_candidates[0]?.scientific_name ?? plantProfile.scientificName,
      confidence: plantIdentificationConfidence,
      plantType: plantProfile.category,
      alternativeSpecies: buildAlternativeSpecies(plantProfile.slug, primaryVisualAnalysis),
      shouldUpdateProfile:
        input.mode === "chat"
          ? false
          : plantIdentificationConfidence >= 70 && plantProfile.slug !== "generic-houseplant",
    },
    imageAnalysis: {
      status: primaryVisualAnalysis?.status ?? (input.imageKeys?.length ? "pending" : "not_available"),
      notes: buildImageAnalysisNotes(primaryVisualAnalysis, input.imageKeys),
      confidence: Math.round((primaryVisualAnalysis?.confidence_score ?? 0) * 100),
      visibleSymptoms: primaryVisualAnalysis?.visible_symptoms.map((symptom) => symptom.label) ?? [],
      probableGroup: primaryVisualAnalysis?.probable_group,
      overallState: primaryVisualAnalysis?.overall_state.label,
      requestMorePhotos: primaryVisualAnalysis?.request_more_photos,
      photoRequests: primaryVisualAnalysis?.photo_requests,
    },
    healthAssessment: {
      overallHealth,
      wateringIssues: {
        detected: wateringType !== "none",
        type: wateringType,
        confidence: wateringType !== "none" ? mainCandidate.probability : 20,
        signs:
          wateringType !== "none"
            ? mainCandidate.evidence
                .filter((item) => item.kind === "symptom" || item.kind === "visual")
                .map((item) => item.detail)
            : [],
      },
      lightIssues: {
        detected: lightType !== "none",
        type: lightType,
        confidence: lightType !== "none" ? mainCandidate.probability : 20,
        signs:
          lightType !== "none"
            ? mainCandidate.evidence
                .filter((item) => item.kind === "symptom" || item.kind === "visual")
                .map((item) => item.detail)
            : [],
      },
      nutrientIssues: {
        detected: mainCandidate.slug === "nutrient-deficiency",
        deficiencies: mainCandidate.slug === "nutrient-deficiency" ? ["posible desequilibrio nutricional"] : [],
        confidence: mainCandidate.slug === "nutrient-deficiency" ? mainCandidate.probability : 20,
      },
      pestsOrDiseases: {
        detected: mainCandidate.slug === "pests" || mainCandidate.slug === "fungal-leaf-spot",
        types:
          mainCandidate.slug === "pests"
            ? ["plaga no especificada"]
            : mainCandidate.slug === "fungal-leaf-spot"
              ? ["posible enfermedad foliar"]
              : [],
        confidence:
          mainCandidate.slug === "pests" || mainCandidate.slug === "fungal-leaf-spot"
            ? mainCandidate.probability
            : 20,
        severity: severity === "Crítica" ? "high" : severity === "Moderada" ? "medium" : "low",
      },
    },
    mainDiagnosis: {
      problem: mainCandidate.label,
      description: mainCandidate.description,
      probability: mainCandidate.probability,
    },
    alternatives: alternatives.map((candidate) => ({
      problem: candidate.label,
      description: candidate.description,
      probability: candidate.probability,
    })),
    severity,
    isContagious: mainCandidate.contagious,
    confidenceScore,
    confidenceLabel,
    evidence,
    causes: mainCandidate.causes,
    limitations,
    actionToday,
    actionWeek,
    actionMonth,
    wateringRecommendation,
    lightRecommendation,
    ongoingCare: {
      wateringSchedule: {
        spring: plantProfile.watering.spring,
        summer: plantProfile.watering.summer,
        fall: plantProfile.watering.fall,
        winter: plantProfile.watering.winter,
        generalTips: plantProfile.watering.tips,
      },
      fertilization: plantProfile.fertilization,
      pruning: plantProfile.pruning,
      repotting: plantProfile.repotting,
      commonIssues: plantProfile.commonIssues,
      seasonalCare: plantProfile.seasonalCare,
    },
    preventionTips: plantProfile.preventionTips,
    warnings: buildWarnings(mainCandidate, plantProfile, confidenceLabel, primaryVisualAnalysis),
    toxicityWarning: plantProfile.toxicityWarning,
    organicTreatment:
      mainCandidate.slug === "pests"
        ? "Lava hojas, revisa enves y repite manejo suave cada 4-7 dias segun la plaga observada."
        : undefined,
    chemicalTreatment:
      mainCandidate.slug === "pests" || mainCandidate.slug === "fungal-leaf-spot"
        ? "Evita tratamientos quimicos sin confirmar el agente causal y sin revisar compatibilidad con la especie."
        : undefined,
    followUpQuestions,
    quickQuestions: followUpQuestions.slice(0, 3),
    followUpSchedule:
      severity === "Crítica"
        ? { daysUntilFollowUp: 2, goal: "Confirmar si la planta deja de empeorar" }
        : severity === "Moderada"
          ? { daysUntilFollowUp: 5, goal: "Revisar respuesta al ajuste de cuidados" }
          : { daysUntilFollowUp: 10, goal: "Verificar estabilidad y crecimiento" },
    closingMessage: buildClosingMessage(confidenceLabel),
    fullTextResponse: "",
    climateContext:
      input.environmentalContext ?? {
        source: "none",
        summary: "Sin datos climaticos en tiempo real.",
      },
    sourceReferences,
    needsMoreInfo: {
      needsAdditionalPhotos:
        (Boolean(input.imageKeys?.length) && confidenceScore < 65) ||
        Boolean(primaryVisualAnalysis?.request_more_photos),
      photoRequests:
        primaryVisualAnalysis?.photo_requests?.length
          ? primaryVisualAnalysis.photo_requests
          : confidenceScore < 65
            ? ["foto completa de la planta", "foto cercana de hojas o tallos afectados"].slice(
                0,
                input.imageKeys?.length ? 2 : 0,
              )
            : [],
      clarifyingQuestions: followUpQuestions.slice(0, 2),
    },
    potMeasurements: {
      estimatedDiameterCm: input.plant?.potDiameterCm ?? undefined,
      estimatedHeightCm: input.plant?.potHeightCm ?? undefined,
      confidence: input.plant?.potDiameterCm || input.plant?.potHeightCm ? 75 : 10,
      needsCalibration: !(input.plant?.potDiameterCm || input.plant?.potHeightCm),
      calibrationInstructions:
        input.plant?.potDiameterCm || input.plant?.potHeightCm
          ? undefined
          : "Mide diametro y altura de la maceta para afinar el riego.",
    },
    canopyMeasurements: {
      estimatedAreaCm2: input.plant?.canopyAreaCm2 ?? undefined,
      confidence: input.plant?.canopyAreaCm2 ? 70 : 10,
      method: input.plant?.canopyAreaCm2 ? "manual/guardado" : "sin medicion fiable",
    },
  };

  response.fullTextResponse = buildNarrativeResponse(response, plantProfile);
  return response;
}

function buildCandidates(
  combinedText: string,
  plantProfile: ReturnType<typeof getPlantProfileByName>,
  environmentalContext?: EnvironmentalContext,
  visualAnalyses?: VisualAnalysisResult[],
): DiagnosisCandidate[] {
  const candidates: DiagnosisCandidate[] = [];
  const primaryVisualAnalysis = pickPrimaryVisualAnalysis(visualAnalyses);

  for (const rule of symptomRules) {
    let score = 0;
    const evidence: EvidenceItem[] = [];

    for (const keyword of rule.symptomKeywords) {
      if (combinedText.includes(normalizeText(keyword))) {
        score += 18;
        evidence.push({ kind: "symptom", detail: `Se menciono o insinuo: ${keyword}` });
      }
    }

    for (const keyword of rule.contextKeywords ?? []) {
      if (combinedText.includes(normalizeText(keyword))) {
        score += 10;
        evidence.push({ kind: "context", detail: `Contexto compatible: ${keyword}` });
      }
    }

    for (const keyword of rule.contradictoryKeywords ?? []) {
      if (combinedText.includes(normalizeText(keyword))) {
        score -= 9;
      }
    }

    for (const symptom of primaryVisualAnalysis?.visible_symptoms ?? []) {
      if (matchesVisualSymptom(rule, symptom.slug, symptom.label)) {
        score += Math.round(symptom.confidence * 25);
        evidence.push({
          kind: "visual",
          detail: `La imagen sugirio ${symptom.label} con ${(symptom.confidence * 100).toFixed(0)}% de confianza.`,
        });
      }
    }

    if (environmentalContext?.temperatureC && rule.slug === "underwatering" && environmentalContext.temperatureC >= 30) {
      score += 8;
      evidence.push({
        kind: "climate",
        detail: `La temperatura actual ronda ${environmentalContext.temperatureC}C, lo que acelera secado.`,
      });
    }

    if (environmentalContext?.humidityPercent && rule.slug === "fungal-leaf-spot" && environmentalContext.humidityPercent >= 75) {
      score += 7;
      evidence.push({
        kind: "climate",
        detail: "La humedad ambiental alta puede favorecer lesiones foliares.",
      });
    }

    if (score > 0) {
      const probability = Math.min(92, Math.max(28, score));
      candidates.push({
        slug: rule.slug,
        label: rule.label,
        probability,
        description: `${rule.description} Segun el perfil de ${plantProfile.commonNames[0]}, conviene validar primero las causas mas reversibles.`,
        causes: rule.causes,
        safeActions: rule.safeActions,
        escalationSigns: rule.escalationSigns,
        contagious: rule.contagious,
        severity: probability >= 80 ? escalateSeverity(rule.severityBias) : rule.severityBias,
        evidence,
        sourceReferences: dedupeStrings([...rule.sources, ...plantProfile.sources]),
      });
    }
  }

  if (candidates.length === 0) {
    candidates.push(buildFallbackCandidate(plantProfile));
  }

  return candidates;
}

function buildFallbackCandidate(profile: ReturnType<typeof getPlantProfileByName>): DiagnosisCandidate {
  return {
    slug: "insufficient-evidence",
    label: "Informacion insuficiente para un diagnostico solido",
    probability: 38,
    description:
      "Todavia no hay evidencia suficiente para senalar una causa principal con seguridad. Por ahora conviene evitar cambios agresivos y completar contexto.",
    causes: ["sintomas poco especificos", "falta de confirmacion visual", "especie aun no confirmada"],
    safeActions: ["observar evolucion 3-5 dias", "medir humedad antes de regar", "aportar mejores fotos y contexto"],
    escalationSigns: ["avance rapido de manchas", "tejido blando", "caida acelerada de hojas"],
    contagious: false,
    severity: "Leve",
    evidence: [{ kind: "knowledge_gap", detail: "Los datos actuales no discriminan bien entre varias causas posibles." }],
    sourceReferences: profile.sources,
  };
}

function buildContextEvidence(
  plant?: Plant | null,
  environmentalContext?: EnvironmentalContext,
  anonymousContext?: BuildPlantAiResponseInput["anonymousContext"],
): EvidenceItem[] {
  const evidence: EvidenceItem[] = [];

  if (plant?.locationType) {
    evidence.push({ kind: "context", detail: `La planta esta registrada en ${plant.locationType}.` });
  }
  if (typeof plant?.sunExposureHours === "number") {
    evidence.push({ kind: "context", detail: `Se registran ${plant.sunExposureHours} horas de sol directo.` });
  }
  if (plant?.wateringFrequency) {
    evidence.push({ kind: "history", detail: `Frecuencia de riego guardada: ${plant.wateringFrequency}.` });
  }
  if (anonymousContext?.location) {
    evidence.push({ kind: "context", detail: `Ubicacion reportada: ${anonymousContext.location}.` });
  }
  if (anonymousContext?.climate) {
    evidence.push({ kind: "context", detail: `Clima reportado: ${anonymousContext.climate}.` });
  }
  if (environmentalContext?.summary) {
    evidence.push({ kind: "climate", detail: environmentalContext.summary });
  }

  return evidence;
}

function buildLimitations(input: {
  plant?: Plant | null;
  imageKeys?: string[];
  environmentalContext?: EnvironmentalContext;
  identificationConfidence: number;
  candidateCount: number;
  visualAnalyses?: VisualAnalysisResult[];
}): string[] {
  const limitations: string[] = [];
  const primaryVisualAnalysis = pickPrimaryVisualAnalysis(input.visualAnalyses);

  if (input.identificationConfidence < 70) {
    limitations.push("La especie no esta confirmada con alta confianza.");
  }
  if (input.imageKeys?.length) {
    if (!primaryVisualAnalysis) {
      limitations.push("Hay imagenes adjuntas, pero no se pudo completar lectura visual estructurada.");
    } else {
      limitations.push(...primaryVisualAnalysis.limitations);
    }
  }
  if (!input.environmentalContext || input.environmentalContext.source === "none") {
    limitations.push("No hay clima en tiempo real suficientemente confiable para afinar al maximo el consejo.");
  }
  if (input.candidateCount <= 1) {
    limitations.push("Los sintomas disponibles son poco discriminativos y obligan a mantener hipotesis abiertas.");
  }
  if (!(input.plant?.potDiameterCm || input.plant?.potHeightCm)) {
    limitations.push("Faltan medidas de maceta para ajustar mejor la dosis de riego.");
  }

  return dedupeStrings(limitations);
}

function computeConfidenceScore(
  mainCandidate: DiagnosisCandidate,
  evidence: EvidenceItem[],
  limitations: string[],
): number {
  const evidenceBoost = Math.min(16, evidence.length * 2);
  const limitationPenalty = Math.min(28, limitations.length * 6);
  return Math.max(25, Math.min(92, Math.round(mainCandidate.probability + evidenceBoost - limitationPenalty)));
}

function buildWateringRecommendation(
  profile: ReturnType<typeof getPlantProfileByName>,
  plant?: Plant | null,
  environmentalContext?: EnvironmentalContext,
  wateringType?: "overwatering" | "underwatering" | "none",
) {
  const potVolume = plant?.potVolumeLiters ?? estimatePotVolumeFromPlant(plant);
  const baseMl = Math.max(60, Math.round(potVolume * profile.watering.baselineMlPerLiter));
  const tempAdjustment =
    typeof environmentalContext?.temperatureC === "number" && environmentalContext.temperatureC >= 30
      ? "si supera 30C, considera subir 10-15% la frecuencia solo si el sustrato seca mas rapido"
      : "si el ambiente esta fresco, no aumentes el riego sin comprobar secado";
  const humidityAdjustment =
    typeof environmentalContext?.humidityPercent === "number" && environmentalContext.humidityPercent <= 40
      ? "con humedad baja, la planta puede secar mas rapido"
      : "con humedad alta, el secado suele ser mas lento";

  let frequency = profile.watering.spring;
  if (wateringType === "overwatering") {
    frequency = "espera a que el sustrato pierda humedad real antes del proximo riego; luego retoma un intervalo mas largo que el actual";
  } else if (wateringType === "underwatering") {
    frequency = "haz un riego profundo ahora y luego vuelve a un intervalo un poco mas corto, validando secado entre riegos";
  }

  return {
    mlPerWatering: `${baseMl}-${Math.round(baseMl * 1.15)} ml`,
    frequency,
    adjustmentFactors: {
      temperature: tempAdjustment,
      humidity: humidityAdjustment,
      season: `usa como base: primavera ${profile.watering.spring}; verano ${profile.watering.summer}; otono ${profile.watering.fall}; invierno ${profile.watering.winter}`,
    },
    signals: {
      excess: profile.watering.signalsExcess,
      defect: profile.watering.signalsDefect,
    },
    tips: profile.watering.tips,
  };
}

function buildLightRecommendation(
  profile: ReturnType<typeof getPlantProfileByName>,
  plant?: Plant | null,
  hypothesisSlug?: string,
) {
  const currentAssessment =
    hypothesisSlug === "too-much-light"
      ? "hay senales compatibles con luz demasiado agresiva"
      : hypothesisSlug === "too-little-light"
        ? "hay senales compatibles con luz insuficiente"
        : plant?.lightCondition
          ? `condicion registrada: ${plant.lightCondition}`
          : "sin medicion objetiva de luz; usar recomendacion conservadora";

  const adjustments =
    hypothesisSlug === "too-much-light"
      ? ["mueve la planta a luz filtrada", "evita sol fuerte de mediodia mientras se estabiliza"]
      : hypothesisSlug === "too-little-light"
        ? ["acercala gradualmente a una ventana luminosa", "rota la maceta semanalmente"]
        : ["manten luz estable y observa brotes nuevos", "evita cambios bruscos de exposicion"];

  return {
    idealLight: profile.idealLight,
    currentAssessment,
    adjustments,
  };
}

function buildFollowUpQuestions(
  hypothesisSlug: string,
  limitations: string[],
  mode: "chat" | "diagnosis",
): string[] {
  const questions: string[] = [];

  if (hypothesisSlug === "overwatering" || hypothesisSlug === "underwatering") {
    questions.push("Como se siente el sustrato a 3-5 cm de profundidad hoy: humedo, ligeramente humedo o seco?");
  }
  if (hypothesisSlug === "pests" || hypothesisSlug === "fungal-leaf-spot") {
    questions.push("El problema se esta extendiendo a hojas nuevas o a otras plantas cercanas?");
  }
  if (limitations.some((item) => item.includes("especie"))) {
    questions.push("Sabes el nombre de la especie o tienes una foto mas clara de la planta completa?");
  }
  if (mode === "chat") {
    questions.push("Que cambio recientemente: ubicacion, frecuencia de riego, clima o sustrato?");
  }

  return dedupeStrings(questions).slice(0, 3);
}

function buildActionToday(
  candidate: DiagnosisCandidate,
  profile: ReturnType<typeof getPlantProfileByName>,
  limitations: string[],
): string[] {
  const actions = [...candidate.safeActions];
  if (limitations.some((item) => item.includes("maceta"))) {
    actions.push("si puedes, mide diametro y altura de la maceta para afinar riego");
  }
  if (candidate.contagious) {
    actions.push("manten la planta separada de otras hasta confirmar el problema");
  }
  actions.push(`manten la planta dentro del rango recomendado de ${profile.temperature}`);
  return dedupeStrings(actions).slice(0, 5);
}

function buildActionWeek(candidate: DiagnosisCandidate) {
  return {
    description: "Observa si las medidas iniciales frenan el avance del problema sin hacer cambios agresivos a la vez.",
    steps: [
      "toma nota diaria de hojas nuevas afectadas o mejoria",
      "confirma si el sustrato seca mas lento o mas rapido de lo esperado",
      ...candidate.escalationSigns.slice(0, 2).map((sign) => `si aparece ${sign}, sube la prioridad del caso`),
    ].slice(0, 4),
  };
}

function buildActionMonth(
  profile: ReturnType<typeof getPlantProfileByName>,
  hypothesisSlug: string,
) {
  return {
    description: "Consolidar una rutina estable, especifica para la especie, y reducir recaidas.",
    steps: dedupeStrings([
      `alinear riego, luz y sustrato con el perfil de ${profile.commonNames[0]}`,
      "registrar un control semanal breve de sintomas y crecimiento",
      hypothesisSlug === "pests" || hypothesisSlug === "fungal-leaf-spot"
        ? "mantener chequeos preventivos de hojas y ventilacion"
        : "evitar ajustes bruscos mientras la planta se recupera",
    ]),
  };
}

function buildWarnings(
  candidate: DiagnosisCandidate,
  profile: ReturnType<typeof getPlantProfileByName>,
  confidenceLabel: "low" | "medium" | "high",
  visualAnalysis?: VisualAnalysisResult,
) {
  const warnings: string[] = [];
  if (confidenceLabel === "low") {
    warnings.push("No haria trasplantes, fertilizacion fuerte ni tratamientos quimicos sin validar mas evidencia.");
  }
  if (candidate.slug === "overwatering") {
    warnings.push("Evita volver a regar por calendario fijo hasta comprobar secado real.");
  }
  if (candidate.slug === "fungal-leaf-spot" || candidate.slug === "pests") {
    warnings.push("Si convive con otras plantas, tralala como potencialmente transmisible hasta confirmar.");
  }
  if (visualAnalysis?.needs_confirmation) {
    warnings.push("La lectura visual requiere confirmacion del usuario antes de usarla como identificacion final.");
  }
  if (profile.toxicityWarning) {
    warnings.push(profile.toxicityWarning);
  }
  return dedupeStrings(warnings);
}

function buildClosingMessage(confidenceLabel: "low" | "medium" | "high") {
  if (confidenceLabel === "high") {
    return "Con lo que tengo ahora, esta es una hipotesis bastante util para actuar con prudencia y seguimiento.";
  }
  if (confidenceLabel === "medium") {
    return "Esta orientacion ya sirve para ajustar cuidados, pero conviene confirmar con evolucion y, si puedes, mejores fotos o mas contexto.";
  }
  return "Por ahora lo mas responsable es mantener un plan conservador y reunir mas evidencia antes de medidas fuertes.";
}

function buildNarrativeResponse(
  response: PlantAiStructuredResponse,
  profile: ReturnType<typeof getPlantProfileByName>,
): string {
  const evidenceLines = response.evidence.slice(0, 4).map((item) => `- ${item.detail}`);
  const limitationLines = response.limitations.map((item) => `- ${item}`);
  const questionLines = response.followUpQuestions.map((item, index) => `${index + 1}. ${item}`);

  return [
    "PLANTA AI",
    `Hipotesis principal: ${response.mainDiagnosis.problem}`,
    `Confianza: ${response.confidenceScore}% (${response.confidenceLabel})`,
    "",
    "Lectura actual",
    response.mainDiagnosis.description,
    "",
    response.imageAnalysis.probableGroup
      ? `Lectura visual: ${response.imageAnalysis.probableGroup} (${response.imageAnalysis.confidence}% de confianza visual).`
      : "",
    response.imageAnalysis.visibleSymptoms.length
      ? `Sintomas visibles probables: ${response.imageAnalysis.visibleSymptoms.join(", ")}.`
      : "",
    `Posibles causas: ${response.causes.join(", ")}.`,
    "",
    "Que haria hoy",
    ...response.actionToday.map((step, index) => `${index + 1}. ${step}`),
    "",
    "Riego sugerido",
    `Cantidad orientativa: ${response.wateringRecommendation.mlPerWatering}`,
    `Frecuencia: ${response.wateringRecommendation.frequency}`,
    "",
    "Luz",
    `Ideal para ${profile.commonNames[0]}: ${response.lightRecommendation.idealLight}`,
    `Evaluacion actual: ${response.lightRecommendation.currentAssessment}`,
    "",
    "Evidencia usada",
    ...(evidenceLines.length > 0 ? evidenceLines : ["- No tengo suficiente evidencia especifica."]),
    "",
    "Limites del analisis",
    ...(limitationLines.length > 0 ? limitationLines : ["- Sin limitaciones relevantes adicionales."]),
    "",
    "Advertencia segura",
    response.warnings[0] ?? "Evita cambios bruscos hasta confirmar respuesta de la planta.",
    "",
    questionLines.length > 0 ? "Para afinar mejor" : "",
    ...questionLines,
    questionLines.length > 0 ? "" : "",
    response.closingMessage,
  ]
    .filter(Boolean)
    .join("\n");
}

function calculateIdentificationConfidence(input: {
  plant?: Plant | null;
  userMessage: string;
  profileSlug: string;
  visualAnalysis?: VisualAnalysisResult;
}) {
  if (input.plant?.speciesCommon || input.plant?.speciesScientific) {
    return Math.min(95, Math.round((input.plant.identificationConfidence ?? 75) + 5));
  }
  const visualCandidate = input.visualAnalysis?.species_candidates[0];
  if (visualCandidate) {
    return Math.max(22, Math.min(90, Math.round(visualCandidate.confidence * 100)));
  }
  if (
    input.profileSlug !== "generic-houseplant" &&
    normalizeText(input.userMessage).includes(normalizeText(input.profileSlug.split("-")[0] ?? ""))
  ) {
    return 72;
  }
  return input.profileSlug === "generic-houseplant" ? 22 : 48;
}

function buildAlternativeSpecies(currentSlug: string, visualAnalysis?: VisualAnalysisResult) {
  if (visualAnalysis?.species_candidates?.length) {
    return visualAnalysis.species_candidates.slice(1, 4).map((candidate) => ({
      commonName: candidate.common_name,
      scientificName: candidate.scientific_name,
      confidence: Math.round(candidate.confidence * 100),
    }));
  }

  return plantCareProfiles
    .filter((profile) => profile.slug !== currentSlug && profile.slug !== "generic-houseplant")
    .slice(0, 3)
    .map((profile, index) => ({
      commonName: profile.commonNames[0] ?? profile.slug,
      scientificName: profile.scientificName,
      confidence: Math.max(18, 45 - index * 8),
    }));
}

function estimatePotVolumeFromPlant(plant?: Plant | null) {
  if (!plant) return 1.5;
  if (plant.potDiameterCm && plant.potHeightCm) {
    const radiusCm = plant.potDiameterCm / 2;
    return (Math.PI * radiusCm * radiusCm * plant.potHeightCm) / 1000;
  }
  if (plant.potSize === "pequena") return 1.2;
  if (plant.potSize === "mediana") return 3;
  if (plant.potSize === "grande") return 6;
  return 2;
}

function dedupeEvidence(evidence: EvidenceItem[]) {
  const seen = new Set<string>();
  return evidence.filter((item) => {
    const key = `${item.kind}:${item.detail}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function dedupeStrings(values: string[]) {
  return [...new Set(values.filter(Boolean))];
}

function escalateSeverity(value: "Leve" | "Moderada" | "Crítica") {
  if (value === "Leve") return "Moderada";
  if (value === "Moderada") return "Crítica";
  return "Crítica";
}

function pickPrimaryVisualAnalysis(visualAnalyses?: VisualAnalysisResult[]) {
  return [...(visualAnalyses ?? [])].sort((left, right) => right.confidence_score - left.confidence_score)[0];
}

function flattenVisualKeywords(visualAnalyses?: VisualAnalysisResult[]) {
  return (visualAnalyses ?? []).flatMap((analysis) => [
    analysis.probable_group,
    analysis.overall_state.label,
    ...analysis.visible_symptoms.map((symptom) => symptom.label),
    ...analysis.evidence,
  ]);
}

function buildVisualEvidence(visualAnalyses?: VisualAnalysisResult[]): EvidenceItem[] {
  const primary = pickPrimaryVisualAnalysis(visualAnalyses);
  if (!primary) {
    return [];
  }

  return [
    {
      kind: "visual",
      detail: `El modulo visual clasifico la imagen como ${primary.probable_group} con ${(primary.confidence_score * 100).toFixed(0)}% de confianza global.`,
    },
    ...primary.visible_symptoms.slice(0, 2).map((symptom) => ({
      kind: "visual" as const,
      detail: `Se detecto ${symptom.label} con ${(symptom.confidence * 100).toFixed(0)}% de confianza visual.`,
    })),
  ];
}

function buildImageAnalysisNotes(
  visualAnalysis: VisualAnalysisResult | undefined,
  imageKeys?: string[],
) {
  if (!imageKeys?.length) {
    return "No se adjuntaron imagenes para analisis visual.";
  }
  if (!visualAnalysis) {
    return "No se pudo completar el analisis visual estructurado de esta imagen.";
  }
  return `${visualAnalysis.overall_state.summary} Grupo probable: ${visualAnalysis.probable_group}.`;
}

function matchesVisualSymptom(rule: DiagnosisCandidate | (typeof symptomRules)[number], slug: string, label: string) {
  const normalizedSlug = normalizeText(slug);
  const normalizedLabel = normalizeText(label);
  return (
    normalizedSlug.includes(normalizeText(rule.slug)) ||
    normalizedLabel.includes(normalizeText(rule.label)) ||
    rule.symptomKeywords.some((keyword) => normalizedLabel.includes(normalizeText(keyword)))
  );
}
