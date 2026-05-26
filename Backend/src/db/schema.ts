import { relations } from "drizzle-orm";
import { integer, jsonb, pgEnum, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", ["admin"]);
export const documentTypeEnum = pgEnum("document_type", ["reference", "comparison"]);
export const documentStatusEnum = pgEnum("document_status", ["uploaded", "processed", "failed"]);
export const comparisonJobStatusEnum = pgEnum("comparison_job_status", [
  "queued",
  "processing",
  "completed",
  "completed_with_errors",
  "failed",
]);
export const comparisonItemStatusEnum = pgEnum("comparison_item_status", [
  "queued",
  "processing",
  "completed",
  "failed",
]);

export const users = pgTable("users", {
  id: varchar("id", { length: 36 }).primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: userRoleEnum("role").notNull().default("admin"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const documents = pgTable("documents", {
  id: varchar("id", { length: 36 }).primaryKey(),
  ownerId: varchar("owner_id", { length: 36 })
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  type: documentTypeEnum("type").notNull(),
  status: documentStatusEnum("status").notNull().default("uploaded"),
  originalName: text("original_name").notNull(),
  mimeType: varchar("mime_type", { length: 255 }).notNull(),
  filePath: text("file_path").notNull(),
  extractedText: text("extracted_text"),
  extractionError: text("extraction_error"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const comparisonJobs = pgTable("comparison_jobs", {
  id: varchar("id", { length: 36 }).primaryKey(),
  ownerId: varchar("owner_id", { length: 36 })
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  referenceDocumentId: varchar("reference_document_id", { length: 36 })
    .notNull()
    .references(() => documents.id, { onDelete: "restrict" }),
  status: comparisonJobStatusEnum("status").notNull().default("queued"),
  totalDocuments: integer("total_documents").notNull().default(0),
  processedDocuments: integer("processed_documents").notNull().default(0),
  failedDocuments: integer("failed_documents").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  startedAt: timestamp("started_at", { withTimezone: true }),
  completedAt: timestamp("completed_at", { withTimezone: true }),
});

export const comparisonJobItems = pgTable("comparison_job_items", {
  id: varchar("id", { length: 36 }).primaryKey(),
  jobId: varchar("job_id", { length: 36 })
    .notNull()
    .references(() => comparisonJobs.id, { onDelete: "cascade" }),
  comparisonDocumentId: varchar("comparison_document_id", { length: 36 })
    .notNull()
    .references(() => documents.id, { onDelete: "restrict" }),
  status: comparisonItemStatusEnum("status").notNull().default("queued"),
  mismatchData: jsonb("mismatch_data"),
  summary: text("summary"),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  startedAt: timestamp("started_at", { withTimezone: true }),
  completedAt: timestamp("completed_at", { withTimezone: true }),
});

export const userRelations = relations(users, ({ many }) => ({
  documents: many(documents),
  comparisonJobs: many(comparisonJobs),
}));

export const documentRelations = relations(documents, ({ one, many }) => ({
  owner: one(users, {
    fields: [documents.ownerId],
    references: [users.id],
  }),
  comparisonJobsAsReference: many(comparisonJobs),
  comparisonItems: many(comparisonJobItems),
}));

export const comparisonJobRelations = relations(comparisonJobs, ({ one, many }) => ({
  owner: one(users, {
    fields: [comparisonJobs.ownerId],
    references: [users.id],
  }),
  referenceDocument: one(documents, {
    fields: [comparisonJobs.referenceDocumentId],
    references: [documents.id],
  }),
  items: many(comparisonJobItems),
}));

export const comparisonJobItemRelations = relations(comparisonJobItems, ({ one }) => ({
  job: one(comparisonJobs, {
    fields: [comparisonJobItems.jobId],
    references: [comparisonJobs.id],
  }),
  comparisonDocument: one(documents, {
    fields: [comparisonJobItems.comparisonDocumentId],
    references: [documents.id],
  }),
}));
