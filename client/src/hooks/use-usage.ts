import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useUsage() {
  return useQuery({
    queryKey: [api.usage.get.path],
    queryFn: async () => {
      const res = await fetch(api.usage.get.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch usage stats");
      return api.usage.get.responses[200].parse(await res.json());
    },
  });
}
