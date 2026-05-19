import { z } from "zod";
import { eq, and, desc } from "drizzle-orm";
import { createRouter, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { focusSessions } from "@db/schema";

export const focusRouter = createRouter({
  list: authedQuery
    .query(async ({ ctx }) => {
      const db = getDb();
      const userId = ctx.user.id;
      return db.select().from(focusSessions)
        .where(eq(focusSessions.userId, userId))
        .orderBy(desc(focusSessions.completedAt))
        .limit(30);
    }),

  create: authedQuery
    .input(z.object({
      duration: z.number().min(1),
      sessionType: z.enum(["focus", "short-break", "long-break"]).default("focus"),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const result = await db.insert(focusSessions).values({
        userId: ctx.user.id,
        duration: input.duration,
        sessionType: input.sessionType,
      });
      return { id: Number(result.insertId) };
    }),

  stats: authedQuery
    .query(async ({ ctx }) => {
      const db = getDb();
      const userId = ctx.user.id;
      const sessions = await db.select().from(focusSessions)
        .where(eq(focusSessions.userId, userId));
      
      const totalMinutes = sessions.reduce((acc, s) => acc + s.duration, 0);
      const totalSessions = sessions.length;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todaySessions = sessions.filter(s => new Date(s.completedAt) >= today);
      const todayMinutes = todaySessions.reduce((acc, s) => acc + s.duration, 0);

      return { totalMinutes, totalSessions, todayMinutes, todaySessions: todaySessions.length };
    }),
});
