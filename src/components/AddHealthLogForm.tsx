import { useState } from "react";
import { useTRPC } from "~/trpc/react";
import { useMutation } from "@tanstack/react-query";
import { Upload, X, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { useAuthStore } from "~/store/useAuthStore";

interface AddHealthLogFormProps {
  plantId: number;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function AddHealthLogForm({ plantId, onSuccess, onCancel }: AddHealthLogFormProps) {
  const trpc = useTRPC();
  const { authToken } = useAuthStore();
  
  const [healthStatus, setHealthStatus] = useState<"healthy" | "needs_attention" | "critical" | "improving" | "declining">("healthy");
  const [notes, setNotes] = useState("");
  const [height, setHeight] = useState("");
  const [leafCount, setLeafCount] = useState("");
  const [newGrowth, setNewGrowth] = useState(false);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  
  const getUploadUrlMutation = useMutation(trpc.getUploadUrl.mutationOptions());
  const addHealthLogMutation = useMutation(trpc.addHealthLog.mutationOptions());
  
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (imageFiles.length + files.length > 3) {
      toast.error("Máximo 3 fotos");
      return;
    }
    
    setImageFiles([...imageFiles, ...files]);
    
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };
  
  const handleRemoveImage = (index: number) => {
    setImageFiles(imageFiles.filter((_, i) => i !== index));
    setImagePreviews(imagePreviews.filter((_, i) => i !== index));
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Upload images
      const imageKeys: string[] = [];
      for (const file of imageFiles) {
        const uploadResult = await getUploadUrlMutation.mutateAsync({
          authToken: authToken!,
          filename: file.name,
          contentType: file.type,
        });
        
        await fetch(uploadResult.uploadUrl, {
          method: "PUT",
          body: file,
          headers: {
            "Content-Type": file.type,
          },
        });
        
        imageKeys.push(uploadResult.key);
      }
      
      // Create health log
      await addHealthLogMutation.mutateAsync({
        authToken: authToken!,
        plantId,
        healthStatus,
        notes: notes || undefined,
        imageKeys: imageKeys.length > 0 ? imageKeys : undefined,
        height: height ? parseFloat(height) : undefined,
        leafCount: leafCount ? parseInt(leafCount) : undefined,
        newGrowth,
      });
      
      toast.success("Registro de salud agregado");
      onSuccess?.();
    } catch (error) {
      console.error("Error adding health log:", error);
      toast.error("Error al agregar el registro. Intenta de nuevo.");
    }
  };
  
  const isSubmitting = getUploadUrlMutation.isPending || addHealthLogMutation.isPending;
  
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Health Status */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Estado de Salud *
        </label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {[
            { value: "healthy", label: "Saludable", color: "green" },
            { value: "improving", label: "Mejorando", color: "blue" },
            { value: "needs_attention", label: "Necesita Atención", color: "yellow" },
            { value: "declining", label: "Empeorando", color: "orange" },
            { value: "critical", label: "Crítica", color: "red" },
          ].map((status) => (
            <button
              key={status.value}
              type="button"
              onClick={() => setHealthStatus(status.value as any)}
              className={`rounded-lg border-2 px-3 py-2 text-sm font-medium transition-all ${
                healthStatus === status.value
                  ? `border-${status.color}-500 bg-${status.color}-50 text-${status.color}-700`
                  : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
              }`}
            >
              {status.label}
            </button>
          ))}
        </div>
      </div>
      
      {/* Notes */}
      <div>
        <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
          Notas
        </label>
        <textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Describe cualquier cambio que hayas notado..."
          rows={3}
          className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
        />
      </div>
      
      {/* Measurements */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="height" className="block text-sm font-medium text-gray-700">
            Altura (cm)
          </label>
          <input
            type="number"
            id="height"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
            placeholder="Ej: 45"
            step="0.1"
            className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
          />
        </div>
        
        <div>
          <label htmlFor="leafCount" className="block text-sm font-medium text-gray-700">
            Número de Hojas
          </label>
          <input
            type="number"
            id="leafCount"
            value={leafCount}
            onChange={(e) => setLeafCount(e.target.value)}
            placeholder="Ej: 12"
            className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
          />
        </div>
      </div>
      
      {/* New Growth Checkbox */}
      <div className="flex items-center">
        <input
          type="checkbox"
          id="newGrowth"
          checked={newGrowth}
          onChange={(e) => setNewGrowth(e.target.checked)}
          className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
        />
        <label htmlFor="newGrowth" className="ml-2 text-sm text-gray-700">
          Hay nuevo crecimiento visible
        </label>
      </div>
      
      {/* Image Upload */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Fotos (máximo 3)
        </label>
        
        {imagePreviews.length > 0 && (
          <div className="mb-3 grid grid-cols-3 gap-2">
            {imagePreviews.map((preview, idx) => (
              <div key={idx} className="relative">
                <img
                  src={preview}
                  alt={`Preview ${idx + 1}`}
                  className="h-24 w-full rounded-lg object-cover"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(idx)}
                  className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1 text-white shadow-lg hover:bg-red-600 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
        
        {imageFiles.length < 3 && (
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-6 hover:bg-gray-100 transition-colors">
            <Upload className="h-8 w-8 text-gray-400" />
            <span className="mt-2 text-sm text-gray-600">
              Haz clic para agregar fotos
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageChange}
              className="hidden"
            />
          </label>
        )}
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
              Guardando...
            </>
          ) : (
            "Guardar Registro"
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
