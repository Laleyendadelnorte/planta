import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { Header } from "~/components/Header";
import { AddPlantForm } from "~/components/AddPlantForm";
import { ArrowLeft } from "lucide-react";
import { useAuthStore } from "~/store/useAuthStore";

export const Route = createFileRoute("/plants/new/")({
  component: NewPlantPage,
});

function NewPlantPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  
  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated()) {
      navigate({ to: "/login" });
    }
  }, [isAuthenticated, navigate]);
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <Header />
      
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Back Button */}
        <Link
          to="/my-plants"
          className="inline-flex items-center space-x-2 text-green-600 hover:text-green-700 mb-6"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Volver a Mis Plantas</span>
        </Link>
        
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Agregar Nueva Planta</h1>
          <p className="mt-2 text-lg text-gray-600">
            Cuéntale a Planta AI sobre tu nueva planta para comenzar a cuidarla
          </p>
        </div>
        
        {/* Form Card */}
        <div className="rounded-2xl bg-white p-8 shadow-xl">
          <AddPlantForm />
        </div>
      </div>
    </div>
  );
}
