import { z } from "zod";
import { eq, and, desc, like } from "drizzle-orm";
import { createRouter, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { inspirations } from "@db/schema";

export const inspirationsRouter = createRouter({
  list: authedQuery
    .input(z.object({ search: z.string().optional() }).optional())
    .query(async ({ ctx, input }) => {
      const db = getDb();
      const userId = ctx.user.id;
      const search = input?.search;

      if (search) {
        return db.select().from(inspirations).where(
          and(eq(inspirations.userId, userId), like(inspirations.title, `%${search}%`))
        ).orderBy(desc(inspirations.createdAt));
      }

      return db.select().from(inspirations)
        .where(eq(inspirations.userId, userId))
        .orderBy(desc(inspirations.createdAt));
    }),

  create: authedQuery
    .input(z.object({
      title: z.string().min(1),
      url: z.string().optional(),
      imageUrl: z.string().optional(),
      description: z.string().optional(),
      tags: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const result = await db.insert(inspirations).values({
        userId: ctx.user.id,
        title: input.title,
        url: input.url,
        imageUrl: input.imageUrl,
        description: input.description,
        tags: input.tags,
      });
      return { id: Number(result.insertId) };
    }),

  update: authedQuery
    .input(z.object({
      id: z.number(),
      title: z.string().min(1).optional(),
      url: z.string().optional(),
      imageUrl: z.string().optional(),
      description: z.string().optional(),
      tags: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const { id, ...data } = input;
      await db.update(inspirations).set(data).where(
        and(eq(inspirations.id, id), eq(inspirations.userId, ctx.user.id))
      );
      return { success: true };
    }),

  delete: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      await db.delete(inspirations).where(
        and(eq(inspirations.id, input.id), eq(inspirations.userId, ctx.user.id))
      );
      return { success: true };
    }),
});
