import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState, useRef } from "react";
import { Upload, X, Loader2, Camera } from "lucide-react";
import { useTRPC } from "~/trpc/react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate, Link } from "@tanstack/react-router";
import { useDiagnosisStore } from "~/store/useDiagnosisStore";
import { useAuthStore } from "~/store/useAuthStore";
import toast from "react-hot-toast";

const formSchema = z.object({
  userDescription: z.string().min(10, "Por favor describe los síntomas con más detalle (mínimo 10 caracteres)"),
  potSize: z.string().optional(),
  substrate: z.string().optional(),
  location: z.string().optional(),
  climate: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export function DiagnosisForm() {
  const navigate = useNavigate();
  const trpc = useTRPC();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const addRecentDiagnosisId = useDiagnosisStore((state) => state.addRecentDiagnosisId);
  const { authToken, isAuthenticated } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const uploadPlantImageMutation = useMutation(
    trpc.uploadPlantImage.mutationOptions()
  );

  const diagnosePlantMutation = useMutation(
    trpc.diagnosePlant.mutationOptions()
  );

  const handleImageSelect = (file: File) => {
    if (file && file.type.startsWith("image/")) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      handleImageSelect(file);
    }
  };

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

  const onSubmit = async (data: FormData) => {
    if (!imageFile) {
      toast.error("Por favor selecciona una imagen de tu planta");
      return;
    }

    const toastId = toast.loading("Procesando tu solicitud...");

    try {
      toast.loading("Subiendo imagen...", { id: toastId });
      const fileBase64 = await fileToBase64(imageFile);
      const { key } = await uploadPlantImageMutation.mutateAsync({
        authToken: authToken || undefined,
        filename: imageFile.name,
        contentType: imageFile.type,
        fileBase64,
      });

      toast.loading("Analizando tu planta con Planta AI...", { id: toastId });
      const result = await diagnosePlantMutation.mutateAsync({
        authToken: authToken || "",
        imageKey: key,
        userDescription: data.userDescription,
        potSize: data.potSize,
        substrate: data.substrate,
        location: data.location,
        climate: data.climate,
      });

      toast.success("¡Diagnóstico completado!", { id: toastId });

      // Track the diagnosis in the store
      addRecentDiagnosisId(result.diagnosisId);

      // Navigate to diagnosis results
      navigate({ to: `/diagnosis/${result.diagnosisId}` });
    } catch (error) {
      console.error("Error during diagnosis:", error);
      
      let errorMessage = "Hubo un error al procesar tu solicitud. Por favor intenta de nuevo.";
      
      if (error instanceof Error) {
        if (error.message.includes("upload")) {
          errorMessage = "Error al subir la imagen. Verifica tu conexión e intenta de nuevo.";
        } else if (error.message.includes("AI") || error.message.includes("generate")) {
          errorMessage = "Error al analizar la planta. Por favor intenta de nuevo en unos momentos.";
        }
      }
      
      toast.error(errorMessage, { id: toastId, duration: 5000 });
    }
  };

  const isLoading = uploadPlantImageMutation.isPending || diagnosePlantMutation.isPending;

  return (
    <div className="space-y-6">
      {/* Auth Warning */}
      {!isAuthenticated() && (
        <div className="rounded-xl border-2 border-blue-300 bg-blue-50 p-6">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-blue-900">
                💡 Obtén mejores resultados con una cuenta
              </h3>
              <p className="mt-2 text-sm text-blue-800">
                Crea una cuenta para guardar tu diagnóstico, hacer seguimiento de tus plantas, y chatear con Planta AI para obtener cuidados personalizados a largo plazo.
              </p>
              <div className="mt-3 flex space-x-3">
                <Link
                  to="/register"
                  className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
                >
                  Crear Cuenta Gratis
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center rounded-lg bg-white px-4 py-2 text-sm font-semibold text-blue-600 border border-blue-600 hover:bg-blue-50 transition-colors"
                >
                  Iniciar Sesión
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Image Upload Section */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-gray-700">
            Foto de tu planta <span className="text-red-500">*</span>
          </label>
          <div
            className={`relative rounded-xl border-2 border-dashed transition-all ${
              isDragging
                ? "border-green-500 bg-green-50"
                : imagePreview
                ? "border-green-300 bg-green-50"
                : "border-gray-300 bg-gray-50 hover:border-green-400"
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            {imagePreview ? (
              <div className="relative">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="h-64 w-full rounded-xl object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    setImageFile(null);
                    setImagePreview(null);
                  }}
                  className="absolute right-2 top-2 rounded-full bg-red-500 p-2 text-white shadow-lg hover:bg-red-600 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div
                className="flex h-64 cursor-pointer flex-col items-center justify-center space-y-3 p-6"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="rounded-full bg-green-100 p-4">
                  <Camera className="h-12 w-12 text-green-600" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-700">
                    Haz clic o arrastra una imagen aquí
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    PNG, JPG hasta 10MB
                  </p>
                </div>
                <Upload className="h-6 w-6 text-gray-400" />
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImageSelect(file);
              }}
            />
          </div>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <label
            htmlFor="userDescription"
            className="block text-sm font-semibold text-gray-700"
          >
            ¿Qué está pasando con tu planta? <span className="text-red-500">*</span>
          </label>
          <textarea
            id="userDescription"
            rows={4}
            {...register("userDescription")}
            className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all"
            placeholder="Ej: Las hojas se están poniendo amarillas en los bordes, algunas tienen manchas marrones..."
          />
          {errors.userDescription && (
            <p className="text-sm text-red-600">{errors.userDescription.message}</p>
          )}
        </div>

        {/* Optional Details Grid */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label
              htmlFor="potSize"
              className="block text-sm font-semibold text-gray-700"
            >
              Tamaño de maceta
            </label>
            <select
              id="potSize"
              {...register("potSize")}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all"
            >
              <option value="">Selecciona...</option>
              <option value="pequeña">Pequeña (10-20cm)</option>
              <option value="mediana">Mediana (20-40cm)</option>
              <option value="grande">Grande (40cm+)</option>
            </select>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="substrate"
              className="block text-sm font-semibold text-gray-700"
            >
              Tipo de sustrato
            </label>
            <select
              id="substrate"
              {...register("substrate")}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all"
            >
              <option value="">Selecciona...</option>
              <option value="universal">Universal</option>
              <option value="cactus">Para cactus/suculentas</option>
              <option value="arcilloso">Arcilloso</option>
              <option value="drenante">Muy drenante</option>
            </select>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="location"
              className="block text-sm font-semibold text-gray-700"
            >
              Ubicación
            </label>
            <select
              id="location"
              {...register("location")}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all"
            >
              <option value="">Selecciona...</option>
              <option value="interior-ventana">Interior cerca de ventana</option>
              <option value="interior-lejos">Interior lejos de ventana</option>
              <option value="exterior-sol">Exterior con sol directo</option>
              <option value="exterior-sombra">Exterior con sombra</option>
            </select>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="climate"
              className="block text-sm font-semibold text-gray-700"
            >
              Clima
            </label>
            <select
              id="climate"
              {...register("climate")}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all"
            >
              <option value="">Selecciona...</option>
              <option value="calor">Calor (25°C+)</option>
              <option value="templado">Templado (15-25°C)</option>
              <option value="frio">Frío (menos de 15°C)</option>
            </select>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading || !imageFile}
          className="w-full rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 py-4 text-lg font-semibold text-white shadow-lg hover:from-green-700 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed transition-all transform hover:scale-[1.02]"
        >
          {isLoading ? (
            <span className="flex items-center justify-center space-x-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Analizando tu planta...</span>
            </span>
          ) : (
            "Diagnosticar Planta"
          )}
        </button>
      </form>
    </div>
  );
}
