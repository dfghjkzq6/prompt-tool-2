import { useState } from "react";
import { useImprovePrompt } from "@/hooks/use-prompts";
import { Wand2, Copy, ArrowRight, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

export default function Generate() {
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState("");
  const { mutate, isPending } = useImprovePrompt();
  const { toast } = useToast();

  const handleImprove = () => {
    if (!prompt.trim()) return;
    
    mutate(prompt, {
      onSuccess: (data) => {
        setResult(data.improved);
        toast({
          title: "Prompt Improved",
          description: "Your prompt has been optimized by AI.",
        });
      },
      onError: () => {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Something went wrong. Please try again.",
        });
      }
    });
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result);
    toast({
      title: "Copied",
      description: "Prompt copied to clipboard",
    });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="space-y-2">
        <h1 className="text-4xl font-display font-bold text-white">Generate</h1>
        <p className="text-muted-foreground text-lg">Transform simple ideas into powerful, professional prompts.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <div className="space-y-4">
          <div className="glass-panel rounded-3xl p-6 h-full flex flex-col">
            <label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-white/50"></div>
              Your Input
            </label>
            <textarea
              className="flex-1 w-full bg-transparent border-none text-lg text-white placeholder:text-white/20 resize-none focus:ring-0 font-body leading-relaxed min-h-[300px]"
              placeholder="Describe what you want the AI to do... e.g., 'Write a blog post about coffee'"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
            <div className="pt-4 flex justify-end">
              <button
                onClick={handleImprove}
                disabled={isPending || !prompt.trim()}
                className="group relative px-6 py-3 bg-white text-black rounded-xl font-bold flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:hover:scale-100 shadow-xl shadow-white/10 overflow-hidden"
              >
                {isPending && <div className="absolute inset-0 bg-white/50 animate-pulse" />}
                <span className="relative z-10 flex items-center gap-2">
                  {isPending ? "Optimizing..." : "Improve Prompt"}
                  {!isPending && <Wand2 className="w-4 h-4 group-hover:rotate-12 transition-transform" />}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Output Section */}
        <div className="space-y-4 relative">
          <div className="hidden lg:flex absolute top-1/2 -left-3 -translate-y-1/2 z-10 justify-center items-center w-6 h-6 rounded-full bg-background border border-white/10 text-muted-foreground">
            <ArrowRight className="w-3 h-3" />
          </div>

          <div className="glass-panel rounded-3xl p-6 h-full flex flex-col border-primary/20 bg-primary/5 relative overflow-hidden">
            {/* Background Glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 blur-[100px] rounded-full pointer-events-none -translate-y-1/2 translate-x-1/2" />

            <div className="flex items-center justify-between mb-4 relative z-10">
              <label className="text-sm font-semibold text-primary uppercase tracking-wider flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
                Optimized Result
              </label>
              {result && (
                <button 
                  onClick={copyToClipboard}
                  className="p-2 hover:bg-primary/20 rounded-lg text-primary transition-colors"
                >
                  <Copy className="w-4 h-4" />
                </button>
              )}
            </div>
            
            <div className="flex-1 relative z-10">
              {result ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="prose prose-invert max-w-none"
                >
                  <p className="text-lg leading-relaxed text-white whitespace-pre-wrap font-mono text-sm md:text-base">
                    {result}
                  </p>
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground/50 space-y-4 min-h-[300px]">
                  <Zap className="w-12 h-12 opacity-20" />
                  <p className="text-sm font-medium">Ready to generate magic</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
