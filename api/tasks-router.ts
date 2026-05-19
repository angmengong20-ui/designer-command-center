import { z } from "zod";
import { eq, and, desc } from "drizzle-orm";
import { createRouter, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { tasks } from "@db/schema";

export const tasksRouter = createRouter({
  list: authedQuery
    .input(z.object({
      status: z.enum(["all", "pending", "in-progress", "completed"]).optional(),
      priority: z.enum(["all", "low", "medium", "high"]).optional(),
      projectId: z.number().optional(),
    }).optional())
    .query(async ({ ctx, input }) => {
      const db = getDb();
      const userId = ctx.user.id;
      const status = input?.status ?? "all";
      const priority = input?.priority ?? "all";

      const conditions = [eq(tasks.userId, userId)];
      if (status !== "all") {
        conditions.push(eq(tasks.status, status));
      }
      if (priority !== "all") {
        conditions.push(eq(tasks.priority, priority));
      }
      if (input?.projectId) {
        conditions.push(eq(tasks.projectId, input.projectId));
      }

      return db.select().from(tasks).where(and(...conditions)).orderBy(desc(tasks.createdAt));
    }),

  create: authedQuery
    .input(z.object({
      title: z.string().min(1),
      description: z.string().optional(),
      status: z.enum(["pending", "in-progress", "completed"]).default("pending"),
      priority: z.enum(["low", "medium", "high"]).default("medium"),
      projectId: z.number().optional(),
      dueDate: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const result = await db.insert(tasks).values({
        userId: ctx.user.id,
        title: input.title,
        description: input.description,
        status: input.status,
        priority: input.priority,
        projectId: input.projectId,
        dueDate: input.dueDate ? new Date(input.dueDate) : null,
      });
      return { id: Number(result.insertId) };
    }),

  update: authedQuery
    .input(z.object({
      id: z.number(),
      title: z.string().min(1).optional(),
      description: z.string().optional(),
      status: z.enum(["pending", "in-progress", "completed"]).optional(),
      priority: z.enum(["low", "medium", "high"]).optional(),
      projectId: z.number().optional(),
      dueDate: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const { id, ...data } = input;
      await db.update(tasks).set({
        ...data,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      }).where(and(eq(tasks.id, id), eq(tasks.userId, ctx.user.id)));
      return { success: true };
    }),

  delete: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      await db.delete(tasks).where(
        and(eq(tasks.id, input.id), eq(tasks.userId, ctx.user.id))
      );
      return { success: true };
    }),
});
