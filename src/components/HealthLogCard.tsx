import { useMemo } from "react";
import { TrendingUp, TrendingDown, Activity, Calendar, Ruler, Leaf } from "lucide-react";

interface HealthLogCardProps {
  healthStatus: string;
  notes?: string | null;
  imageKeys?: string | null;
  height?: number | null;
  leafCount?: number | null;
  newGrowth: boolean;
  createdAt: Date;
  minioBaseUrl: string;
}

export function HealthLogCard({
  healthStatus,
  notes,
  imageKeys,
  height,
  leafCount,
  newGrowth,
  createdAt,
  minioBaseUrl,
}: HealthLogCardProps) {
  const images = useMemo(() => {
    if (!imageKeys) return [];
    try {
      return typeof imageKeys === "string" ? JSON.parse(imageKeys) : imageKeys;
    } catch {
      return [];
    }
  }, [imageKeys]);
  
  const formattedDate = new Date(createdAt).toLocaleDateString("es-ES", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  
  const statusConfig = {
    healthy: {
      label: "Saludable",
      color: "text-green-700",
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
      icon: <Activity className="h-5 w-5 text-green-600" />,
    },
    needs_attention: {
      label: "Necesita Atención",
      color: "text-yellow-700",
      bgColor: "bg-yellow-50",
      borderColor: "border-yellow-200",
      icon: <Activity className="h-5 w-5 text-yellow-600" />,
    },
    critical: {
      label: "Crítica",
      color: "text-red-700",
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
      icon: <Activity className="h-5 w-5 text-red-600" />,
    },
    improving: {
      label: "Mejorando",
      color: "text-blue-700",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
      icon: <TrendingUp className="h-5 w-5 text-blue-600" />,
    },
    declining: {
      label: "Empeorando",
      color: "text-orange-700",
      bgColor: "bg-orange-50",
      borderColor: "border-orange-200",
      icon: <TrendingDown className="h-5 w-5 text-orange-600" />,
    },
  };
  
  const config = statusConfig[healthStatus as keyof typeof statusConfig] || statusConfig.healthy;
  
  return (
    <div className={`rounded-lg border-2 ${config.borderColor} ${config.bgColor} p-4`}>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {config.icon}
          <span className={`font-semibold ${config.color}`}>{config.label}</span>
        </div>
        <div className="flex items-center space-x-1 text-sm text-gray-500">
          <Calendar className="h-4 w-4" />
          <span>{formattedDate}</span>
        </div>
      </div>
      
      {images.length > 0 && (
        <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {images.map((key: string, idx: number) => (
            <img
              key={idx}
              src={`${minioBaseUrl}/plant-images/${key}`}
              alt={`Health log ${idx + 1}`}
              className="h-32 w-full rounded-lg object-cover"
            />
          ))}
        </div>
      )}
      
      {notes && (
        <p className="mb-3 text-sm text-gray-700 whitespace-pre-wrap">{notes}</p>
      )}
      
      {(height !== null || leafCount !== null || newGrowth) && (
        <div className="flex flex-wrap gap-3 text-sm">
          {height !== null && (
            <div className="flex items-center space-x-1 text-gray-600">
              <Ruler className="h-4 w-4" />
              <span>{height} cm</span>
            </div>
          )}
          {leafCount !== null && (
            <div className="flex items-center space-x-1 text-gray-600">
              <Leaf className="h-4 w-4" />
              <span>{leafCount} hojas</span>
            </div>
          )}
          {newGrowth && (
            <div className="flex items-center space-x-1 text-green-600 font-medium">
              <TrendingUp className="h-4 w-4" />
              <span>Nuevo crecimiento</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
