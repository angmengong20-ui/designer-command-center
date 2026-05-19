import { eq, and, desc, gte } from "drizzle-orm";
import { createRouter, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { projects, tasks, notes, inspirations, reminders } from "@db/schema";

export const dashboardRouter = createRouter({
  stats: authedQuery.query(async ({ ctx }) => {
    const db = getDb();
    const userId = ctx.user.id;

    const allProjects = await db.select().from(projects).where(eq(projects.userId, userId));
    const activeProjects = allProjects.filter(p => p.status === "active");

    const allTasks = await db.select().from(tasks).where(eq(tasks.userId, userId));
    const pendingTasks = allTasks.filter(t => t.status === "pending" || t.status === "in-progress");
    const highPriorityTasks = allTasks.filter(t => t.priority === "high" && t.status !== "completed");

    const allNotes = await db.select().from(notes).where(eq(notes.userId, userId));
    const recentNotes = allNotes.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 5);

    const allInspirations = await db.select().from(inspirations).where(eq(inspirations.userId, userId));
    const latestInspirations = allInspirations.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 6);

    const now = new Date();
    const weekLater = new Date();
    weekLater.setDate(now.getDate() + 7);
    const allReminders = await db.select().from(reminders).where(
      and(eq(reminders.userId, userId), eq(reminders.isCompleted, "no"))
    );
    const upcomingReminders = allReminders
      .filter(r => new Date(r.dueDate) >= now && new Date(r.dueDate) <= weekLater)
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
      .slice(0, 5);

    return {
      counts: {
        totalProjects: allProjects.length,
        activeProjects: activeProjects.length,
        totalTasks: allTasks.length,
        pendingTasks: pendingTasks.length,
        highPriorityTasks: highPriorityTasks.length,
        totalNotes: allNotes.length,
        totalInspirations: allInspirations.length,
        totalReminders: allReminders.length,
        upcomingReminders: upcomingReminders.length,
      },
      activeProjects: activeProjects.slice(0, 5),
      highPriorityTasks: highPriorityTasks.slice(0, 5),
      recentNotes,
      latestInspirations,
      upcomingReminders,
    };
  }),
});
