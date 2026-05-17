import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Header } from "~/components/Header";
import { CareReminderCard } from "~/components/CareReminderCard";
import { LocationSetup } from "~/components/LocationSetup";
import { useTRPC } from "~/trpc/react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { AlertCircle, Heart, Sprout, Plus, MessageCircle, Calendar, Leaf, Clock, TrendingUp, Droplet, Bell, Cloud, MapPin, X } from "lucide-react";
import { useAuthStore } from "~/store/useAuthStore";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

export const Route = createFileRoute("/my-plants/")({
  component: MyPlantsPage,
});

function MyPlantsPage() {
  const navigate = useNavigate();
  const trpc = useTRPC();
  const { authToken, isAuthenticated } = useAuthStore();
  const [showAllReminders, setShowAllReminders] = useState(false);
  const [showLocationSetup, setShowLocationSetup] = useState(false);
  const [locationChecked, setLocationChecked] = useState(false);
  
  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated()) {
      navigate({ to: "/login" });
    }
  }, [isAuthenticated, navigate]);
  
  const plantsQuery = useQuery(
    trpc.getPlants.queryOptions({
      authToken: authToken!,
    })
  );
  
  const minioBaseUrlQuery = useQuery(trpc.getMinioBaseUrl.queryOptions());
  
  const followUpsQuery = useQuery(
    trpc.getFollowUps.queryOptions({
      authToken: authToken!,
      status: "pending",
    })
  );
  
  const careRemindersQuery = useQuery(
    trpc.getCareReminders.queryOptions({
      authToken: authToken!,
      isActive: true,
    })
  );
  
  const weatherQuery = useQuery(
    trpc.getWeatherData.queryOptions({
      authToken: authToken!,
    })
  );
  
  const overdueRemindersQuery = useQuery(
    trpc.checkOverdueReminders.queryOptions({
      authToken: authToken!,
    })
  );
  
  const completeCareTaskMutation = useMutation(trpc.completeCareTask.mutationOptions());

  // Check if location is set on mount
  useEffect(() => {
    if (weatherQuery.data && !locationChecked) {
      setLocationChecked(true);
      if (!weatherQuery.data.hasLocation && plantsQuery.data && plantsQuery.data.plants.length > 0) {
        // Show location setup after a brief delay if user has plants but no location
        setTimeout(() => {
          setShowLocationSetup(true);
        }, 2000);
      }
    }
  }, [weatherQuery.data, locationChecked, plantsQuery.data]);

  const handleCompleteTask = async (reminderId: number) => {
    try {
      await completeCareTaskMutation.mutateAsync({
        authToken: authToken!,
        reminderId,
      });
      
      toast.success("¡Tarea completada! 🎉");
      careRemindersQuery.refetch();
      overdueRemindersQuery.refetch();
    } catch (error) {
      console.error("Error completing task:", error);
      toast.error("Error al completar la tarea");
    }
  };

  if (plantsQuery.isLoading || minioBaseUrlQuery.isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
        <Header />
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-green-600 border-t-transparent" />
            <p className="mt-4 text-lg text-gray-600">Cargando tus plantas...</p>
          </div>
        </div>
      </div>
    );
  }

  if (plantsQuery.isError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
        <Header />
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <AlertCircle className="mx-auto h-16 w-16 text-red-500" />
            <p className="mt-4 text-lg text-gray-600">
              No se pudieron cargar tus plantas
            </p>
          </div>
        </div>
      </div>
    );
  }

  const plants = plantsQuery.data?.plants || [];
  const minioBaseUrl = minioBaseUrlQuery.data?.baseUrl || "";
  const followUps = followUpsQuery.data?.followUps || [];
  const careReminders = careRemindersQuery.data?.careReminders || [];
  
  // Calculate care reminders due today or overdue
  const now = new Date();
  const urgentReminders = careReminders.filter((reminder) => {
    const dueDate = new Date(reminder.nextDueDate);
    return dueDate <= now;
  });
  
  const upcomingReminders = careReminders.filter((reminder) => {
    const dueDate = new Date(reminder.nextDueDate);
    const daysUntil = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntil > 0 && daysUntil <= 3;
  });

  const healthStatusConfig = {
    healthy: {
      label: "Saludable",
      color: "bg-green-100 text-green-800",
      icon: "✅",
    },
    needs_attention: {
      label: "Necesita Atención",
      color: "bg-yellow-100 text-yellow-800",
      icon: "⚠️",
    },
    critical: {
      label: "Crítica",
      color: "bg-red-100 text-red-800",
      icon: "🚨",
    },
    unknown: {
      label: "Sin Evaluar",
      color: "bg-gray-100 text-gray-800",
      icon: "❓",
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <Header />
      
      {/* Location Setup Modal */}
      {showLocationSetup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="relative max-w-md w-full">
            <button
              onClick={() => setShowLocationSetup(false)}
              className="absolute -top-2 -right-2 rounded-full bg-white p-2 shadow-lg hover:bg-gray-100 transition-colors z-10"
            >
              <X className="h-5 w-5 text-gray-600" />
            </button>
            <LocationSetup
              onComplete={() => {
                setShowLocationSetup(false);
                weatherQuery.refetch();
              }}
              onSkip={() => setShowLocationSetup(false)}
            />
          </div>
        </div>
      )}
      
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="rounded-full bg-gradient-to-r from-green-600 to-emerald-600 p-3 shadow-lg">
              <Heart className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Mis Plantas</h1>
              <p className="mt-1 text-lg text-gray-600">
                Tu jardín personal con Cloud 🌱
              </p>
            </div>
          </div>
          
          <Link
            to="/plants/new"
            className="flex items-center justify-center space-x-2 rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-3 font-semibold text-white shadow-lg hover:from-green-700 hover:to-emerald-700 hover:shadow-xl transition-all transform hover:scale-105"
          >
            <Plus className="h-5 w-5" />
            <span>Agregar Planta</span>
          </Link>
        </div>

        {/* Summary Cards */}
        {plants.length > 0 && (
          <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-white p-6 shadow-md hover:shadow-lg transition-shadow">
              <div className="flex items-center space-x-3">
                <div className="rounded-full bg-green-100 p-3">
                  <Sprout className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    Total de Plantas
                  </p>
                  <p className="text-3xl font-bold text-gray-900">
                    {plants.length}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-white p-6 shadow-md hover:shadow-lg transition-shadow">
              <div className="flex items-center space-x-3">
                <div className="rounded-full bg-red-100 p-3">
                  <AlertCircle className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    Requieren Atención
                  </p>
                  <p className="text-3xl font-bold text-gray-900">
                    {plants.filter((p) => p.currentHealthStatus === "needs_attention" || p.currentHealthStatus === "critical").length}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-white p-6 shadow-md hover:shadow-lg transition-shadow">
              <div className="flex items-center space-x-3">
                <div className="rounded-full bg-blue-100 p-3">
                  <Calendar className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    Seguimientos
                  </p>
                  <p className="text-3xl font-bold text-gray-900">
                    {followUps.length}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-white p-6 shadow-md hover:shadow-lg transition-shadow">
              <div className="flex items-center space-x-3">
                <div className="rounded-full bg-orange-100 p-3">
                  <Bell className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    Tareas Pendientes
                  </p>
                  <p className="text-3xl font-bold text-gray-900">
                    {overdueRemindersQuery.data?.overdueCount || urgentReminders.length}
                  </p>
                  {overdueRemindersQuery.data && overdueRemindersQuery.data.overdueCount > 0 && (
                    <p className="text-xs text-red-600 font-medium">
                      {overdueRemindersQuery.data.overdueCount} vencidas
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Weather Info */}
        {weatherQuery.data?.weather && (
          <div className="mb-8 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 p-6 shadow-lg text-white">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <MapPin className="h-5 w-5" />
                  <h3 className="text-lg font-semibold">
                    {weatherQuery.data.weather.location.city}, {weatherQuery.data.weather.location.country}
                  </h3>
                </div>
                <div className="flex items-center space-x-4">
                  <div>
                    <p className="text-3xl font-bold">
                      {weatherQuery.data.weather.current.temperature.toFixed(1)}°C
                    </p>
                    <p className="text-sm opacity-90">
                      {weatherQuery.data.weather.current.conditions}
                    </p>
                  </div>
                  <div className="h-12 w-px bg-white opacity-30" />
                  <div>
                    <p className="text-sm opacity-90">Humedad</p>
                    <p className="text-xl font-semibold">
                      {weatherQuery.data.weather.current.humidity.toFixed(0)}%
                    </p>
                  </div>
                </div>
              </div>
              <Cloud className="h-16 w-16 opacity-30" />
            </div>
            <p className="mt-4 text-sm opacity-90">
              💡 Estas condiciones se usan para calcular el riego de tus plantas
            </p>
          </div>
        )}

        {/* Empty State */}
        {plants.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-xl">
            <Leaf className="mx-auto h-16 w-16 text-gray-400" />
            <h2 className="mt-4 text-2xl font-semibold text-gray-900">
              Aún no tienes plantas
            </h2>
            <p className="mt-2 text-gray-600">
              Comienza agregando tu primera planta para que Cloud pueda ayudarte a cuidarla
            </p>
            <Link
              to="/plants/new"
              className="mt-6 inline-flex items-center space-x-2 rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-3 font-semibold text-white shadow-lg hover:from-green-700 hover:to-emerald-700 transition-all"
            >
              <Plus className="h-5 w-5" />
              <span>Agregar Mi Primera Planta</span>
            </Link>
          </div>
        ) : (
          <>
            {/* Urgent Care Reminders */}
            {urgentReminders.length > 0 && (
              <div className="mb-8">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="flex items-center space-x-2 text-2xl font-bold text-gray-900">
                    <Bell className="h-6 w-6 text-orange-600" />
                    <span>Tareas Urgentes</span>
                  </h2>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {urgentReminders.map((reminder) => {
                    const imageUrl = reminder.plant.initialImageKey
                      ? `${minioBaseUrl}/plant-images/${reminder.plant.initialImageKey}`
                      : undefined;
                    
                    return (
                      <CareReminderCard
                        key={reminder.id}
                        id={reminder.id}
                        taskType={reminder.taskType}
                        title={reminder.title}
                        description={reminder.description}
                        frequencyDays={reminder.frequencyDays}
                        nextDueDate={reminder.nextDueDate}
                        lastCompletedAt={reminder.lastCompletedAt}
                        completionCount={reminder.completionCount}
                        plantName={reminder.plant.plantName}
                        plantImage={imageUrl}
                        onComplete={handleCompleteTask}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* Plants Grid */}
            <div className="mb-8">
              <h2 className="mb-4 text-2xl font-bold text-gray-900">
                🌿 Tu Colección
              </h2>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {plants.map((plant) => {
                  const imageUrl = plant.initialImageKey
                    ? `${minioBaseUrl}/plant-images/${plant.initialImageKey}`
                    : null;
                  const statusConfig = healthStatusConfig[plant.currentHealthStatus as keyof typeof healthStatusConfig] || healthStatusConfig.unknown;
                  
                  return (
                    <div
                      key={plant.id}
                      className="group relative overflow-hidden rounded-xl bg-white shadow-md hover:shadow-xl transition-all transform hover:scale-105"
                    >
                      {/* Image */}
                      <div className="h-48 bg-gradient-to-br from-green-100 to-emerald-100 relative">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={plant.plantName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center">
                            <Leaf className="h-16 w-16 text-green-300" />
                          </div>
                        )}
                        
                        {/* Status Badge */}
                        <div className={`absolute top-2 right-2 rounded-full px-3 py-1 text-xs font-semibold shadow-lg ${statusConfig.color}`}>
                          {statusConfig.icon} {statusConfig.label}
                        </div>
                      </div>
                      
                      {/* Content */}
                      <div className="p-4">
                        <h3 className="text-xl font-bold text-gray-900">
                          {plant.plantName}
                        </h3>
                        {plant.speciesCommon && (
                          <p className="text-sm text-gray-600 italic">
                            {plant.speciesCommon}
                          </p>
                        )}
                        
                        <div className="mt-3 space-y-2 text-sm text-gray-600">
                          {plant.locationType && (
                            <div className="flex items-center space-x-2">
                              <span className="font-medium">Ubicación:</span>
                              <span className="capitalize">{plant.locationType}</span>
                            </div>
                          )}
                          {plant.potSize && (
                            <div className="flex items-center space-x-2">
                              <span className="font-medium">Maceta:</span>
                              <span>{plant.potSize}</span>
                            </div>
                          )}
                          <div className="flex items-center space-x-2">
                            <MessageCircle className="h-4 w-4" />
                            <span>{plant.messageCount} mensajes</span>
                          </div>
                          {plant.pendingFollowUps > 0 && (
                            <div className="flex items-center space-x-2 text-orange-600 font-medium">
                              <Calendar className="h-4 w-4" />
                              <span>{plant.pendingFollowUps} seguimientos</span>
                            </div>
                          )}
                        </div>
                        
                        {/* Chat Button */}
                        <Link
                          to="/plants/$plantId/chat"
                          params={{ plantId: plant.id.toString() }}
                          className="mt-4 flex w-full items-center justify-center space-x-2 rounded-lg bg-green-600 px-4 py-2 font-semibold text-white hover:bg-green-700 transition-colors shadow-md hover:shadow-lg"
                        >
                          <MessageCircle className="h-5 w-5" />
                          <span>Abrir Chat</span>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Upcoming Care Reminders */}
            {upcomingReminders.length > 0 && (
              <div className="mb-8">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="flex items-center space-x-2 text-2xl font-bold text-gray-900">
                    <Clock className="h-6 w-6 text-blue-600" />
                    <span>Próximas Tareas</span>
                  </h2>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {upcomingReminders.slice(0, showAllReminders ? undefined : 3).map((reminder) => {
                    const imageUrl = reminder.plant.initialImageKey
                      ? `${minioBaseUrl}/plant-images/${reminder.plant.initialImageKey}`
                      : undefined;
                    
                    return (
                      <CareReminderCard
                        key={reminder.id}
                        id={reminder.id}
                        taskType={reminder.taskType}
                        title={reminder.title}
                        description={reminder.description}
                        frequencyDays={reminder.frequencyDays}
                        nextDueDate={reminder.nextDueDate}
                        lastCompletedAt={reminder.lastCompletedAt}
                        completionCount={reminder.completionCount}
                        plantName={reminder.plant.plantName}
                        plantImage={imageUrl}
                        onComplete={handleCompleteTask}
                      />
                    );
                  })}
                </div>
                {upcomingReminders.length > 3 && !showAllReminders && (
                  <button
                    onClick={() => setShowAllReminders(true)}
                    className="mt-4 w-full rounded-lg border-2 border-gray-300 bg-white px-4 py-2 font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Ver Todos ({upcomingReminders.length})
                  </button>
                )}
              </div>
            )}

            {/* Follow-ups Section */}
            {followUps.length > 0 && (
              <div className="mt-8">
                <h2 className="mb-4 text-2xl font-bold text-gray-900">
                  📆 Seguimientos de Cloud
                </h2>
                <div className="space-y-3">
                  {followUps.map((followUp) => {
                    const dueDate = new Date(followUp.dueDate);
                    const isOverdue = dueDate < new Date();
                    const daysUntil = Math.ceil((dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                    
                    return (
                      <div
                        key={followUp.id}
                        className={`rounded-lg p-4 shadow-md ${isOverdue ? "bg-red-50 border-2 border-red-200" : "bg-blue-50 border-2 border-blue-200"}`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900">
                              {followUp.plant.plantName}
                            </h3>
                            <p className="mt-1 text-sm text-gray-700">
                              {followUp.goal}
                            </p>
                            <p className={`mt-2 text-xs font-medium ${isOverdue ? "text-red-600" : "text-blue-600"}`}>
                              {isOverdue
                                ? `⚠️ Vencido hace ${Math.abs(daysUntil)} días`
                                : `📅 En ${daysUntil} días (${dueDate.toLocaleDateString()})`}
                            </p>
                          </div>
                          <Link
                            to="/plants/$plantId/chat"
                            params={{ plantId: followUp.plant.id.toString() }}
                            className="ml-4 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 transition-colors shadow-md"
                          >
                            Revisar
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
