import { usePrompts } from "@/hooks/use-prompts";
import { formatDistanceToNow } from "date-fns";
import { ArrowRight, Copy, Search, Calendar } from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export default function History() {
  const { data: prompts, isLoading } = usePrompts();
  const { toast } = useToast();
  const [search, setSearch] = useState("");

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: "Prompt copied to clipboard",
    });
  };

  const filteredPrompts = prompts?.filter(p => 
    p.originalText.toLowerCase().includes(search.toLowerCase()) || 
    p.improvedText.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-4xl font-display font-bold text-white">History</h1>
          <p className="text-muted-foreground text-lg">Your past generations and optimizations.</p>
        </div>
        
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search history..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-secondary/50 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-muted-foreground"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-secondary/30 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filteredPrompts?.length === 0 ? (
        <div className="text-center py-20 bg-secondary/20 rounded-3xl border border-white/5 border-dashed">
          <div className="w-16 h-16 bg-secondary/50 rounded-full flex items-center justify-center mx-auto mb-4">
            <HistoryIcon className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">No history yet</h3>
          <p className="text-muted-foreground">Start generating prompts to see them here.</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {filteredPrompts?.map((prompt, index) => (
            <motion.div
              key={prompt.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="glass-panel rounded-2xl p-6 hover:border-primary/30 transition-colors group"
            >
              <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/5">
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                  <Calendar className="w-3 h-3" />
                  {prompt.createdAt && formatDistanceToNow(new Date(prompt.createdAt), { addSuffix: true })}
                </div>
                <button
                  onClick={() => copyToClipboard(prompt.improvedText)}
                  className="p-2 hover:bg-white/10 rounded-lg text-muted-foreground hover:text-white transition-colors opacity-0 group-hover:opacity-100"
                  title="Copy improved prompt"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>

              <div className="grid md:grid-cols-[1fr,auto,1fr] gap-6 items-start">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-2 block uppercase tracking-wider">Original</label>
                  <p className="text-muted-foreground/80 leading-relaxed text-sm line-clamp-3 group-hover:line-clamp-none transition-all">
                    {prompt.originalText}
                  </p>
                </div>

                <div className="hidden md:flex justify-center pt-8 text-muted-foreground/30">
                  <ArrowRight className="w-5 h-5" />
                </div>

                <div className="md:hidden flex justify-center py-2 text-muted-foreground/30">
                  <ArrowRight className="w-5 h-5 rotate-90" />
                </div>

                <div>
                  <label className="text-xs font-semibold text-primary mb-2 block uppercase tracking-wider">Improved</label>
                  <p className="text-white leading-relaxed font-medium text-sm font-mono bg-black/20 p-3 rounded-lg border border-white/5">
                    {prompt.improvedText}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function HistoryIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l4 2" />
    </svg>
  );
}
