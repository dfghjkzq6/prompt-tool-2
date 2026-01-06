import { useSettings, useUpdateSettings } from "@/hooks/use-settings";
import { useUsage } from "@/hooks/use-usage";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertSettingsSchema, type InsertSettings } from "@shared/schema";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";
import { Save, User, Sliders, LineChart, Cpu } from "lucide-react";

export default function Settings() {
  const { data: settings, isLoading } = useSettings();
  const { data: usage } = useUsage();
  const { mutate, isPending } = useUpdateSettings();
  const { toast } = useToast();

  const form = useForm<InsertSettings>({
    resolver: zodResolver(insertSettingsSchema),
    defaultValues: {
      temperature: 0.7,
      tone: "professional",
      model: "claude-3-5-sonnet-20240620",
    },
  });

  useEffect(() => {
    if (settings) {
      form.reset({
        temperature: settings.temperature || 0.7,
        tone: settings.tone || "professional",
        model: settings.model || "claude-3-5-sonnet-20240620",
      });
    }
  }, [settings, form]);

  const onSubmit = (data: InsertSettings) => {
    mutate(data, {
      onSuccess: () => {
        toast({
          title: "Settings Saved",
          description: "Your preferences have been updated.",
        });
      },
    });
  };

  if (isLoading) return <div className="p-8 text-center text-muted-foreground">Loading settings...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="space-y-2">
        <h1 className="text-4xl font-display font-bold text-white">Settings</h1>
        <p className="text-muted-foreground text-lg">Customize your AI experience and view usage stats.</p>
      </div>

      <div className="grid gap-8">
        {/* Usage Stats Card */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel p-6 rounded-2xl border-primary/20 bg-gradient-to-br from-primary/10 to-transparent"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
              <LineChart className="w-5 h-5 text-primary" />
            </div>
            <h3 className="text-xl font-bold text-white">Usage Statistics</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 bg-background/50 rounded-xl border border-white/5">
              <p className="text-sm text-muted-foreground mb-1">Total Tokens Consumed</p>
              <p className="text-3xl font-mono font-bold text-white">{usage?.totalTokens.toLocaleString() || 0}</p>
            </div>
            <div className="p-4 bg-background/50 rounded-xl border border-white/5">
              <p className="text-sm text-muted-foreground mb-1">Estimated Cost</p>
              <p className="text-3xl font-mono font-bold text-white">${usage?.totalCost.toFixed(4) || "0.0000"}</p>
            </div>
          </div>
        </motion.div>

        {/* Configuration Form */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-panel p-8 rounded-3xl"
        >
          <div className="flex items-center gap-3 mb-8 pb-6 border-b border-white/10">
            <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
              <Sliders className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-xl font-bold text-white">AI Configuration</h3>
          </div>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <label className="text-sm font-semibold text-white">Model Selection</label>
                <div className="relative">
                  <select
                    {...form.register("model")}
                    className="w-full bg-secondary text-white border border-white/10 rounded-xl p-4 appearance-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all cursor-pointer hover:bg-secondary/80"
                  >
                    <option value="claude-3-5-sonnet-20240620">Claude 3.5 Sonnet</option>
                    <option value="claude-3-opus-20240229">Claude 3 Opus</option>
                    <option value="gpt-4o">GPT-4o</option>
                  </select>
                  <Cpu className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
                </div>
                <p className="text-xs text-muted-foreground">Select the AI model used for prompt optimization.</p>
              </div>

              <div className="space-y-4">
                <label className="text-sm font-semibold text-white">Response Tone</label>
                <select
                  {...form.register("tone")}
                  className="w-full bg-secondary text-white border border-white/10 rounded-xl p-4 focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all cursor-pointer hover:bg-secondary/80"
                >
                  <option value="professional">Professional</option>
                  <option value="creative">Creative</option>
                  <option value="casual">Casual</option>
                  <option value="academic">Academic</option>
                </select>
                <p className="text-xs text-muted-foreground">Adjusts the style of the improved prompt.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between">
                <label className="text-sm font-semibold text-white">Creativity (Temperature)</label>
                <span className="text-sm font-mono text-primary">{form.watch("temperature")}</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                {...form.register("temperature", { valueAsNumber: true })}
                className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Precise</span>
                <span>Balanced</span>
                <span>Creative</span>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={isPending}
                className="px-8 py-4 bg-white text-black rounded-xl font-bold hover:bg-white/90 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-2 shadow-xl shadow-white/5"
              >
                {isPending ? "Saving..." : "Save Preferences"}
                <Save className="w-4 h-4" />
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
