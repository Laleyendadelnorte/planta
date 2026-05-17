import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useTRPC } from "~/trpc/react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Upload, X, Loader2, Camera, CheckCircle, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import { useAuthStore } from "~/store/useAuthStore";
import { PlantEnvironmentSetup } from "~/components/PlantEnvironmentSetup";

type Step = "upload" | "identify" | "environment" | "complete";

export function AddPlantForm() {
  const navigate = useNavigate();
  const trpc = useTRPC();
  const { authToken } = useAuthStore();
  
  const [step, setStep] = useState<Step>("upload");
  const [plantName, setPlantName] = useState("");
  const [locationType, setLocationType] = useState<"interior" | "exterior" | "">("");
  const [potSize, setPotSize] = useState("");
  const [notes, setNotes] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [createdPlantId, setCreatedPlantId] = useState<number | null>(null);
  const [uploadedImageKey, setUploadedImageKey] = useState<string | null>(null);
  
  // Identification results
  const [identifiedSpecies, setIdentifiedSpecies] = useState<{
    common: string;
    scientific: string;
    confidence: number;
    type: string;
  } | null>(null);
  
  // Measurement results
  const [potMeasurements, setPotMeasurements] = useState<{
    diameterCm?: number;
    heightCm?: number;
    confidence: number;
  } | null>(null);
  
  const uploadPlantImageMutation = useMutation(trpc.uploadPlantImage.mutationOptions());
  const diagnosePlantMutation = useMutation(trpc.diagnosePlant.mutationOptions());
  const createPlantMutation = useMutation(trpc.createPlant.mutationOptions());
  const [isIdentifying, setIsIdentifying] = useState(false);

  const fileToBase64 = async (file: File) =>
    await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result;
        if (typeof result !== "string") {
          reject(new Error("No pude leer la imagen seleccionada."));
          return;
        }

        const base64Payload = result.includes(",") ? result.split(",")[1] : result;
        resolve(base64Payload);
      };
      reader.onerror = () => reject(reader.error ?? new Error("Error al leer la imagen."));
      reader.readAsDataURL(file);
    });
  
  const analyzeImage = async (imageKey: string) => {
    setIsIdentifying(true);
    
    try {
      // Use the diagnosis endpoint to identify the plant
      const diagnosisResult = await diagnosePlantMutation.mutateAsync({
        authToken: authToken!,
        imageKey,
        userDescription: "Identificar esta planta automáticamente",
      });
      
      const identification = diagnosisResult.result.plantIdentification;
      const potMeas = diagnosisResult.result.potMeasurements;
      
      setIdentifiedSpecies({
        common: identification.commonName,
        scientific: identification.scientificName,
        confidence: identification.confidence,
        type: identification.plantType,
      });
      
      if (potMeas) {
        setPotMeasurements({
          diameterCm: potMeas.estimatedDiameterCm,
          heightCm: potMeas.estimatedHeightCm,
          confidence: potMeas.confidence,
        });
      }
      
      // Auto-fill plant name if confident
      if (identification.confidence >= 70) {
        setPlantName(identification.commonName);
      }
      
      setStep("identify");
      toast.success("Análisis inicial completado");
    } catch (error) {
      console.error("Error analyzing image:", error);
      toast.error("No pude confirmar la especie con seguridad. Puedes continuar y afinarla luego en el chat.");
      setStep("identify");
    } finally {
      setIsIdentifying(false);
    }
  };
  
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      
      // Upload and analyze immediately
      try {
        const fileBase64 = await fileToBase64(file);
        const uploadResult = await uploadPlantImageMutation.mutateAsync({
          authToken: authToken!,
          filename: file.name,
          contentType: file.type,
          fileBase64,
        });
        
        setUploadedImageKey(uploadResult.key);
        
        // Analyze the uploaded image
        await analyzeImage(uploadResult.key);
      } catch (error) {
        console.error("Error uploading/analyzing image:", error);
        toast.error("Error al procesar la imagen");
      }
    }
  };
  
  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setUploadedImageKey(null);
    setIdentifiedSpecies(null);
    setPotMeasurements(null);
    setStep("upload");
  };
  
  const handleCreatePlant = async () => {
    if (!plantName.trim()) {
      toast.error("Por favor ingresa un nombre para la planta");
      return;
    }
    
    try {
      // Create plant with identification data
      const plantData: any = {
        authToken: authToken!,
        plantName: plantName.trim(),
        locationType: locationType || undefined,
        potSize: potSize || undefined,
        notes: notes || undefined,
        initialImageKey: uploadedImageKey || undefined,
      };
      
      // Add identification data if available
      if (identifiedSpecies && identifiedSpecies.confidence >= 60) {
        plantData.speciesCommon = identifiedSpecies.common;
        plantData.speciesScientific = identifiedSpecies.scientific;
        plantData.identificationConfidence = identifiedSpecies.confidence;
        plantData.plantType = identifiedSpecies.type;
      }
      
      // Add pot measurements if available
      if (potMeasurements) {
        plantData.potDiameterCm = potMeasurements.diameterCm;
        plantData.potHeightCm = potMeasurements.heightCm;
        plantData.potMeasurementConfidence = potMeasurements.confidence;
        plantData.potMeasurementMethod = "vision";
      }
      
      const result = await createPlantMutation.mutateAsync(plantData);
      
      setCreatedPlantId(result.plant.id);
      setStep("environment");
    } catch (error) {
      console.error("Error creating plant:", error);
      toast.error("Error al agregar la planta");
    }
  };
  
  // Render different steps
  if (step === "upload" || isIdentifying) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            {isIdentifying ? "Preparando análisis inicial..." : "Sube una foto de tu planta"}
          </h3>
          <p className="text-gray-600">
            {isIdentifying 
              ? "Estoy preparando un análisis inicial y dejando lista la planta para conversación especializada"
              : "Te ayudaré a registrar la planta y a empezar con un análisis prudente"}
          </p>
        </div>
        
        {imagePreview ? (
          <div className="relative">
            <img
              src={imagePreview}
              alt="Preview"
              className="w-full h-64 object-cover rounded-lg"
            />
            {!isIdentifying && (
              <button
                type="button"
                onClick={handleRemoveImage}
                className="absolute top-2 right-2 rounded-full bg-red-500 p-2 text-white shadow-lg hover:bg-red-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            )}
            {isIdentifying && (
              <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-lg">
                <div className="text-center text-white">
                  <Loader2 className="h-12 w-12 animate-spin mx-auto mb-3" />
                  <p className="font-medium">Analizando...</p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-12 hover:bg-gray-100 transition-colors">
            <Camera className="h-16 w-16 text-gray-400 mb-4" />
            <span className="text-lg font-medium text-gray-700">
              Toca para tomar o subir una foto
            </span>
            <span className="mt-2 text-sm text-gray-500">
              Incluye la planta completa y la maceta si es posible
            </span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleImageChange}
              className="hidden"
            />
          </label>
        )}
      </div>
    );
  }
  
  if (step === "identify") {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            Análisis inicial listo
          </h3>
        </div>
        
        {identifiedSpecies && (
          <div className="rounded-xl bg-green-50 border border-green-200 p-6">
            <h4 className="font-bold text-green-900 text-lg mb-2">
              {identifiedSpecies.common}
            </h4>
            <p className="text-green-700 italic mb-2">
              {identifiedSpecies.scientific}
            </p>
            <p className="text-sm text-green-600">
              Tipo: {identifiedSpecies.type} • Confianza: {identifiedSpecies.confidence}%
            </p>
          </div>
        )}
        
        {potMeasurements && (
          <div className="rounded-xl bg-blue-50 border border-blue-200 p-4">
            <h4 className="font-semibold text-blue-900 mb-2">
              Medidas estimadas de la maceta:
            </h4>
            <ul className="text-sm text-blue-700 space-y-1">
              {potMeasurements.diameterCm && (
                <li>• Diámetro: ~{potMeasurements.diameterCm.toFixed(1)} cm</li>
              )}
              {potMeasurements.heightCm && (
                <li>• Altura: ~{potMeasurements.heightCm.toFixed(1)} cm</li>
              )}
              <li>• Confianza: {potMeasurements.confidence}%</li>
            </ul>
          </div>
        )}
        
        <div>
          <label htmlFor="plantName" className="block text-sm font-medium text-gray-700 mb-1">
            Nombre para tu planta *
          </label>
          <input
            type="text"
            id="plantName"
            value={plantName}
            onChange={(e) => setPlantName(e.target.value)}
            placeholder="Ej: Mi Monstera, Rosa del balcón..."
            className="w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
            required
          />
          <p className="mt-1 text-xs text-gray-500">
            Puedes usar el nombre sugerido o elegir uno personalizado
          </p>
        </div>
        
        <div>
          <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
            Notas adicionales (opcional)
          </label>
          <textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Cualquier información adicional..."
            rows={3}
            className="w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
          />
        </div>
        
        <button
          onClick={handleCreatePlant}
          disabled={createPlantMutation.isPending || !plantName.trim()}
          className="w-full flex items-center justify-center space-x-2 rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-3 font-semibold text-white shadow-lg hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {createPlantMutation.isPending ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Creando...</span>
            </>
          ) : (
            <>
              <span>Continuar</span>
              <ArrowRight className="h-5 w-5" />
            </>
          )}
        </button>
      </div>
    );
  }
  
  if (step === "environment" && createdPlantId) {
    return (
      <div className="space-y-6">
        <PlantEnvironmentSetup
          plantId={createdPlantId}
          onComplete={() => {
            toast.success(`¡${plantName} agregada exitosamente!`);
            navigate({
              to: "/plants/$plantId/chat",
              params: { plantId: createdPlantId.toString() },
            });
          }}
        />
        <button
          onClick={() => {
            navigate({
              to: "/plants/$plantId/chat",
              params: { plantId: createdPlantId!.toString() },
            });
          }}
          className="w-full text-sm text-gray-600 hover:text-gray-800 transition-colors"
        >
          Omitir por ahora
        </button>
      </div>
    );
  }
  
  return null;
}
