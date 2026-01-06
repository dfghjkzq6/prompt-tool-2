import { pgTable, text, serial, integer, boolean, timestamp, jsonb, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
});

export const prompts = pgTable("prompts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(), // In a real app, this would be a FK. For now, we'll trust the header/mock.
  originalText: text("original_text").notNull(),
  improvedText: text("improved_text").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  temperature: real("temperature").default(0.7),
  tone: text("tone").default("professional"),
  model: text("model").default("claude-3-5-sonnet-20240620"),
});

export const usage = pgTable("usage", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  tokens: integer("tokens").notNull(),
  cost: real("cost").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertPromptSchema = createInsertSchema(prompts).omit({ id: true, createdAt: true });
export const insertSettingsSchema = createInsertSchema(settings).omit({ id: true });
export const insertUsageSchema = createInsertSchema(usage).omit({ id: true, createdAt: true });

export type User = typeof users.$inferSelect;
export type Prompt = typeof prompts.$inferSelect;
export type Settings = typeof settings.$inferSelect;
export type Usage = typeof usage.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertPrompt = z.infer<typeof insertPromptSchema>;
export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type InsertUsage = z.infer<typeof insertUsageSchema>;
