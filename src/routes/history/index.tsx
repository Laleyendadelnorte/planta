import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Header } from "~/components/Header";
import { useTRPC } from "~/trpc/react";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, Calendar, Leaf } from "lucide-react";
import { useAuthStore } from "~/store/useAuthStore";

export const Route = createFileRoute("/history/")({
  component: HistoryPage,
});

function HistoryPage() {
  const trpc = useTRPC();
  const navigate = useNavigate();
  const { authToken, isAuthenticated } = useAuthStore();
  
  const historyQuery = useQuery(
    trpc.getDiagnosisHistory.queryOptions({
      authToken: authToken || undefined,
    })
  );
  const minioBaseUrlQuery = useQuery(trpc.getMinioBaseUrl.queryOptions());

  if (historyQuery.isLoading || minioBaseUrlQuery.isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
        <Header />
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-green-600 border-t-transparent" />
            <p className="mt-4 text-lg text-gray-600">Cargando historial...</p>
          </div>
        </div>
      </div>
    );
  }

  if (historyQuery.isError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
        <Header />
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <AlertCircle className="mx-auto h-16 w-16 text-red-500" />
            <p className="mt-4 text-lg text-gray-600">
              No se pudo cargar el historial
            </p>
          </div>
        </div>
      </div>
    );
  }

  const diagnoses = historyQuery.data?.diagnoses || [];
  const minioBaseUrl = minioBaseUrlQuery.data?.baseUrl || "";

  // Show login prompt if not authenticated
  if (!isAuthenticated()) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
        <Header />
        
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900">
              Historial de Diagnósticos
            </h1>
            <p className="mt-2 text-lg text-gray-600">
              Revisa tus diagnósticos anteriores
            </p>
          </div>

          <div className="rounded-2xl bg-white p-12 text-center shadow-xl">
            <Leaf className="mx-auto h-16 w-16 text-gray-400" />
            <h2 className="mt-4 text-2xl font-semibold text-gray-900">
              Inicia sesión para ver tu historial
            </h2>
            <p className="mt-2 text-gray-600">
              Crea una cuenta para guardar y revisar todos tus diagnósticos
            </p>
            <div className="mt-6 flex justify-center space-x-4">
              <Link
                to="/register"
                className="inline-block rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-3 font-semibold text-white shadow-lg hover:from-green-700 hover:to-emerald-700 transition-all"
              >
                Crear Cuenta Gratis
              </Link>
              <Link
                to="/login"
                className="inline-block rounded-lg border-2 border-green-600 px-6 py-3 font-semibold text-green-600 hover:bg-green-50 transition-all"
              >
                Iniciar Sesión
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const severityColors = {
    Leve: "bg-yellow-100 text-yellow-800 border-yellow-300",
    Moderada: "bg-orange-100 text-orange-800 border-orange-300",
    Crítica: "bg-red-100 text-red-800 border-red-300",
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <Header />
      
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">
            Historial de Diagnósticos
          </h1>
          <p className="mt-2 text-lg text-gray-600">
            Revisa tus diagnósticos anteriores
          </p>
        </div>

        {diagnoses.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-xl">
            <Leaf className="mx-auto h-16 w-16 text-gray-400" />
            <h2 className="mt-4 text-2xl font-semibold text-gray-900">
              No hay diagnósticos todavía
            </h2>
            <p className="mt-2 text-gray-600">
              Comienza subiendo una foto de tu planta para obtener un diagnóstico
            </p>
            <Link
              to="/"
              className="mt-6 inline-block rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-3 font-semibold text-white shadow-lg hover:from-green-700 hover:to-emerald-700 transition-all"
            >
              Hacer Diagnóstico
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {diagnoses.map((diagnosis: any) => {
              const imageUrl = `${minioBaseUrl}/plant-images/${diagnosis.imageKey}`;
              const date = new Date(diagnosis.createdAt).toLocaleDateString("es-ES", {
                year: "numeric",
                month: "long",
                day: "numeric",
              });

              return (
                <Link
                  key={diagnosis.id}
                  to={`/diagnosis/${diagnosis.id}`}
                  className="group overflow-hidden rounded-2xl bg-white shadow-lg transition-all hover:shadow-2xl hover:scale-[1.02]"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={imageUrl}
                      alt={diagnosis.plantIdentification.commonName}
                      className="h-full w-full object-cover transition-transform group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <h3 className="text-xl font-bold text-white">
                        {diagnosis.plantIdentification.commonName}
                      </h3>
                    </div>
                  </div>
                  
                  <div className="p-4 space-y-3">
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      <Calendar className="h-4 w-4" />
                      <span>{date}</span>
                    </div>
                    
                    <div>
                      <p className="text-sm font-medium text-gray-700">
                        Diagnóstico:
                      </p>
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {diagnosis.mainDiagnosis.problem}
                      </p>
                    </div>
                    
                    <div
                      className={`inline-block rounded-full border px-3 py-1 text-xs font-semibold ${
                        severityColors[diagnosis.severity as keyof typeof severityColors]
                      }`}
                    >
                      {diagnosis.severity}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
