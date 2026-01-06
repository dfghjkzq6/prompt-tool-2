import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { improvePrompt } from "./aiService";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Seed initial user if not exists
  const seedUser = async () => {
    const existing = await storage.getUser(1);
    if (!existing) {
      await storage.createUser({ username: "demo_user" });
      await storage.createSettings({ userId: 1, temperature: 0.7, tone: "professional", model: "claude-3-5-sonnet-20240620" });
    }
  };
  seedUser();

  // Settings Endpoints
  app.get(api.settings.get.path, async (req, res) => {
    // In a real app, get userId from session/auth
    const userId = 1; 
    const settings = await storage.getSettings(userId);
    if (!settings) {
        // Create default if not exists
        const newSettings = await storage.createSettings({ userId, temperature: 0.7, tone: "professional", model: "claude-3-5-sonnet-20240620" });
        return res.json(newSettings);
    }
    res.json(settings);
  });

  app.put(api.settings.update.path, async (req, res) => {
    const userId = 1;
    try {
      const input = api.settings.update.input.parse(req.body);
      const updated = await storage.updateSettings(userId, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // Prompt Improvement
  app.post(api.prompts.improve.path, async (req, res) => {
    const userId = 1;
    try {
      const input = api.prompts.improve.input.parse(req.body);
      
      // Get settings
      const settings = await storage.getSettings(userId);
      const temperature = settings?.temperature || 0.7;
      const tone = settings?.tone || "professional";
      const model = settings?.model || "claude-3-5-sonnet-20240620";

      // Call AI Service
      const result = await improvePrompt({
        prompt: input.prompt,
        temperature,
        tone,
        model
      });

      // Store in DB
      await storage.createPrompt({
        userId,
        originalText: input.prompt,
        improvedText: result.text
      });

      // Log Usage
      await storage.logUsage({
        userId,
        tokens: result.tokens,
        cost: result.cost
      });

      res.json({ original: input.prompt, improved: result.text });

    } catch (err) {
        console.error(err);
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Failed to improve prompt. Check server logs." });
    }
  });

  // List Prompts (History)
  app.get(api.prompts.list.path, async (req, res) => {
    const userId = 1;
    const prompts = await storage.getPrompts(userId);
    res.json(prompts);
  });

  // Usage Stats
  app.get(api.usage.get.path, async (req, res) => {
    const userId = 1;
    const stats = await storage.getUsageStats(userId);
    res.json({ ...stats, history: [] });
  });

  return httpServer;
}
