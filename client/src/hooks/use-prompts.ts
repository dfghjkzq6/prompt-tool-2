import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertPrompt } from "@shared/routes";

// ============================================
// Prompt Hooks
// ============================================

export function usePrompts() {
  return useQuery({
    queryKey: [api.prompts.list.path],
    queryFn: async () => {
      const res = await fetch(api.prompts.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch prompts");
      return api.prompts.list.responses[200].parse(await res.json());
    },
  });
}

export function useImprovePrompt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (promptText: string) => {
      const res = await fetch(api.prompts.improve.path, {
        method: api.prompts.improve.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: promptText, userId: 1 }), // Fixed mock userId as per reqs
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 500) {
          throw new Error("AI Service unavailable");
        }
        throw new Error("Failed to improve prompt");
      }
      return api.prompts.improve.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      // Invalidate history list to show the newly saved prompt
      queryClient.invalidateQueries({ queryKey: [api.prompts.list.path] });
    },
  });
}
