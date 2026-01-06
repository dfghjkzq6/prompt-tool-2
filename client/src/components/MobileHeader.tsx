import { Link, useLocation } from "wouter";
import { Sparkles, History, Settings, Menu, X, Zap } from "lucide-react";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export function MobileHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const [location] = useLocation();

  const menuItems = [
    { icon: Sparkles, label: "Generate", href: "/" },
    { icon: History, label: "History", href: "/history" },
    { icon: Settings, label: "Settings", href: "/settings" },
  ];

  return (
    <>
      <header className="md:hidden fixed top-0 w-full z-50 bg-background/80 backdrop-blur-lg border-b border-white/10 px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Zap className="text-white w-4 h-4" fill="currentColor" />
          </div>
          <span className="font-display font-bold text-lg">PromptAI</span>
        </div>
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-lg bg-secondary text-foreground hover:bg-secondary/80 transition-colors"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 top-16 z-40 bg-background p-4 md:hidden"
          >
            <nav className="space-y-2">
              {menuItems.map((item) => {
                const isActive = location === item.href;
                return (
                  <Link 
                    key={item.href} 
                    href={item.href} 
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center gap-3 px-4 py-4 rounded-xl text-lg font-medium transition-colors ${
                      isActive 
                        ? "bg-primary text-white" 
                        : "bg-secondary/30 text-muted-foreground"
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
