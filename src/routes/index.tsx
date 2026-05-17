import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "~/components/Header";
import { DiagnosisForm } from "~/components/DiagnosisForm";
import { Sparkles, Shield, Clock, Heart } from "lucide-react";
import { useAuthStore } from "~/store/useAuthStore";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const { isAuthenticated } = useAuthStore();
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <Header />
      
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-green-600 to-emerald-700 py-16">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1466781783364-36c955e42a7f?w=1200')] bg-cover bg-center" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-4xl font-bold text-white sm:text-5xl lg:text-6xl">
              Conoce Planta AI, Tu Especialista en Plantas
            </h2>
            <p className="mt-4 text-xl text-green-100 sm:text-2xl">
              Conversa con Planta AI para cuidar cada planta con seguimiento continuo, memoria e hipótesis trazables
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
              {isAuthenticated() ? (
                <>
                  <Link
                    to="/my-plants"
                    className="inline-flex items-center justify-center rounded-lg bg-white px-8 py-4 text-lg font-semibold text-green-600 shadow-lg hover:bg-green-50 transition-all"
                  >
                    Ver Mis Plantas
                  </Link>
                  <Link
                    to="/plants/new"
                    className="inline-flex items-center justify-center rounded-lg bg-green-800 px-8 py-4 text-lg font-semibold text-white shadow-lg hover:bg-green-900 transition-all"
                  >
                    Agregar Nueva Planta
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="inline-flex items-center justify-center rounded-lg bg-white px-8 py-4 text-lg font-semibold text-green-600 shadow-lg hover:bg-green-50 transition-all"
                  >
                    Crear Cuenta Gratis
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center justify-center rounded-lg bg-green-800 px-8 py-4 text-lg font-semibold text-white shadow-lg hover:bg-green-900 transition-all"
                  >
                    Iniciar Sesión
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-white p-6 shadow-md hover:shadow-lg transition-shadow">
            <div className="rounded-full bg-green-100 p-3 w-fit">
              <Sparkles className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="mt-4 font-semibold text-gray-900">
              Chat con Memoria
            </h3>
            <p className="mt-2 text-sm text-gray-600">
                Planta AI recuerda la historia de cada planta: diagnósticos, tratamientos y evolución
            </p>
          </div>
          
          <div className="rounded-xl bg-white p-6 shadow-md hover:shadow-lg transition-shadow">
            <div className="rounded-full bg-blue-100 p-3 w-fit">
              <Clock className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="mt-4 font-semibold text-gray-900">
              Seguimiento Automático
            </h3>
            <p className="mt-2 text-sm text-gray-600">
              Recordatorios inteligentes para revisar el progreso en 3, 7 o 30 días
            </p>
          </div>
          
          <div className="rounded-xl bg-white p-6 shadow-md hover:shadow-lg transition-shadow">
            <div className="rounded-full bg-purple-100 p-3 w-fit">
              <Shield className="h-6 w-6 text-purple-600" />
            </div>
            <h3 className="mt-4 font-semibold text-gray-900">
              Plan Personalizado
            </h3>
            <p className="mt-2 text-sm text-gray-600">
              Instrucciones específicas para cada planta: riego, luz, fertilización y más
            </p>
          </div>
          
          <div className="rounded-xl bg-white p-6 shadow-md hover:shadow-lg transition-shadow">
            <div className="rounded-full bg-pink-100 p-3 w-fit">
              <Heart className="h-6 w-6 text-pink-600" />
            </div>
            <h3 className="mt-4 font-semibold text-gray-900">
              Una Planta, Un Chat
            </h3>
            <p className="mt-2 text-sm text-gray-600">
              Cada planta tiene su propia conversación. Sin confusiones, solo cuidado enfocado
            </p>
          </div>
        </div>
      </div>

      {/* Main Form Section */}
      <div className="mx-auto max-w-4xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-white p-8 shadow-xl">
          <div className="mb-8 text-center">
            <h3 className="text-3xl font-bold text-gray-900">
              Diagnóstico Rápido
            </h3>
            <p className="mt-2 text-gray-600">
              ¿Necesitas ayuda urgente? Obtén un diagnóstico instantáneo sin crear una cuenta
            </p>
            <p className="mt-2 text-sm text-green-600 font-medium">
              💡 Para seguimiento continuo y mejores resultados, agrega la planta a tu colección
            </p>
          </div>
          
          <DiagnosisForm />
        </div>
      </div>
    </div>
  );
}
