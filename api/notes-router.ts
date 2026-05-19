import { z } from "zod";
import { eq, and, desc, like } from "drizzle-orm";
import { createRouter, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { notes } from "@db/schema";

export const notesRouter = createRouter({
  list: authedQuery
    .input(z.object({ search: z.string().optional() }).optional())
    .query(async ({ ctx, input }) => {
      const db = getDb();
      const userId = ctx.user.id;
      const search = input?.search;

      if (search) {
        return db.select().from(notes).where(
          and(eq(notes.userId, userId), like(notes.title, `%${search}%`))
        ).orderBy(desc(notes.updatedAt));
      }

      return db.select().from(notes).where(eq(notes.userId, userId)).orderBy(desc(notes.updatedAt));
    }),

  create: authedQuery
    .input(z.object({
      title: z.string().min(1),
      content: z.string().optional(),
      tags: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const result = await db.insert(notes).values({
        userId: ctx.user.id,
        title: input.title,
        content: input.content,
        tags: input.tags,
      });
      return { id: Number(result.insertId) };
    }),

  update: authedQuery
    .input(z.object({
      id: z.number(),
      title: z.string().min(1).optional(),
      content: z.string().optional(),
      tags: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const { id, ...data } = input;
      await db.update(notes).set(data).where(
        and(eq(notes.id, id), eq(notes.userId, ctx.user.id))
      );
      return { success: true };
    }),

  delete: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      await db.delete(notes).where(
        and(eq(notes.id, input.id), eq(notes.userId, ctx.user.id))
      );
      return { success: true };
    }),
});
