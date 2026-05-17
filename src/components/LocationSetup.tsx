import { useState } from "react";
import { useTRPC } from "~/trpc/react";
import { useMutation } from "@tanstack/react-query";
import { useAuthStore } from "~/store/useAuthStore";
import { MapPin, Loader2, Navigation, X } from "lucide-react";
import toast from "react-hot-toast";

interface LocationSetupProps {
  onComplete?: () => void;
  onSkip?: () => void;
}

export function LocationSetup({ onComplete, onSkip }: LocationSetupProps) {
  const trpc = useTRPC();
  const { authToken } = useAuthStore();
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [showManualInput, setShowManualInput] = useState(false);
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  
  const requestLocationMutation = useMutation(trpc.requestLocation.mutationOptions());
  
  const handleAutoLocation = async () => {
    if (!navigator.geolocation) {
      toast.error("Tu navegador no soporta geolocalización");
      setShowManualInput(true);
      return;
    }
    
    setIsGettingLocation(true);
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          await requestLocationMutation.mutateAsync({
            authToken: authToken!,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          
          toast.success("¡Ubicación guardada! Ahora podré darte recomendaciones más precisas");
          onComplete?.();
        } catch (error) {
          console.error("Error saving location:", error);
          toast.error("Error al guardar la ubicación");
        } finally {
          setIsGettingLocation(false);
        }
      },
      (error) => {
        console.error("Geolocation error:", error);
        toast.error("No se pudo obtener tu ubicación. Por favor, ingrésala manualmente.");
        setShowManualInput(true);
        setIsGettingLocation(false);
      }
    );
  };
  
  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!city.trim() || !country.trim()) {
      toast.error("Por favor completa ambos campos");
      return;
    }
    
    try {
      await requestLocationMutation.mutateAsync({
        authToken: authToken!,
        city: city.trim(),
        country: country.trim(),
      });
      
      toast.success("¡Ubicación guardada!");
      onComplete?.();
    } catch (error) {
      console.error("Error saving location:", error);
      toast.error("Error al guardar la ubicación");
    }
  };
  
  return (
    <div className="rounded-2xl bg-white p-8 shadow-xl max-w-md mx-auto">
      <div className="text-center mb-6">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-r from-green-500 to-emerald-500">
          <MapPin className="h-8 w-8 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">
          ¿Dónde estás ubicado?
        </h2>
        <p className="mt-2 text-gray-600">
          Esto me ayudará a darte recomendaciones más precisas basadas en el clima de tu zona
        </p>
      </div>
      
      {!showManualInput ? (
        <div className="space-y-4">
          <button
            onClick={handleAutoLocation}
            disabled={isGettingLocation}
            className="w-full flex items-center justify-center space-x-2 rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-3 font-semibold text-white shadow-lg hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isGettingLocation ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Obteniendo ubicación...</span>
              </>
            ) : (
              <>
                <Navigation className="h-5 w-5" />
                <span>Usar mi ubicación actual</span>
              </>
            )}
          </button>
          
          <button
            onClick={() => setShowManualInput(true)}
            className="w-full rounded-lg border-2 border-gray-300 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Ingresar manualmente
          </button>
          
          {onSkip && (
            <button
              onClick={onSkip}
              className="w-full text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              Omitir por ahora
            </button>
          )}
        </div>
      ) : (
        <form onSubmit={handleManualSubmit} className="space-y-4">
          <div>
            <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
              Ciudad
            </label>
            <input
              id="city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Ej: Santo Domingo"
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
              required
            />
          </div>
          
          <div>
            <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-1">
              País
            </label>
            <input
              id="country"
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="Ej: República Dominicana"
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
              required
            />
          </div>
          
          <div className="flex space-x-3">
            <button
              type="button"
              onClick={() => setShowManualInput(false)}
              className="flex-1 rounded-lg border-2 border-gray-300 px-4 py-2 font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Volver
            </button>
            <button
              type="submit"
              disabled={requestLocationMutation.isPending}
              className="flex-1 rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 px-4 py-2 font-semibold text-white shadow-lg hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {requestLocationMutation.isPending ? (
                <Loader2 className="h-5 w-5 animate-spin mx-auto" />
              ) : (
                "Guardar"
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
