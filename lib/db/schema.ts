import { pgEnum, pgTable, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

// Phase-one subset of the fixed phase-two schema (Development specification, "Schema").
// Column names and types match it exactly, so phase two only adds tables.

export const captureKindEnum = pgEnum("capture_kind", ["alert", "coverage_request", "pro_waitlist", "api_waitlist"]);

export const emailCaptures = pgTable("email_captures", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(),
  ticker: text("ticker").notNull(),
  kind: captureKindEnum("kind").notNull(),
  confirmedAt: timestamp("confirmed_at"),
  note: text("note"), // api_waitlist only, 500 characters at most
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [uniqueIndex("one_capture").on(t.email, t.ticker, t.kind)]);

// Every email sent. forgetSubscriber sets `email` to null; the row stays. Also feeds the per-address daily limit.
export const emailLog = pgTable("email_log", {
  id: serial("id").primaryKey(),
  email: text("email"),
  ticker: text("ticker"),
  kind: text("kind").notNull(),
  status: text("status").notNull(),
  providerId: text("provider_id"),
  sentAt: timestamp("sent_at").defaultNow().notNull(),
});
