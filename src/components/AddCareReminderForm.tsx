import { useState } from "react";
import { useTRPC } from "~/trpc/react";
import { useMutation } from "@tanstack/react-query";
import { Loader2, Droplet, Sprout, Scissors, Package, Bug, Calendar } from "lucide-react";
import toast from "react-hot-toast";
import { useAuthStore } from "~/store/useAuthStore";

interface AddCareReminderFormProps {
  plantId: number;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function AddCareReminderForm({ plantId, onSuccess, onCancel }: AddCareReminderFormProps) {
  const trpc = useTRPC();
  const { authToken } = useAuthStore();
  
  const [taskType, setTaskType] = useState<"watering" | "fertilizing" | "pruning" | "repotting" | "pest_check" | "custom">("watering");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [frequencyDays, setFrequencyDays] = useState("7");
  const [startDate, setStartDate] = useState("");
  
  const createCareReminderMutation = useMutation(trpc.createCareReminder.mutationOptions());
  
  const taskOptions = [
    { value: "watering", label: "Riego", icon: <Droplet className="h-5 w-5" />, defaultTitle: "Regar planta" },
    { value: "fertilizing", label: "Fertilización", icon: <Sprout className="h-5 w-5" />, defaultTitle: "Fertilizar planta" },
    { value: "pruning", label: "Poda", icon: <Scissors className="h-5 w-5" />, defaultTitle: "Podar planta" },
    { value: "repotting", label: "Trasplante", icon: <Package className="h-5 w-5" />, defaultTitle: "Trasplantar planta" },
    { value: "pest_check", label: "Revisar Plagas", icon: <Bug className="h-5 w-5" />, defaultTitle: "Revisar plagas" },
    { value: "custom", label: "Personalizado", icon: <Calendar className="h-5 w-5" />, defaultTitle: "" },
  ];
  
  const handleTaskTypeChange = (newType: typeof taskType) => {
    setTaskType(newType);
    const option = taskOptions.find((opt) => opt.value === newType);
    if (option && !title) {
      setTitle(option.defaultTitle);
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) {
      toast.error("Por favor ingresa un título");
      return;
    }
    
    const frequency = parseInt(frequencyDays);
    if (isNaN(frequency) || frequency < 1) {
      toast.error("La frecuencia debe ser al menos 1 día");
      return;
    }
    
    try {
      await createCareReminderMutation.mutateAsync({
        authToken: authToken!,
        plantId,
        taskType,
        title: title.trim(),
        description: description || undefined,
        frequencyDays: frequency,
        startDate: startDate || undefined,
      });
      
      toast.success("Recordatorio creado");
      onSuccess?.();
    } catch (error) {
      console.error("Error creating care reminder:", error);
      toast.error("Error al crear el recordatorio. Intenta de nuevo.");
    }
  };
  
  const isSubmitting = createCareReminderMutation.isPending;
  
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Task Type */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Tipo de Tarea *
        </label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {taskOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => handleTaskTypeChange(option.value as typeof taskType)}
              className={`flex items-center space-x-2 rounded-lg border-2 px-3 py-2 text-sm font-medium transition-all ${
                taskType === option.value
                  ? "border-green-500 bg-green-50 text-green-700"
                  : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
              }`}
            >
              {option.icon}
              <span>{option.label}</span>
            </button>
          ))}
        </div>
      </div>
      
      {/* Title */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700">
          Título *
        </label>
        <input
          type="text"
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ej: Regar planta, Fertilizar con abono orgánico..."
          className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
          required
        />
      </div>
      
      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700">
          Descripción (opcional)
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Detalles adicionales sobre esta tarea..."
          rows={2}
          className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
        />
      </div>
      
      {/* Frequency */}
      <div>
        <label htmlFor="frequency" className="block text-sm font-medium text-gray-700">
          Frecuencia (días) *
        </label>
        <input
          type="number"
          id="frequency"
          value={frequencyDays}
          onChange={(e) => setFrequencyDays(e.target.value)}
          min="1"
          placeholder="Ej: 7 (cada semana)"
          className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
          required
        />
        <p className="mt-1 text-xs text-gray-500">
          Esta tarea se repetirá cada {frequencyDays || "X"} días
        </p>
      </div>
      
      {/* Start Date */}
      <div>
        <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">
          Primera Fecha (opcional)
        </label>
        <input
          type="date"
          id="startDate"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
        />
        <p className="mt-1 text-xs text-gray-500">
          Si no especificas, comenzará hoy
        </p>
      </div>
      
      {/* Buttons */}
      <div className="flex space-x-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 flex items-center justify-center rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-3 font-semibold text-white shadow-lg hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Creando...
            </>
          ) : (
            "Crear Recordatorio"
          )}
        </button>
        
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-gray-300 bg-white px-6 py-3 font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
