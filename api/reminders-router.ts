import { z } from "zod";
import { eq, and, desc, gte } from "drizzle-orm";
import { createRouter, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { reminders } from "@db/schema";

export const remindersRouter = createRouter({
  list: authedQuery
    .input(z.object({ upcoming: z.boolean().optional() }).optional())
    .query(async ({ ctx, input }) => {
      const db = getDb();
      const userId = ctx.user.id;

      const conditions = [eq(reminders.userId, userId), eq(reminders.isCompleted, "no")];
      if (input?.upcoming) {
        const now = new Date();
        const weekLater = new Date();
        weekLater.setDate(now.getDate() + 7);
        conditions.push(gte(reminders.dueDate, now));
      }

      return db.select().from(reminders).where(and(...conditions)).orderBy(desc(reminders.dueDate));
    }),

  create: authedQuery
    .input(z.object({
      title: z.string().min(1),
      description: z.string().optional(),
      dueDate: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const result = await db.insert(reminders).values({
        userId: ctx.user.id,
        title: input.title,
        description: input.description,
        dueDate: new Date(input.dueDate),
        isCompleted: "no",
      });
      return { id: Number(result.insertId) };
    }),

  update: authedQuery
    .input(z.object({
      id: z.number(),
      title: z.string().min(1).optional(),
      description: z.string().optional(),
      dueDate: z.string().optional(),
      isCompleted: z.enum(["yes", "no"]).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const { id, ...data } = input;
      await db.update(reminders).set({
        ...data,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      }).where(and(eq(reminders.id, id), eq(reminders.userId, ctx.user.id)));
      return { success: true };
    }),

  delete: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      await db.delete(reminders).where(
        and(eq(reminders.id, input.id), eq(reminders.userId, ctx.user.id))
      );
      return { success: true };
    }),
});
