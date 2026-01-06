import { db } from "./db";
import {
  users, prompts, settings, usage,
  type User, type InsertUser,
  type Prompt, type InsertPrompt,
  type Settings, type InsertSettings,
  type Usage, type InsertUsage
} from "@shared/schema";
import { eq, desc, sum } from "drizzle-orm";

export interface IStorage {
  // User
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Prompts
  createPrompt(prompt: InsertPrompt): Promise<Prompt>;
  getPrompts(userId: number): Promise<Prompt[]>;

  // Settings
  getSettings(userId: number): Promise<Settings | undefined>;
  updateSettings(userId: number, settings: Partial<InsertSettings>): Promise<Settings>;
  createSettings(settings: InsertSettings): Promise<Settings>;

  // Usage
  logUsage(usage: InsertUsage): Promise<Usage>;
  getUsageStats(userId: number): Promise<{ totalTokens: number; totalCost: number }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async createPrompt(insertPrompt: InsertPrompt): Promise<Prompt> {
    const [prompt] = await db.insert(prompts).values(insertPrompt).returning();
    return prompt;
  }

  async getPrompts(userId: number): Promise<Prompt[]> {
    return await db.select().from(prompts).where(eq(prompts.userId, userId)).orderBy(desc(prompts.createdAt));
  }

  async getSettings(userId: number): Promise<Settings | undefined> {
    const [setting] = await db.select().from(settings).where(eq(settings.userId, userId));
    return setting;
  }

  async createSettings(insertSettings: InsertSettings): Promise<Settings> {
    const [setting] = await db.insert(settings).values(insertSettings).returning();
    return setting;
  }

  async updateSettings(userId: number, updates: Partial<InsertSettings>): Promise<Settings> {
    const existing = await this.getSettings(userId);
    if (!existing) {
       return this.createSettings({ ...updates, userId } as InsertSettings);
    }
    const [updated] = await db.update(settings)
      .set(updates)
      .where(eq(settings.userId, userId))
      .returning();
    return updated;
  }

  async logUsage(insertUsage: InsertUsage): Promise<Usage> {
    const [record] = await db.insert(usage).values(insertUsage).returning();
    return record;
  }

  async getUsageStats(userId: number): Promise<{ totalTokens: number; totalCost: number }> {
    const result = await db
      .select({
        totalTokens: sum(usage.tokens),
        totalCost: sum(usage.cost)
      })
      .from(usage)
      .where(eq(usage.userId, userId));
    
    return {
      totalTokens: Number(result[0]?.totalTokens || 0),
      totalCost: Number(result[0]?.totalCost || 0)
    };
  }
}

export const storage = new DatabaseStorage();
