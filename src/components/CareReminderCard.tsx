import { Droplet, Sprout, Scissors, Package, Bug, Calendar, CheckCircle, Clock } from "lucide-react";

interface CareReminderCardProps {
  id: number;
  taskType: string;
  title: string;
  description?: string | null;
  frequencyDays: number;
  nextDueDate: Date;
  lastCompletedAt?: Date | null;
  completionCount: number;
  plantName: string;
  plantImage?: string | null;
  onComplete: (id: number) => void;
  onEdit?: (id: number) => void;
}

export function CareReminderCard({
  id,
  taskType,
  title,
  description,
  frequencyDays,
  nextDueDate,
  lastCompletedAt,
  completionCount,
  plantName,
  plantImage,
  onComplete,
  onEdit,
}: CareReminderCardProps) {
  const taskIcons = {
    watering: <Droplet className="h-6 w-6 text-blue-600" />,
    fertilizing: <Sprout className="h-6 w-6 text-green-600" />,
    pruning: <Scissors className="h-6 w-6 text-purple-600" />,
    repotting: <Package className="h-6 w-6 text-orange-600" />,
    pest_check: <Bug className="h-6 w-6 text-red-600" />,
    custom: <Calendar className="h-6 w-6 text-gray-600" />,
  };
  
  const taskColors = {
    watering: "bg-blue-50 border-blue-200",
    fertilizing: "bg-green-50 border-green-200",
    pruning: "bg-purple-50 border-purple-200",
    repotting: "bg-orange-50 border-orange-200",
    pest_check: "bg-red-50 border-red-200",
    custom: "bg-gray-50 border-gray-200",
  };
  
  const icon = taskIcons[taskType as keyof typeof taskIcons] || taskIcons.custom;
  const colorClass = taskColors[taskType as keyof typeof taskColors] || taskColors.custom;
  
  const dueDate = new Date(nextDueDate);
  const now = new Date();
  const daysUntil = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  const isOverdue = daysUntil < 0;
  const isDueToday = daysUntil === 0;
  const isDueSoon = daysUntil > 0 && daysUntil <= 2;
  
  const formattedDate = dueDate.toLocaleDateString("es-ES", {
    month: "short",
    day: "numeric",
  });
  
  return (
    <div className={`rounded-xl border-2 ${colorClass} p-4 transition-shadow hover:shadow-md`}>
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3 flex-1">
          <div className="flex-shrink-0 rounded-lg bg-white p-2 shadow-sm">
            {icon}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2">
              <h3 className="font-semibold text-gray-900 truncate">{title}</h3>
              {isOverdue && (
                <span className="flex-shrink-0 rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                  Atrasado
                </span>
              )}
              {isDueToday && (
                <span className="flex-shrink-0 rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-700">
                  Hoy
                </span>
              )}
              {isDueSoon && (
                <span className="flex-shrink-0 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                  Pronto
                </span>
              )}
            </div>
            
            <p className="mt-1 text-sm text-gray-600">{plantName}</p>
            
            {description && (
              <p className="mt-1 text-sm text-gray-500 line-clamp-2">{description}</p>
            )}
            
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-gray-500">
              <div className="flex items-center space-x-1">
                <Clock className="h-3 w-3" />
                <span>Cada {frequencyDays} días</span>
              </div>
              
              <div className="flex items-center space-x-1">
                <Calendar className="h-3 w-3" />
                <span>
                  {isOverdue
                    ? `Vencido hace ${Math.abs(daysUntil)} días`
                    : isDueToday
                    ? "Vence hoy"
                    : `${formattedDate} (${daysUntil} días)`}
                </span>
              </div>
              
              {completionCount > 0 && (
                <div className="flex items-center space-x-1">
                  <CheckCircle className="h-3 w-3" />
                  <span>Completado {completionCount}x</span>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {plantImage && (
          <img
            src={plantImage}
            alt={plantName}
            className="ml-3 h-16 w-16 flex-shrink-0 rounded-lg object-cover"
          />
        )}
      </div>
      
      <div className="mt-4 flex space-x-2">
        <button
          onClick={() => onComplete(id)}
          className="flex-1 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 transition-colors"
        >
          Marcar Completado
        </button>
        {onEdit && (
          <button
            onClick={() => onEdit(id)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Editar
          </button>
        )}
      </div>
    </div>
  );
}
