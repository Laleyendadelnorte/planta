import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Header } from "~/components/Header";
import { ChatMessage } from "~/components/ChatMessage";
import { ChatInput } from "~/components/ChatInput";
import { HealthLogCard } from "~/components/HealthLogCard";
import { AddHealthLogForm } from "~/components/AddHealthLogForm";
import { CareReminderCard } from "~/components/CareReminderCard";
import { AddCareReminderForm } from "~/components/AddCareReminderForm";
import { useTRPC } from "~/trpc/react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ArrowLeft, Leaf, AlertCircle, Loader2, Info, MessageCircle, Activity, Bell, Plus, X } from "lucide-react";
import toast from "react-hot-toast";
import { useAuthStore } from "~/store/useAuthStore";

export const Route = createFileRoute("/plants/$plantId/chat")({
  component: PlantChatPage,
});

function PlantChatPage() {
  const { plantId } = Route.useParams();
  const trpc = useTRPC();
  const navigate = useNavigate();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isLoadingMessage, setIsLoadingMessage] = useState(false);
  const { authToken, isAuthenticated } = useAuthStore();
  const [activeTab, setActiveTab] = useState<"chat" | "health" | "reminders">("chat");
  const [showAddHealthLog, setShowAddHealthLog] = useState(false);
  const [showAddReminder, setShowAddReminder] = useState(false);
  
  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated()) {
      navigate({ to: "/login" });
    }
  }, [isAuthenticated, navigate]);
  
  const plantQuery = useQuery(
    trpc.getPlantById.queryOptions({
      authToken: authToken!,
      plantId: parseInt(plantId),
    })
  );
  
  const chatHistoryQuery = useQuery(
    trpc.getPlantChatHistory.queryOptions({
      authToken: authToken!,
      plantId: parseInt(plantId),
      limit: 50,
    })
  );
  
  const minioBaseUrlQuery = useQuery(trpc.getMinioBaseUrl.queryOptions());
  
  const healthLogsQuery = useQuery(
    trpc.getHealthLogs.queryOptions({
      authToken: authToken!,
      plantId: parseInt(plantId),
      limit: 20,
    })
  );
  
  const careRemindersQuery = useQuery(
    trpc.getCareReminders.queryOptions({
      authToken: authToken!,
      plantId: parseInt(plantId),
      isActive: true,
    })
  );
  
  const getUploadUrlMutation = useMutation(trpc.getUploadUrl.mutationOptions());
  const sendMessageMutation = useMutation(trpc.sendMessageToCloud.mutationOptions());
  const completeCareTaskMutation = useMutation(trpc.completeCareTask.mutationOptions());
  
  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistoryQuery.data?.messages]);
  
  const handleSendMessage = async (text: string, imageFiles: File[]) => {
    if (!text && imageFiles.length === 0) return;
    
    setIsLoadingMessage(true);
    
    try {
      // Upload images first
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
      
      // Send message to Planta AI
      await sendMessageMutation.mutateAsync({
        authToken: authToken!,
        plantId: parseInt(plantId),
        messageText: text || "Ver las fotos adjuntas",
        imageKeys: imageKeys.length > 0 ? imageKeys : undefined,
      });
      
      // Refetch chat history
      await chatHistoryQuery.refetch();
      await plantQuery.refetch();
      
      toast.success("Mensaje enviado");
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Error al enviar el mensaje. Intenta de nuevo.");
    } finally {
      setIsLoadingMessage(false);
    }
  };
  
  const handleCompleteTask = async (reminderId: number) => {
    try {
      await completeCareTaskMutation.mutateAsync({
        authToken: authToken!,
        reminderId,
      });
      
      toast.success("¡Tarea completada! 🎉");
      careRemindersQuery.refetch();
    } catch (error) {
      console.error("Error completing task:", error);
      toast.error("Error al completar la tarea");
    }
  };
  
  if (plantQuery.isLoading || chatHistoryQuery.isLoading || minioBaseUrlQuery.isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
        <Header />
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-green-600" />
            <p className="mt-4 text-lg text-gray-600">Cargando chat...</p>
          </div>
        </div>
      </div>
    );
  }
  
  if (plantQuery.isError || !plantQuery.data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
        <Header />
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <AlertCircle className="mx-auto h-16 w-16 text-red-500" />
            <p className="mt-4 text-lg text-gray-600">
              No se pudo cargar la planta
            </p>
            <Link
              to="/my-plants"
              className="mt-4 inline-flex items-center space-x-2 text-green-600 hover:text-green-700"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>Volver a Mis Plantas</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }
  
  const plant = plantQuery.data.plant;
  const messages = chatHistoryQuery.data?.messages || [];
  const minioBaseUrl = minioBaseUrlQuery.data?.baseUrl || "";
  
  const healthStatusConfig = {
    healthy: { label: "Saludable", color: "text-green-600", bgColor: "bg-green-100" },
    needs_attention: { label: "Necesita Atención", color: "text-yellow-600", bgColor: "bg-yellow-100" },
    critical: { label: "Crítica", color: "text-red-600", bgColor: "bg-red-100" },
    unknown: { label: "Sin Evaluar", color: "text-gray-600", bgColor: "bg-gray-100" },
  };
  
  const statusConfig = healthStatusConfig[plant.currentHealthStatus as keyof typeof healthStatusConfig] || healthStatusConfig.unknown;
  
  return (
    <div className="flex h-screen flex-col bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <Header />
      
      {/* Plant Info Header */}
      <div className="border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto max-w-5xl px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                to="/my-plants"
                className="rounded-lg p-2 hover:bg-gray-100 transition-colors"
              >
                <ArrowLeft className="h-5 w-5 text-gray-600" />
              </Link>
              
              <div className="flex items-center space-x-3">
                {plant.initialImageKey ? (
                  <img
                    src={`${minioBaseUrl}/plant-images/${plant.initialImageKey}`}
                    alt={plant.plantName}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                    <Leaf className="h-6 w-6 text-green-600" />
                  </div>
                )}
                
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {plant.plantName}
                  </h2>
                  {plant.speciesCommon && (
                    <p className="text-sm text-gray-600 italic">
                      {plant.speciesCommon}
                    </p>
                  )}
                </div>
              </div>
            </div>
            
            <div className={`flex items-center space-x-2 rounded-full px-4 py-2 ${statusConfig.bgColor}`}>
              <div className={`h-2 w-2 rounded-full ${statusConfig.color.replace("text-", "bg-")}`} />
              <span className={`text-sm font-medium ${statusConfig.color}`}>
                {statusConfig.label}
              </span>
            </div>
          </div>
          
          {/* Plant Details */}
          {(plant.locationType || plant.potSize) && (
            <div className="mt-3 flex items-center space-x-4 text-sm text-gray-600">
              {plant.locationType && (
                <div className="flex items-center space-x-1">
                  <Info className="h-4 w-4" />
                  <span className="capitalize">{plant.locationType}</span>
                </div>
              )}
              {plant.potSize && (
                <div className="flex items-center space-x-1">
                  <span>•</span>
                  <span>Maceta: {plant.potSize}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      {/* Tabs */}
      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-5xl px-4">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab("chat")}
              className={`flex items-center space-x-2 border-b-2 py-4 px-1 text-sm font-medium transition-colors ${
                activeTab === "chat"
                  ? "border-green-600 text-green-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <MessageCircle className="h-5 w-5" />
              <span>Chat con Planta AI</span>
              {messages.length > 0 && (
                <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700">
                  {messages.length}
                </span>
              )}
            </button>
            
            <button
              onClick={() => setActiveTab("health")}
              className={`flex items-center space-x-2 border-b-2 py-4 px-1 text-sm font-medium transition-colors ${
                activeTab === "health"
                  ? "border-green-600 text-green-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <Activity className="h-5 w-5" />
              <span>Historial de Salud</span>
              {healthLogsQuery.data?.healthLogs && healthLogsQuery.data.healthLogs.length > 0 && (
                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700">
                  {healthLogsQuery.data.healthLogs.length}
                </span>
              )}
            </button>
            
            <button
              onClick={() => setActiveTab("reminders")}
              className={`flex items-center space-x-2 border-b-2 py-4 px-1 text-sm font-medium transition-colors ${
                activeTab === "reminders"
                  ? "border-green-600 text-green-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <Bell className="h-5 w-5" />
              <span>Recordatorios</span>
              {careRemindersQuery.data?.careReminders && careRemindersQuery.data.careReminders.length > 0 && (
                <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs text-orange-700">
                  {careRemindersQuery.data.careReminders.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
      
      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === "chat" && (
          <div className="mx-auto max-w-5xl px-4 py-6">
            {messages.length === 0 ? (
              <div className="flex h-full items-center justify-center">
                <div className="text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-purple-500">
                    <Leaf className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    ¡Hola! Soy Planta AI
                  </h3>
                  <p className="mt-2 text-gray-600">
                    Cuéntame sobre {plant.plantName}. ¿Cómo puedo ayudarte hoy?
                  </p>
                  <p className="mt-4 text-sm text-gray-500">
                    Puedes enviarme fotos y descripciones de cualquier problema que notes
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {messages.map((message) => (
                  <ChatMessage
                    key={message.id}
                    role={message.role as "user" | "assistant"}
                    text={message.text}
                    imageKeys={message.imageKeys}
                    minioBaseUrl={minioBaseUrl}
                    createdAt={message.createdAt}
                  />
                ))}
                
                {isLoadingMessage && (
                  <div className="flex justify-start">
                    <div className="flex items-center space-x-3 rounded-2xl bg-white px-4 py-3 shadow-md">
                      <Loader2 className="h-5 w-5 animate-spin text-green-600" />
                      <span className="text-gray-600">Planta AI está analizando...</span>
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        )}
        
        {activeTab === "health" && (
          <div className="mx-auto max-w-5xl px-4 py-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">
                Historial de Salud
              </h2>
              <button
                onClick={() => setShowAddHealthLog(true)}
                className="flex items-center space-x-2 rounded-lg bg-green-600 px-4 py-2 font-semibold text-white hover:bg-green-700 transition-colors shadow-md"
              >
                <Plus className="h-5 w-5" />
                <span>Agregar Registro</span>
              </button>
            </div>
            
            {showAddHealthLog && (
              <div className="mb-6 rounded-xl bg-white p-6 shadow-lg">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Nuevo Registro de Salud
                  </h3>
                  <button
                    onClick={() => setShowAddHealthLog(false)}
                    className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <AddHealthLogForm
                  plantId={parseInt(plantId)}
                  onSuccess={() => {
                    setShowAddHealthLog(false);
                    healthLogsQuery.refetch();
                    plantQuery.refetch();
                  }}
                  onCancel={() => setShowAddHealthLog(false)}
                />
              </div>
            )}
            
            {healthLogsQuery.isLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-green-600" />
              </div>
            ) : healthLogsQuery.data?.healthLogs && healthLogsQuery.data.healthLogs.length > 0 ? (
              <div className="space-y-4">
                {healthLogsQuery.data.healthLogs.map((log) => (
                  <HealthLogCard
                    key={log.id}
                    healthStatus={log.healthStatus}
                    notes={log.notes}
                    imageKeys={log.imageKeys}
                    height={log.height}
                    leafCount={log.leafCount}
                    newGrowth={log.newGrowth}
                    createdAt={log.createdAt}
                    minioBaseUrl={minioBaseUrl}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-xl bg-gray-50 p-12 text-center">
                <Activity className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-4 text-lg font-semibold text-gray-900">
                  No hay registros aún
                </h3>
                <p className="mt-2 text-gray-600">
                  Comienza a llevar un registro de la salud de {plant.plantName}
                </p>
                <button
                  onClick={() => setShowAddHealthLog(true)}
                  className="mt-4 inline-flex items-center space-x-2 rounded-lg bg-green-600 px-4 py-2 font-semibold text-white hover:bg-green-700 transition-colors"
                >
                  <Plus className="h-5 w-5" />
                  <span>Agregar Primer Registro</span>
                </button>
              </div>
            )}
          </div>
        )}
        
        {activeTab === "reminders" && (
          <div className="mx-auto max-w-5xl px-4 py-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">
                Recordatorios de Cuidado
              </h2>
              <button
                onClick={() => setShowAddReminder(true)}
                className="flex items-center space-x-2 rounded-lg bg-green-600 px-4 py-2 font-semibold text-white hover:bg-green-700 transition-colors shadow-md"
              >
                <Plus className="h-5 w-5" />
                <span>Agregar Recordatorio</span>
              </button>
            </div>
            
            {showAddReminder && (
              <div className="mb-6 rounded-xl bg-white p-6 shadow-lg">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Nuevo Recordatorio
                  </h3>
                  <button
                    onClick={() => setShowAddReminder(false)}
                    className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <AddCareReminderForm
                  plantId={parseInt(plantId)}
                  onSuccess={() => {
                    setShowAddReminder(false);
                    careRemindersQuery.refetch();
                  }}
                  onCancel={() => setShowAddReminder(false)}
                />
              </div>
            )}
            
            {careRemindersQuery.isLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-green-600" />
              </div>
            ) : careRemindersQuery.data?.careReminders && careRemindersQuery.data.careReminders.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {careRemindersQuery.data.careReminders.map((reminder) => {
                  const imageUrl = plant.initialImageKey
                    ? `${minioBaseUrl}/plant-images/${plant.initialImageKey}`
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
                      plantName={plant.plantName}
                      plantImage={imageUrl}
                      onComplete={handleCompleteTask}
                    />
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl bg-gray-50 p-12 text-center">
                <Bell className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-4 text-lg font-semibold text-gray-900">
                  No hay recordatorios configurados
                </h3>
                <p className="mt-2 text-gray-600">
                  Configura recordatorios para riego, fertilización y otros cuidados
                </p>
                <button
                  onClick={() => setShowAddReminder(true)}
                  className="mt-4 inline-flex items-center space-x-2 rounded-lg bg-green-600 px-4 py-2 font-semibold text-white hover:bg-green-700 transition-colors"
                >
                  <Plus className="h-5 w-5" />
                  <span>Agregar Primer Recordatorio</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Chat Input - Only show on chat tab */}
      {activeTab === "chat" && (
        <div className="border-t border-gray-200 bg-white shadow-lg">
          <div className="mx-auto max-w-5xl">
            <ChatInput
              onSend={handleSendMessage}
              disabled={isLoadingMessage}
            />
          </div>
        </div>
      )}
    </div>
  );
}
