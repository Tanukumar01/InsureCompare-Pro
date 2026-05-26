import { and, eq } from "drizzle-orm";

import { db } from "../db/index.js";
import { comparisonJobItems, comparisonJobs } from "../db/schema.js";

export const comparisonRepo = {
  async createJob(job: typeof comparisonJobs.$inferInsert) {
    await db.insert(comparisonJobs).values(job);
    return this.findJobById(job.id, job.ownerId);
  },

  async createJobItems(items: Array<typeof comparisonJobItems.$inferInsert>) {
    if (items.length === 0) {
      return [];
    }

    await db.insert(comparisonJobItems).values(items);
    return this.findItemsByJobId(items[0].jobId);
  },

  async findJobById(id: string, ownerId: string) {
    return db.query.comparisonJobs.findFirst({
      where: and(eq(comparisonJobs.id, id), eq(comparisonJobs.ownerId, ownerId)),
      with: {
        referenceDocument: true,
        items: {
          with: {
            comparisonDocument: true,
          },
        },
      },
    });
  },

  async findJobByIdForWorker(id: string) {
    return db.query.comparisonJobs.findFirst({
      where: eq(comparisonJobs.id, id),
      with: {
        referenceDocument: true,
        items: {
          with: {
            comparisonDocument: true,
          },
        },
      },
    });
  },

  async listJobsByOwner(ownerId: string) {
    return db.query.comparisonJobs.findMany({
      where: eq(comparisonJobs.ownerId, ownerId),
      with: {
        referenceDocument: true,
        items: {
          with: {
            comparisonDocument: true,
          },
        },
      },
      orderBy: (table, { desc }) => [desc(table.createdAt)],
    });
  },

  async findItemsByJobId(jobId: string) {
    return db.query.comparisonJobItems.findMany({
      where: eq(comparisonJobItems.jobId, jobId),
      with: {
        comparisonDocument: true,
      },
      orderBy: (table, { asc }) => [asc(table.createdAt)],
    });
  },

  async findReferenceJobByDocumentId(ownerId: string, documentId: string) {
    return db.query.comparisonJobs.findFirst({
      where: and(
        eq(comparisonJobs.ownerId, ownerId),
        eq(comparisonJobs.referenceDocumentId, documentId),
      ),
    });
  },

  async findComparisonItemByDocumentId(ownerId: string, documentId: string) {
    const rows = await db
      .select({
        id: comparisonJobItems.id,
      })
      .from(comparisonJobItems)
      .innerJoin(comparisonJobs, eq(comparisonJobItems.jobId, comparisonJobs.id))
      .where(
        and(
          eq(comparisonJobs.ownerId, ownerId),
          eq(comparisonJobItems.comparisonDocumentId, documentId),
        ),
      )
      .limit(1);

    return rows[0] ?? null;
  },

  async updateJob(
    id: string,
    updates: Partial<typeof comparisonJobs.$inferInsert>,
  ) {
    await db.update(comparisonJobs).set(updates).where(eq(comparisonJobs.id, id));
  },

  async updateJobItem(
    id: string,
    updates: Partial<typeof comparisonJobItems.$inferInsert>,
  ) {
    await db.update(comparisonJobItems).set(updates).where(eq(comparisonJobItems.id, id));
  },
};
