import { and, eq, inArray } from "drizzle-orm";

import { db } from "../db/index.js";
import { documents } from "../db/schema.js";

export const documentRepo = {
  async create(document: typeof documents.$inferInsert) {
    await db.insert(documents).values(document);
    return this.findById(document.id, document.ownerId);
  },

  async findById(id: string, ownerId: string) {
    return db.query.documents.findFirst({
      where: and(eq(documents.id, id), eq(documents.ownerId, ownerId)),
    });
  },

  async findManyByIds(ids: string[], ownerId: string) {
    if (ids.length === 0) {
      return [];
    }

    return db.query.documents.findMany({
      where: and(inArray(documents.id, ids), eq(documents.ownerId, ownerId)),
    });
  },

  async listByOwner(ownerId: string) {
    return db.query.documents.findMany({
      where: eq(documents.ownerId, ownerId),
      orderBy: (table, { desc }) => [desc(table.createdAt)],
    });
  },

  async updateExtraction(
    id: string,
    ownerId: string,
    updates: Pick<typeof documents.$inferInsert, "status" | "extractedText" | "extractionError">,
  ) {
    await db
      .update(documents)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(and(eq(documents.id, id), eq(documents.ownerId, ownerId)));

    return this.findById(id, ownerId);
  },

  async deleteById(id: string, ownerId: string) {
    await db
      .delete(documents)
      .where(and(eq(documents.id, id), eq(documents.ownerId, ownerId)));
  },
};
