import { z } from "zod";
import { baseProcedure } from "~/server/trpc/main";
import { db } from "~/server/db";
import { verifyAuthToken } from "~/server/trpc/auth-helper";

export const checkOverdueReminders = baseProcedure
  .input(
    z.object({
      authToken: z.string(),
    })
  )
  .query(async ({ input }) => {
    const userId = verifyAuthToken(input.authToken);
    
    const now = new Date();
    
    // Find all active reminders that are overdue
    const overdueReminders = await db.careReminder.findMany({
      where: {
        plant: {
          userId,
        },
        isActive: true,
        nextDueDate: {
          lt: now,
        },
        isOverdue: false,
      },
      include: {
        plant: {
          select: {
            id: true,
            plantName: true,
            initialImageKey: true,
          },
        },
      },
    });
    
    // Mark them as overdue
    if (overdueReminders.length > 0) {
      await db.careReminder.updateMany({
        where: {
          id: {
            in: overdueReminders.map((r) => r.id),
          },
        },
        data: {
          isOverdue: true,
        },
      });
    }
    
    // Also get reminders due today
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayEnd = new Date(todayStart);
    todayEnd.setDate(todayEnd.getDate() + 1);
    
    const dueTodayReminders = await db.careReminder.findMany({
      where: {
        plant: {
          userId,
        },
        isActive: true,
        nextDueDate: {
          gte: todayStart,
          lt: todayEnd,
        },
      },
      include: {
        plant: {
          select: {
            id: true,
            plantName: true,
            initialImageKey: true,
          },
        },
      },
    });
    
    return {
      overdueCount: overdueReminders.length,
      dueTodayCount: dueTodayReminders.length,
      overdueReminders: overdueReminders.map((r) => ({
        id: r.id,
        plantId: r.plant.id,
        plantName: r.plant.plantName,
        plantImage: r.plant.initialImageKey,
        taskType: r.taskType,
        title: r.title,
        nextDueDate: r.nextDueDate,
        daysOverdue: Math.floor((now.getTime() - r.nextDueDate.getTime()) / (1000 * 60 * 60 * 24)),
      })),
      dueTodayReminders: dueTodayReminders.map((r) => ({
        id: r.id,
        plantId: r.plant.id,
        plantName: r.plant.plantName,
        plantImage: r.plant.initialImageKey,
        taskType: r.taskType,
        title: r.title,
        nextDueDate: r.nextDueDate,
      })),
    };
  });
