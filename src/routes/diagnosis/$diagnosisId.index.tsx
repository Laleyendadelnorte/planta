import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { Header } from "~/components/Header";
import { useTRPC } from "~/trpc/react";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  CheckCircle2,
  Droplet,
  Sun,
  Calendar,
  Leaf,
  AlertCircle,
  Sparkles,
  MessageCircle,
  Scissors,
  Package,
  Sprout,
  Cloud,
  Heart,
} from "lucide-react";
import { useDiagnosisStore } from "~/store/useDiagnosisStore";
import { useAuthStore } from "~/store/useAuthStore";

export const Route = createFileRoute("/diagnosis/$diagnosisId/")({
  component: DiagnosisPage,
});

function DiagnosisPage() {
  const { diagnosisId } = Route.useParams();
  const trpc = useTRPC();
  const navigate = useNavigate();
  const addRecentDiagnosisId = useDiagnosisStore((state) => state.addRecentDiagnosisId);
  const savePlant = useDiagnosisStore((state) => state.savePlant);
  const unsavePlant = useDiagnosisStore((state) => state.unsavePlant);
  const isPlantSaved = useDiagnosisStore((state) => state.isPlantSaved);
  const { authToken } = useAuthStore();
  
  const diagnosisQuery = useQuery(
    trpc.getDiagnosisById.queryOptions({
      authToken: authToken || undefined,
      diagnosisId: parseInt(diagnosisId),
    })
  );
  
  const minioBaseUrlQuery = useQuery(trpc.getMinioBaseUrl.queryOptions());

  // Track this diagnosis as recently viewed
  useEffect(() => {
    if (diagnosisQuery.data) {
      addRecentDiagnosisId(parseInt(diagnosisId));
    }
  }, [diagnosisQuery.data, diagnosisId, addRecentDiagnosisId]);

  const isSaved = isPlantSaved(parseInt(diagnosisId));
  
  const handleToggleSave = () => {
    const id = parseInt(diagnosisId);
    if (isSaved) {
      unsavePlant(id);
    } else {
      savePlant(id);
    }
  };

  if (diagnosisQuery.isLoading || minioBaseUrlQuery.isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
        <Header />
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-green-600 border-t-transparent" />
            <p className="mt-4 text-lg text-gray-600">Cargando diagnóstico...</p>
          </div>
        </div>
      </div>
    );
  }

  if (diagnosisQuery.isError || !diagnosisQuery.data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
        <Header />
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <AlertCircle className="mx-auto h-16 w-16 text-red-500" />
            <p className="mt-4 text-lg text-gray-600">
              No se pudo cargar el diagnóstico
            </p>
          </div>
        </div>
      </div>
    );
  }

  const diagnosis = diagnosisQuery.data;
  const imageUrl = `${minioBaseUrlQuery.data?.baseUrl}/plant-images/${diagnosis.imageKey}`;

  const severityConfig = {
    Leve: { color: "bg-yellow-100 text-yellow-800 border-yellow-300", icon: CheckCircle2 },
    Moderada: { color: "bg-orange-100 text-orange-800 border-orange-300", icon: AlertCircle },
    Crítica: { color: "bg-red-100 text-red-800 border-red-300", icon: AlertTriangle },
  };

  const config = severityConfig[diagnosis.severity as keyof typeof severityConfig];
  const SeverityIcon = config.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <Header />
      
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Plant Image and Identification */}
        <div className="mb-8 overflow-hidden rounded-2xl bg-white shadow-xl">
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="relative h-96 lg:h-auto">
              <img
                src={imageUrl}
                alt="Plant"
                className="h-full w-full object-cover"
              />
            </div>
            
            <div className="p-8">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Leaf className="h-6 w-6 text-green-600" />
                  <h2 className="text-2xl font-bold text-gray-900">
                    Identificación de la Planta
                  </h2>
                </div>
                
                {/* Save/Unsave Button */}
                <button
                  onClick={handleToggleSave}
                  className={`flex items-center space-x-2 rounded-lg px-4 py-2 font-semibold transition-all ${
                    isSaved
                      ? "bg-pink-100 text-pink-700 hover:bg-pink-200"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                  title={isSaved ? "Quitar de Mis Plantas" : "Guardar en Mis Plantas"}
                >
                  {isSaved ? (
                    <>
                      <Heart className="h-5 w-5 fill-current" />
                      <span className="hidden sm:inline">Guardada</span>
                    </>
                  ) : (
                    <>
                      <Heart className="h-5 w-5" />
                      <span className="hidden sm:inline">Guardar</span>
                    </>
                  )}
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">Nombre Común</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {diagnosis.plantIdentification.commonName}
                  </p>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-gray-500">Nombre Científico</p>
                  <p className="text-lg italic text-gray-700">
                    {diagnosis.plantIdentification.scientificName}
                  </p>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-gray-500">Nivel de Confianza</p>
                  <div className="mt-2">
                    <div className="h-3 w-full overflow-hidden rounded-full bg-gray-200">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-500"
                        style={{ width: `${diagnosis.plantIdentification.confidence}%` }}
                      />
                    </div>
                    <p className="mt-1 text-sm text-gray-600">
                      {diagnosis.plantIdentification.confidence}% de confianza
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Severity and Contagion Alert */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2">
          <div className={`rounded-xl border-2 p-6 ${config.color}`}>
            <div className="flex items-center space-x-3">
              <SeverityIcon className="h-8 w-8" />
              <div>
                <p className="text-sm font-medium">Severidad</p>
                <p className="text-2xl font-bold">{diagnosis.severity}</p>
              </div>
            </div>
          </div>
          
          <div className={`rounded-xl border-2 p-6 ${
            diagnosis.isContagious
              ? "bg-red-100 text-red-800 border-red-300"
              : "bg-green-100 text-green-800 border-green-300"
          }`}>
            <div className="flex items-center space-x-3">
              <AlertTriangle className="h-8 w-8" />
              <div>
                <p className="text-sm font-medium">Contagio</p>
                <p className="text-2xl font-bold">
                  {diagnosis.isContagious ? "Sí, aislar" : "No contagioso"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Diagnosis */}
        <div className="mb-8 rounded-2xl bg-white p-8 shadow-xl">
          <div className="mb-6 flex items-center space-x-2">
            <Sparkles className="h-6 w-6 text-green-600" />
            <h2 className="text-2xl font-bold text-gray-900">Diagnóstico Principal</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <h3 className="text-xl font-semibold text-gray-900">
                {diagnosis.mainDiagnosis.problem}
              </h3>
              <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-gray-200">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
                  style={{ width: `${diagnosis.mainDiagnosis.probability}%` }}
                />
              </div>
              <p className="mt-1 text-sm text-gray-600">
                {diagnosis.mainDiagnosis.probability}% de probabilidad
              </p>
            </div>
            
            <p className="text-gray-700 leading-relaxed">
              {diagnosis.mainDiagnosis.description}
            </p>
          </div>
        </div>

        {/* Alternative Diagnoses */}
        <div className="mb-8 rounded-2xl bg-white p-8 shadow-xl">
          <h2 className="mb-6 text-2xl font-bold text-gray-900">
            Diagnósticos Alternativos
          </h2>
          
          <div className="space-y-6">
            {diagnosis.alternatives.map((alt: any, index: number) => (
              <div key={index} className="rounded-lg border border-gray-200 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900">{alt.problem}</h3>
                  <span className="text-sm font-medium text-gray-600">
                    {alt.probability}%
                  </span>
                </div>
                <div className="mb-2 h-2 w-full overflow-hidden rounded-full bg-gray-200">
                  <div
                    className="h-full rounded-full bg-gray-400"
                    style={{ width: `${alt.probability}%` }}
                  />
                </div>
                <p className="text-sm text-gray-600">{alt.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Action Plans */}
        <div className="mb-8 rounded-2xl bg-white p-8 shadow-xl">
          <div className="mb-6 flex items-center space-x-2">
            <Calendar className="h-6 w-6 text-green-600" />
            <h2 className="text-2xl font-bold text-gray-900">Plan de Acción</h2>
          </div>
          
          <div className="space-y-8">
            {/* Today */}
            <div className="rounded-lg bg-red-50 p-6">
              <h3 className="mb-4 text-xl font-bold text-red-900">
                🚨 Qué Hacer Hoy
              </h3>
              <ol className="space-y-2">
                {diagnosis.actionToday.map((step: string, index: number) => (
                  <li key={index} className="flex items-start space-x-2">
                    <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-red-600 text-sm font-bold text-white">
                      {index + 1}
                    </span>
                    <span className="text-gray-700">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* 7 Days */}
            <div className="rounded-lg bg-yellow-50 p-6">
              <h3 className="mb-2 text-xl font-bold text-yellow-900">
                📅 Plan de 7 Días
              </h3>
              <p className="mb-4 text-sm text-yellow-800">
                {diagnosis.actionWeek.description}
              </p>
              <ul className="space-y-2">
                {diagnosis.actionWeek.steps.map((step: string, index: number) => (
                  <li key={index} className="flex items-start space-x-2">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-yellow-600" />
                    <span className="text-gray-700">{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 30 Days */}
            <div className="rounded-lg bg-green-50 p-6">
              <h3 className="mb-2 text-xl font-bold text-green-900">
                🌱 Plan de 30 Días
              </h3>
              <p className="mb-4 text-sm text-green-800">
                {diagnosis.actionMonth.description}
              </p>
              <ul className="space-y-2">
                {diagnosis.actionMonth.steps.map((step: string, index: number) => (
                  <li key={index} className="flex items-start space-x-2">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-600" />
                    <span className="text-gray-700">{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Watering and Light */}
        <div className="mb-8 grid gap-8 lg:grid-cols-2">
          {/* Watering */}
          <div className="rounded-2xl bg-white p-8 shadow-xl">
            <div className="mb-6 flex items-center space-x-2">
              <Droplet className="h-6 w-6 text-blue-600" />
              <h2 className="text-2xl font-bold text-gray-900">Riego</h2>
            </div>
            
            <div className="space-y-4">
              <div className="rounded-lg bg-blue-50 p-4">
                <p className="text-sm font-medium text-blue-900">Cantidad</p>
                <p className="text-2xl font-bold text-blue-600">
                  {diagnosis.wateringRecommendation.mlPerWatering}
                </p>
              </div>
              
              <div className="rounded-lg bg-blue-50 p-4">
                <p className="text-sm font-medium text-blue-900">Frecuencia</p>
                <p className="text-lg font-semibold text-blue-600">
                  {diagnosis.wateringRecommendation.frequency}
                </p>
              </div>
              
              <div>
                <p className="mb-2 text-sm font-semibold text-gray-700">
                  Señales de Exceso:
                </p>
                <ul className="space-y-1">
                  {diagnosis.wateringRecommendation.signals.excess.map(
                    (signal: string, index: number) => (
                      <li key={index} className="text-sm text-gray-600">
                        • {signal}
                      </li>
                    )
                  )}
                </ul>
              </div>
              
              <div>
                <p className="mb-2 text-sm font-semibold text-gray-700">
                  Señales de Falta:
                </p>
                <ul className="space-y-1">
                  {diagnosis.wateringRecommendation.signals.defect.map(
                    (signal: string, index: number) => (
                      <li key={index} className="text-sm text-gray-600">
                        • {signal}
                      </li>
                    )
                  )}
                </ul>
              </div>
              
              <div>
                <p className="mb-2 text-sm font-semibold text-gray-700">Tips:</p>
                <ul className="space-y-1">
                  {diagnosis.wateringRecommendation.tips.map(
                    (tip: string, index: number) => (
                      <li key={index} className="text-sm text-gray-600">
                        💡 {tip}
                      </li>
                    )
                  )}
                </ul>
              </div>
            </div>
          </div>

          {/* Light */}
          <div className="rounded-2xl bg-white p-8 shadow-xl">
            <div className="mb-6 flex items-center space-x-2">
              <Sun className="h-6 w-6 text-yellow-600" />
              <h2 className="text-2xl font-bold text-gray-900">Luz</h2>
            </div>
            
            <div className="space-y-4">
              <div className="rounded-lg bg-yellow-50 p-4">
                <p className="text-sm font-medium text-yellow-900">Luz Ideal</p>
                <p className="text-lg font-semibold text-yellow-600">
                  {diagnosis.lightRecommendation.idealLight}
                </p>
              </div>
              
              <div className="rounded-lg bg-yellow-50 p-4">
                <p className="text-sm font-medium text-yellow-900">
                  Evaluación Actual
                </p>
                <p className="text-sm text-yellow-800">
                  {diagnosis.lightRecommendation.currentAssessment}
                </p>
              </div>
              
              <div>
                <p className="mb-2 text-sm font-semibold text-gray-700">
                  Ajustes Recomendados:
                </p>
                <ul className="space-y-2">
                  {diagnosis.lightRecommendation.adjustments.map(
                    (adjustment: string, index: number) => (
                      <li
                        key={index}
                        className="flex items-start space-x-2 text-sm text-gray-600"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-600" />
                        <span>{adjustment}</span>
                      </li>
                    )
                  )}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Ongoing Care Schedule - NEW SECTION */}
        <div className="mb-8 rounded-2xl bg-gradient-to-br from-green-50 to-emerald-50 p-8 shadow-xl border-2 border-green-200">
          <div className="mb-6 flex items-center space-x-2">
            <Sprout className="h-7 w-7 text-green-600" />
            <h2 className="text-3xl font-bold text-gray-900">
              Guía de Cuidados Continuos
            </h2>
          </div>
          
          <p className="mb-8 text-lg text-gray-700">
            Sigue esta guía para mantener tu planta saludable a largo plazo
          </p>

          {/* Seasonal Watering Schedule */}
          <div className="mb-8 rounded-xl bg-white p-6 shadow-md">
            <div className="mb-4 flex items-center space-x-2">
              <Droplet className="h-6 w-6 text-blue-600" />
              <h3 className="text-2xl font-bold text-gray-900">
                Cronograma de Riego por Estación
              </h3>
            </div>
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg bg-green-50 p-4 border-2 border-green-200">
                <div className="mb-2 flex items-center space-x-2">
                  <Leaf className="h-5 w-5 text-green-600" />
                  <h4 className="font-bold text-green-900">Primavera</h4>
                </div>
                <p className="text-sm text-gray-700">
                  {diagnosis.ongoingCare.wateringSchedule.spring}
                </p>
              </div>
              
              <div className="rounded-lg bg-yellow-50 p-4 border-2 border-yellow-200">
                <div className="mb-2 flex items-center space-x-2">
                  <Sun className="h-5 w-5 text-yellow-600" />
                  <h4 className="font-bold text-yellow-900">Verano</h4>
                </div>
                <p className="text-sm text-gray-700">
                  {diagnosis.ongoingCare.wateringSchedule.summer}
                </p>
              </div>
              
              <div className="rounded-lg bg-orange-50 p-4 border-2 border-orange-200">
                <div className="mb-2 flex items-center space-x-2">
                  <Cloud className="h-5 w-5 text-orange-600" />
                  <h4 className="font-bold text-orange-900">Otoño</h4>
                </div>
                <p className="text-sm text-gray-700">
                  {diagnosis.ongoingCare.wateringSchedule.fall}
                </p>
              </div>
              
              <div className="rounded-lg bg-blue-50 p-4 border-2 border-blue-200">
                <div className="mb-2 flex items-center space-x-2">
                  <Cloud className="h-5 w-5 text-blue-600" />
                  <h4 className="font-bold text-blue-900">Invierno</h4>
                </div>
                <p className="text-sm text-gray-700">
                  {diagnosis.ongoingCare.wateringSchedule.winter}
                </p>
              </div>
            </div>
            
            <div className="mt-4 rounded-lg bg-blue-50 p-4">
              <p className="mb-2 text-sm font-semibold text-blue-900">
                💧 Tips Generales de Riego:
              </p>
              <ul className="space-y-1">
                {diagnosis.ongoingCare.wateringSchedule.generalTips.map(
                  (tip: string, index: number) => (
                    <li key={index} className="text-sm text-gray-700">
                      • {tip}
                    </li>
                  )
                )}
              </ul>
            </div>
          </div>

          {/* Fertilization */}
          <div className="mb-8 rounded-xl bg-white p-6 shadow-md">
            <div className="mb-4 flex items-center space-x-2">
              <Sprout className="h-6 w-6 text-green-600" />
              <h3 className="text-2xl font-bold text-gray-900">
                Plan de Fertilización
              </h3>
            </div>
            
            <div className="grid gap-4 md:grid-cols-3 mb-4">
              <div className="rounded-lg bg-green-50 p-4">
                <p className="text-sm font-semibold text-green-900 mb-1">
                  Frecuencia
                </p>
                <p className="text-gray-700">
                  {diagnosis.ongoingCare.fertilization.frequency}
                </p>
              </div>
              
              <div className="rounded-lg bg-green-50 p-4">
                <p className="text-sm font-semibold text-green-900 mb-1">
                  Tipo de Fertilizante
                </p>
                <p className="text-gray-700">
                  {diagnosis.ongoingCare.fertilization.type}
                </p>
              </div>
              
              <div className="rounded-lg bg-green-50 p-4">
                <p className="text-sm font-semibold text-green-900 mb-1">
                  Método de Aplicación
                </p>
                <p className="text-gray-700">
                  {diagnosis.ongoingCare.fertilization.applicationMethod}
                </p>
              </div>
            </div>
            
            <div className="rounded-lg bg-green-50 p-4">
              <p className="mb-2 text-sm font-semibold text-green-900">
                📅 Ajustes Estacionales:
              </p>
              <ul className="space-y-1">
                {diagnosis.ongoingCare.fertilization.seasonalAdjustments.map(
                  (adjustment: string, index: number) => (
                    <li key={index} className="text-sm text-gray-700">
                      • {adjustment}
                    </li>
                  )
                )}
              </ul>
            </div>
          </div>

          {/* Pruning and Repotting */}
          <div className="mb-8 grid gap-6 lg:grid-cols-2">
            {/* Pruning */}
            <div className="rounded-xl bg-white p-6 shadow-md">
              <div className="mb-4 flex items-center space-x-2">
                <Scissors className="h-6 w-6 text-purple-600" />
                <h3 className="text-xl font-bold text-gray-900">Poda</h3>
              </div>
              
              <div className="space-y-3">
                <div className="rounded-lg bg-purple-50 p-3">
                  <p className="text-sm font-semibold text-purple-900">
                    Frecuencia
                  </p>
                  <p className="text-sm text-gray-700">
                    {diagnosis.ongoingCare.pruning.frequency}
                  </p>
                </div>
                
                <div className="rounded-lg bg-purple-50 p-3">
                  <p className="text-sm font-semibold text-purple-900">
                    Mejor Época
                  </p>
                  <p className="text-sm text-gray-700">
                    {diagnosis.ongoingCare.pruning.bestTime}
                  </p>
                </div>
                
                <div>
                  <p className="mb-2 text-sm font-semibold text-gray-700">
                    Técnicas:
                  </p>
                  <ul className="space-y-1">
                    {diagnosis.ongoingCare.pruning.techniques.map(
                      (technique: string, index: number) => (
                        <li key={index} className="text-sm text-gray-600">
                          ✂️ {technique}
                        </li>
                      )
                    )}
                  </ul>
                </div>
              </div>
            </div>

            {/* Repotting */}
            <div className="rounded-xl bg-white p-6 shadow-md">
              <div className="mb-4 flex items-center space-x-2">
                <Package className="h-6 w-6 text-amber-600" />
                <h3 className="text-xl font-bold text-gray-900">Trasplante</h3>
              </div>
              
              <div className="space-y-3">
                <div className="rounded-lg bg-amber-50 p-3">
                  <p className="text-sm font-semibold text-amber-900">
                    Frecuencia
                  </p>
                  <p className="text-sm text-gray-700">
                    {diagnosis.ongoingCare.repotting.frequency}
                  </p>
                </div>
                
                <div className="rounded-lg bg-amber-50 p-3">
                  <p className="text-sm font-semibold text-amber-900">
                    Mejor Época
                  </p>
                  <p className="text-sm text-gray-700">
                    {diagnosis.ongoingCare.repotting.bestTime}
                  </p>
                </div>
                
                <div>
                  <p className="mb-2 text-sm font-semibold text-gray-700">
                    Instrucciones:
                  </p>
                  <ol className="space-y-1">
                    {diagnosis.ongoingCare.repotting.instructions.map(
                      (instruction: string, index: number) => (
                        <li key={index} className="text-sm text-gray-600">
                          {index + 1}. {instruction}
                        </li>
                      )
                    )}
                  </ol>
                </div>
              </div>
            </div>
          </div>

          {/* Common Issues */}
          <div className="mb-8 rounded-xl bg-white p-6 shadow-md">
            <div className="mb-4 flex items-center space-x-2">
              <AlertCircle className="h-6 w-6 text-red-600" />
              <h3 className="text-2xl font-bold text-gray-900">
                Problemas Comunes y Soluciones
              </h3>
            </div>
            
            <div className="space-y-4">
              {diagnosis.ongoingCare.commonIssues.map(
                (item: any, index: number) => (
                  <div
                    key={index}
                    className="rounded-lg border-l-4 border-red-400 bg-red-50 p-4"
                  >
                    <p className="mb-2 font-semibold text-red-900">
                      ⚠️ {item.issue}
                    </p>
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">Solución:</span> {item.solution}
                    </p>
                  </div>
                )
              )}
            </div>
          </div>

          {/* Seasonal Care */}
          <div className="rounded-xl bg-white p-6 shadow-md">
            <div className="mb-4 flex items-center space-x-2">
              <Calendar className="h-6 w-6 text-indigo-600" />
              <h3 className="text-2xl font-bold text-gray-900">
                Cuidados por Estación
              </h3>
            </div>
            
            <div className="grid gap-4 md:grid-cols-2">
              {diagnosis.ongoingCare.seasonalCare.map(
                (season: any, index: number) => (
                  <div
                    key={index}
                    className="rounded-lg bg-gradient-to-br from-indigo-50 to-purple-50 p-4 border border-indigo-200"
                  >
                    <h4 className="mb-3 text-lg font-bold text-indigo-900">
                      {season.season}
                    </h4>
                    <ul className="space-y-2">
                      {season.recommendations.map(
                        (rec: string, recIndex: number) => (
                          <li
                            key={recIndex}
                            className="flex items-start space-x-2 text-sm text-gray-700"
                          >
                            <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-indigo-600" />
                            <span>{rec}</span>
                          </li>
                        )
                      )}
                    </ul>
                  </div>
                )
              )}
            </div>
          </div>
        </div>

        {/* Treatments */}
        {(diagnosis.organicTreatment || diagnosis.chemicalTreatment) && (
          <div className="mb-8 rounded-2xl bg-white p-8 shadow-xl">
            <h2 className="mb-6 text-2xl font-bold text-gray-900">
              Opciones de Tratamiento
            </h2>
            
            <div className="grid gap-6 lg:grid-cols-2">
              {diagnosis.organicTreatment && (
                <div className="rounded-lg border-2 border-green-300 bg-green-50 p-6">
                  <h3 className="mb-3 text-lg font-bold text-green-900">
                    🌿 Tratamiento Orgánico
                  </h3>
                  <p className="whitespace-pre-line text-sm text-gray-700">
                    {diagnosis.organicTreatment}
                  </p>
                </div>
              )}
              
              {diagnosis.chemicalTreatment && (
                <div className="rounded-lg border-2 border-purple-300 bg-purple-50 p-6">
                  <h3 className="mb-3 text-lg font-bold text-purple-900">
                    ⚗️ Tratamiento Químico
                  </h3>
                  <p className="whitespace-pre-line text-sm text-gray-700">
                    {diagnosis.chemicalTreatment}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Toxicity Warning */}
        {diagnosis.toxicityWarning && (
          <div className="mb-8 rounded-2xl border-2 border-red-300 bg-red-50 p-8 shadow-xl">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="mt-1 h-6 w-6 flex-shrink-0 text-red-600" />
              <div>
                <h2 className="mb-2 text-xl font-bold text-red-900">
                  ⚠️ Advertencia de Toxicidad
                </h2>
                <p className="text-gray-700">{diagnosis.toxicityWarning}</p>
              </div>
            </div>
          </div>
        )}

        {/* Prevention Tips */}
        <div className="mb-8 rounded-2xl bg-white p-8 shadow-xl">
          <h2 className="mb-6 text-2xl font-bold text-gray-900">
            Prevención y Cuidados
          </h2>
          
          <div className="grid gap-4 sm:grid-cols-2">
            {diagnosis.preventionTips.map((tip: string, index: number) => (
              <div
                key={index}
                className="flex items-start space-x-3 rounded-lg bg-green-50 p-4"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-600" />
                <p className="text-sm text-gray-700">{tip}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Follow-up Questions */}
        <div className="rounded-2xl bg-gradient-to-r from-green-600 to-emerald-600 p-8 shadow-xl">
          <div className="mb-6 flex items-center space-x-2 text-white">
            <MessageCircle className="h-6 w-6" />
            <h2 className="text-2xl font-bold">Preguntas para Afinar el Diagnóstico</h2>
          </div>
          
          <div className="space-y-3">
            {diagnosis.followUpQuestions.map((question: string, index: number) => (
              <div
                key={index}
                className="rounded-lg bg-white/10 p-4 backdrop-blur-sm"
              >
                <p className="text-white">
                  <span className="font-bold">{index + 1}.</span> {question}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
