import {
  createCallerFactory,
  createTRPCRouter,
  baseProcedure,
} from "~/server/trpc/main";
import { getUploadUrl } from "~/server/trpc/procedures/getUploadUrl";
import { uploadPlantImage } from "~/server/trpc/procedures/uploadPlantImage";
import { getMinioBaseUrl } from "~/server/trpc/procedures/getMinioBaseUrl";
import { diagnosePlant } from "~/server/trpc/procedures/diagnosePlant";
import { getDiagnosisHistory } from "~/server/trpc/procedures/getDiagnosisHistory";
import { getDiagnosisById } from "~/server/trpc/procedures/getDiagnosisById";
import { getSavedPlants } from "~/server/trpc/procedures/getSavedPlants";
import { createPlant } from "~/server/trpc/procedures/createPlant";
import { getPlants } from "~/server/trpc/procedures/getPlants";
import { getPlantById } from "~/server/trpc/procedures/getPlantById";
import { getPlantChatHistory } from "~/server/trpc/procedures/getPlantChatHistory";
import { sendMessageToCloud } from "~/server/trpc/procedures/sendMessageToCloud";
import { getFollowUps } from "~/server/trpc/procedures/getFollowUps";
import { markFollowUpComplete } from "~/server/trpc/procedures/markFollowUpComplete";
import { register } from "~/server/trpc/procedures/register";
import { login } from "~/server/trpc/procedures/login";
import { getCurrentUser } from "~/server/trpc/procedures/getCurrentUser";
import { addHealthLog } from "~/server/trpc/procedures/addHealthLog";
import { getHealthLogs } from "~/server/trpc/procedures/getHealthLogs";
import { createCareReminder } from "~/server/trpc/procedures/createCareReminder";
import { getCareReminders } from "~/server/trpc/procedures/getCareReminders";
import { completeCareTask } from "~/server/trpc/procedures/completeCareTask";
import { updateCareReminder } from "~/server/trpc/procedures/updateCareReminder";
import { checkOverdueReminders } from "~/server/trpc/procedures/checkOverdueReminders";
import { requestLocation } from "~/server/trpc/procedures/requestLocation";
import { getWeatherData } from "~/server/trpc/procedures/getWeatherData";
import { updatePlantMeasurements } from "~/server/trpc/procedures/updatePlantMeasurements";
import { updatePlantEnvironment } from "~/server/trpc/procedures/updatePlantEnvironment";

export const appRouter = createTRPCRouter({
  // Auth
  register,
  login,
  getCurrentUser,
  
  // Existing procedures
  getUploadUrl,
  uploadPlantImage,
  getMinioBaseUrl,
  diagnosePlant,
  getDiagnosisHistory,
  getDiagnosisById,
  getSavedPlants,
  createPlant,
  getPlants,
  getPlantById,
  getPlantChatHistory,
  sendMessageToCloud,
  getFollowUps,
  markFollowUpComplete,
  
  // Health tracking
  addHealthLog,
  getHealthLogs,
  
  // Care reminders
  createCareReminder,
  getCareReminders,
  completeCareTask,
  updateCareReminder,
  checkOverdueReminders,
  
  // Location & Weather
  requestLocation,
  getWeatherData,
  
  // Plant measurements & environment
  updatePlantMeasurements,
  updatePlantEnvironment,
});

export type AppRouter = typeof appRouter;

export const createCaller = createCallerFactory(appRouter);
