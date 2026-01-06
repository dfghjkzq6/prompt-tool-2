import { Link, useLocation } from "wouter";
import { Sparkles, History, Settings, Zap } from "lucide-react";

export function Sidebar() {
  const [location] = useLocation();

  const menuItems = [
    { icon: Sparkles, label: "Generate", href: "/" },
    { icon: History, label: "History", href: "/history" },
    { icon: Settings, label: "Settings", href: "/settings" },
  ];

  return (
    <aside className="w-64 fixed h-screen border-r border-white/10 bg-card/95 backdrop-blur hidden md:flex flex-col z-50">
      <div className="p-8 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg shadow-primary/20">
            <Zap className="text-white w-6 h-6" fill="currentColor" />
          </div>
          <div>
            <h1 className="font-display font-bold text-xl text-white tracking-tight">Prompt<span className="text-primary">AI</span></h1>
            <p className="text-xs text-muted-foreground font-medium">Pro Generator</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {menuItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href} className={isActive ? "nav-item nav-item-active" : "nav-item nav-item-inactive"}>
              <item.icon className={`w-5 h-5 ${isActive ? "text-white" : "text-muted-foreground group-hover:text-white"}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 m-4 rounded-2xl bg-gradient-to-br from-secondary to-background border border-white/5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
          <Zap className="w-12 h-12" />
        </div>
        <p className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Current Plan</p>
        <div className="flex items-baseline gap-1">
          <span className="text-lg font-bold text-white">Pro</span>
        </div>
      </div>
    </aside>
  );
}
