import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, json, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  theme: text("theme"),
  message: text("message"),
  genre: text("genre"), // Music genre (pop, rock, folk, etc.)
  language: text("language"), // Song language (english, spanish, etc.)
  photoUrls: json("photo_urls").$type<string[]>().notNull().default([]),
  keepVideoAudio: boolean("keep_video_audio").notNull().default(false), // Whether to keep original audio from video clips
  status: text("status").notNull().default("pending"), // pending, payment_confirmed, in_progress, creating_song, creating_video, completed
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  stripeSessionId: text("stripe_session_id").unique(), // For webhook idempotency
  amount: integer("amount").notNull().default(15000), // $150.00 in cents
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  stripePaymentIntentId: true,
});

export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;
