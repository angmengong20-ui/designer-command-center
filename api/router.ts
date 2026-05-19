import { authRouter } from "./auth-router";
import { projectsRouter } from "./projects-router";
import { tasksRouter } from "./tasks-router";
import { notesRouter } from "./notes-router";
import { inspirationsRouter } from "./inspirations-router";
import { remindersRouter } from "./reminders-router";
import { focusRouter } from "./focus-router";
import { dashboardRouter } from "./dashboard-router";
import { createRouter, publicQuery } from "./middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  projects: projectsRouter,
  tasks: tasksRouter,
  notes: notesRouter,
  inspirations: inspirationsRouter,
  reminders: remindersRouter,
  focus: focusRouter,
  dashboard: dashboardRouter,
});

export type AppRouter = typeof appRouter;
