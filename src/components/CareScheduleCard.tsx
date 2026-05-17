import { Droplet, Sprout, Sun, AlertCircle } from "lucide-react";

interface CareScheduleCardProps {
  plantName: string;
  imageUrl: string;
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
  lightRecommendation: {
    idealLight: string;
    currentAssessment: string;
    adjustments: string[];
  };
  severity: string;
  diagnosisId: number;
}

export function CareScheduleCard({
  plantName,
  imageUrl,
  wateringSchedule,
  fertilization,
  lightRecommendation,
  severity,
  diagnosisId,
}: CareScheduleCardProps) {
  const severityColors = {
    Leve: "bg-yellow-100 text-yellow-800 border-yellow-300",
    Moderada: "bg-orange-100 text-orange-800 border-orange-300",
    Crítica: "bg-red-100 text-red-800 border-red-300",
  };

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-lg hover:shadow-xl transition-shadow">
      {/* Plant Header */}
      <div className="relative h-48">
        <img
          src={imageUrl}
          alt={plantName}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-3 left-3 right-3">
          <h3 className="text-xl font-bold text-white">{plantName}</h3>
          <div
            className={`mt-2 inline-block rounded-full border px-3 py-1 text-xs font-semibold ${
              severityColors[severity as keyof typeof severityColors]
            }`}
          >
            {severity}
          </div>
        </div>
      </div>

      {/* Care Information */}
      <div className="p-6 space-y-4">
        {/* Current Season Watering */}
        <div className="rounded-lg bg-blue-50 p-4">
          <div className="mb-2 flex items-center space-x-2">
            <Droplet className="h-5 w-5 text-blue-600" />
            <h4 className="font-semibold text-blue-900">Riego Actual</h4>
          </div>
          <p className="text-sm text-gray-700">
            {getCurrentSeasonWatering(wateringSchedule)}
          </p>
        </div>

        {/* Fertilization */}
        <div className="rounded-lg bg-green-50 p-4">
          <div className="mb-2 flex items-center space-x-2">
            <Sprout className="h-5 w-5 text-green-600" />
            <h4 className="font-semibold text-green-900">Fertilización</h4>
          </div>
          <p className="text-sm text-gray-700">
            {fertilization.frequency} - {fertilization.type}
          </p>
        </div>

        {/* Light */}
        <div className="rounded-lg bg-yellow-50 p-4">
          <div className="mb-2 flex items-center space-x-2">
            <Sun className="h-5 w-5 text-yellow-600" />
            <h4 className="font-semibold text-yellow-900">Luz</h4>
          </div>
          <p className="text-sm text-gray-700">
            {lightRecommendation.idealLight}
          </p>
        </div>

        {/* View Details Link */}
        <a
          href={`/diagnosis/${diagnosisId}`}
          className="block w-full rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 py-2 text-center font-semibold text-white hover:from-green-700 hover:to-emerald-700 transition-all"
        >
          Ver Detalles Completos
        </a>
      </div>
    </div>
  );
}

function getCurrentSeasonWatering(wateringSchedule: {
  spring: string;
  summer: string;
  fall: string;
  winter: string;
}): string {
  const month = new Date().getMonth();
  
  // Northern hemisphere seasons
  if (month >= 2 && month <= 4) {
    return wateringSchedule.spring;
  } else if (month >= 5 && month <= 7) {
    return wateringSchedule.summer;
  } else if (month >= 8 && month <= 10) {
    return wateringSchedule.fall;
  } else {
    return wateringSchedule.winter;
  }
}
