import { z } from "zod";
import { eq, and, desc } from "drizzle-orm";
import { createRouter, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { projects } from "@db/schema";

export const projectsRouter = createRouter({
  list: authedQuery
    .input(z.object({ status: z.enum(["all", "active", "on-hold", "completed"]).optional() }).optional())
    .query(async ({ ctx, input }) => {
      const db = getDb();
      const userId = ctx.user.id;
      const status = input?.status ?? "all";

      const conditions = [eq(projects.userId, userId)];
      if (status !== "all") {
        conditions.push(eq(projects.status, status));
      }

      return db.select().from(projects).where(and(...conditions)).orderBy(desc(projects.createdAt));
    }),

  getById: authedQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = getDb();
      const result = await db.select().from(projects).where(
        and(eq(projects.id, input.id), eq(projects.userId, ctx.user.id))
      );
      return result[0] ?? null;
    }),

  create: authedQuery
    .input(z.object({
      name: z.string().min(1),
      description: z.string().optional(),
      status: z.enum(["active", "on-hold", "completed"]).default("active"),
      client: z.string().optional(),
      dueDate: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const result = await db.insert(projects).values({
        userId: ctx.user.id,
        name: input.name,
        description: input.description,
        status: input.status,
        client: input.client,
        dueDate: input.dueDate ? new Date(input.dueDate) : null,
      });
      return { id: Number(result.insertId) };
    }),

  update: authedQuery
    .input(z.object({
      id: z.number(),
      name: z.string().min(1).optional(),
      description: z.string().optional(),
      status: z.enum(["active", "on-hold", "completed"]).optional(),
      client: z.string().optional(),
      dueDate: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const { id, ...data } = input;
      await db.update(projects).set({
        ...data,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      }).where(and(eq(projects.id, id), eq(projects.userId, ctx.user.id)));
      return { success: true };
    }),

  delete: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      await db.delete(projects).where(
        and(eq(projects.id, input.id), eq(projects.userId, ctx.user.id))
      );
      return { success: true };
    }),
});
