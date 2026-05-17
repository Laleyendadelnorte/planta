import { useState, useEffect } from "react";
import { useTRPC } from "~/trpc/react";
import { useMutation } from "@tanstack/react-query";
import { useAuthStore } from "~/store/useAuthStore";
import { Thermometer, Droplets, Sun, Home, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

interface PlantEnvironmentSetupProps {
  plantId: number;
  onComplete?: () => void;
  initialData?: {
    locationType?: string;
    indoorRoom?: string;
    nearWindow?: boolean;
    sunExposureHours?: number;
    temperatureC?: number;
  };
}

export function PlantEnvironmentSetup({
  plantId,
  onComplete,
  initialData,
}: PlantEnvironmentSetupProps) {
  const trpc = useTRPC();
  const { authToken } = useAuthStore();
  const [locationType, setLocationType] = useState<"interior" | "exterior">(
    (initialData?.locationType as "interior" | "exterior") || "interior"
  );
  const [indoorRoom, setIndoorRoom] = useState(initialData?.indoorRoom || "");
  const [nearWindow, setNearWindow] = useState<boolean | undefined>(initialData?.nearWindow);
  const [sunExposureHours, setSunExposureHours] = useState(
    initialData?.sunExposureHours?.toString() || ""
  );
  const [temperatureC, setTemperatureC] = useState(
    initialData?.temperatureC?.toString() || ""
  );
  const [tempSource, setTempSource] = useState<"sensor" | "manual" | "estimated">("manual");
  const [sensorSupported, setSensorSupported] = useState(false);
  const [isReadingSensor, setIsReadingSensor] = useState(false);
  
  const updateEnvironmentMutation = useMutation(trpc.updatePlantEnvironment.mutationOptions());
  
  useEffect(() => {
    // Check if ambient temperature sensor is available (rare on mobile devices)
    // Most devices don't expose this, so we'll default to manual/estimated
    if ('AmbientTemperatureSensor' in window) {
      setSensorSupported(true);
    }
  }, []);
  
  const handleReadSensor = async () => {
    setIsReadingSensor(true);
    
    try {
      // Try to read ambient temperature sensor
      // Note: This is rarely supported on mobile devices
      if ('AmbientTemperatureSensor' in window) {
        const sensor = new (window as any).AmbientTemperatureSensor();
        sensor.start();
        
        sensor.onreading = () => {
          setTemperatureC(sensor.temperature.toFixed(1));
          setTempSource("sensor");
          sensor.stop();
          setIsReadingSensor(false);
          toast.success("Temperatura leída del sensor");
        };
        
        sensor.onerror = () => {
          sensor.stop();
          setIsReadingSensor(false);
          toast.error("No se pudo leer el sensor. Por favor ingresa la temperatura manualmente.");
        };
      }
    } catch (error) {
      console.error("Sensor error:", error);
      setIsReadingSensor(false);
      toast.error("Sensor no disponible. Por favor ingresa la temperatura manualmente.");
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const data: any = {
        authToken: authToken!,
        plantId,
      };
      
      if (temperatureC) {
        data.temperatureC = parseFloat(temperatureC);
        data.tempReadingSource = tempSource === "sensor" ? "device_sensor" : "user_input";
      }
      
      if (locationType === "interior") {
        if (indoorRoom) data.indoorRoom = indoorRoom;
        if (nearWindow !== undefined) data.nearWindow = nearWindow;
      }
      
      if (sunExposureHours) {
        data.sunExposureHours = parseFloat(sunExposureHours);
      }
      
      await updateEnvironmentMutation.mutateAsync(data);
      
      toast.success("Entorno actualizado");
      onComplete?.();
    } catch (error) {
      console.error("Error updating environment:", error);
      toast.error("Error al actualizar el entorno");
    }
  };
  
  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Entorno de la Planta
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          Esta información me ayudará a calcular el riego y cuidados de manera más precisa
        </p>
      </div>
      
      {/* Location Type */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          ¿Dónde está ubicada? *
        </label>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setLocationType("interior")}
            className={`flex items-center justify-center space-x-2 rounded-lg border-2 px-4 py-3 font-medium transition-colors ${
              locationType === "interior"
                ? "border-green-600 bg-green-50 text-green-700"
                : "border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            <Home className="h-5 w-5" />
            <span>Interior</span>
          </button>
          <button
            type="button"
            onClick={() => setLocationType("exterior")}
            className={`flex items-center justify-center space-x-2 rounded-lg border-2 px-4 py-3 font-medium transition-colors ${
              locationType === "exterior"
                ? "border-green-600 bg-green-50 text-green-700"
                : "border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            <Sun className="h-5 w-5" />
            <span>Exterior</span>
          </button>
        </div>
      </div>
      
      {/* Indoor-specific questions */}
      {locationType === "interior" && (
        <>
          <div>
            <label htmlFor="indoorRoom" className="block text-sm font-medium text-gray-700 mb-1">
              ¿En qué habitación?
            </label>
            <select
              id="indoorRoom"
              value={indoorRoom}
              onChange={(e) => setIndoorRoom(e.target.value)}
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
            >
              <option value="">Selecciona una opción</option>
              <option value="sala">Sala</option>
              <option value="cocina">Cocina</option>
              <option value="dormitorio">Dormitorio</option>
              <option value="baño">Baño</option>
              <option value="balcón">Balcón</option>
              <option value="terraza">Terraza</option>
              <option value="oficina">Oficina</option>
              <option value="otro">Otro</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ¿Está cerca de una ventana?
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setNearWindow(true)}
                className={`rounded-lg border-2 px-4 py-2 font-medium transition-colors ${
                  nearWindow === true
                    ? "border-green-600 bg-green-50 text-green-700"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                Sí
              </button>
              <button
                type="button"
                onClick={() => setNearWindow(false)}
                className={`rounded-lg border-2 px-4 py-2 font-medium transition-colors ${
                  nearWindow === false
                    ? "border-green-600 bg-green-50 text-green-700"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                No
              </button>
            </div>
          </div>
        </>
      )}
      
      {/* Sun exposure */}
      <div>
        <label htmlFor="sunExposure" className="block text-sm font-medium text-gray-700 mb-1">
          Horas de sol directo por día
        </label>
        <div className="flex items-center space-x-2">
          <Sun className="h-5 w-5 text-yellow-500" />
          <input
            id="sunExposure"
            type="number"
            min="0"
            max="24"
            step="0.5"
            value={sunExposureHours}
            onChange={(e) => setSunExposureHours(e.target.value)}
            placeholder="Ej: 4.5"
            className="flex-1 rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
          />
          <span className="text-sm text-gray-600">horas</span>
        </div>
        <p className="mt-1 text-xs text-gray-500">
          0 = sombra total, 2-4 = luz indirecta, 6+ = sol directo
        </p>
      </div>
      
      {/* Temperature */}
      <div>
        <label htmlFor="temperature" className="block text-sm font-medium text-gray-700 mb-1">
          Temperatura ambiente actual
        </label>
        <div className="flex items-center space-x-2">
          <Thermometer className="h-5 w-5 text-red-500" />
          <input
            id="temperature"
            type="number"
            min="-10"
            max="50"
            step="0.5"
            value={temperatureC}
            onChange={(e) => {
              setTemperatureC(e.target.value);
              setTempSource("manual");
            }}
            placeholder="Ej: 24"
            className="flex-1 rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
          />
          <span className="text-sm text-gray-600">°C</span>
        </div>
        {sensorSupported && (
          <button
            type="button"
            onClick={handleReadSensor}
            disabled={isReadingSensor}
            className="mt-2 text-sm text-green-600 hover:text-green-700 disabled:opacity-50"
          >
            {isReadingSensor ? (
              <span className="flex items-center space-x-1">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Leyendo sensor...</span>
              </span>
            ) : (
              "Leer desde sensor del dispositivo"
            )}
          </button>
        )}
        <p className="mt-1 text-xs text-gray-500">
          Si no tienes un termómetro, estima: frío (15-18°C), templado (19-24°C), calor (25-32°C)
        </p>
      </div>
      
      <button
        type="submit"
        disabled={updateEnvironmentMutation.isPending}
        className="w-full flex items-center justify-center space-x-2 rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-3 font-semibold text-white shadow-lg hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
      >
        {updateEnvironmentMutation.isPending ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Guardando...</span>
          </>
        ) : (
          <span>Guardar Entorno</span>
        )}
      </button>
    </form>
  );
}
