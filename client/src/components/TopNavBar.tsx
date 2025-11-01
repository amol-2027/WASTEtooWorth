import { Bell, User, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RoleSwitcher } from "./RoleSwitcher";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

type Role = "donor" | "ngo" | "volunteer" | "admin";

interface TopNavBarProps {
  currentRole: Role;
  onRoleChange: (role: Role) => void;
  notificationCount?: number;
}

export function TopNavBar({ currentRole, onRoleChange, notificationCount = 0 }: TopNavBarProps) {
  const [isDark, setIsDark] = useState(false);
  
  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle("dark");
    console.log("Theme toggled");
  };
  
  return (
    <nav className="h-16 border-b bg-background/95 backdrop-blur-md fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">W2W</span>
          </div>
          <h1 className="text-xl font-heading font-bold hidden sm:block" data-testid="text-logo">Waste2Worth</h1>
        </div>
        
        <div className="flex-1 flex justify-center max-w-2xl">
          <RoleSwitcher currentRole={currentRole} onRoleChange={onRoleChange} />
        </div>
        
        <div className="flex items-center gap-2">
          <Button size="icon" variant="ghost" onClick={toggleTheme} data-testid="button-theme-toggle">
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </Button>
          
          <Button size="icon" variant="ghost" className="relative" data-testid="button-notifications">
            <Bell className="w-5 h-5" />
            {notificationCount > 0 && (
              <Badge className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 text-xs bg-destructive text-destructive-foreground">
                {notificationCount}
              </Badge>
            )}
          </Button>
          
          <Button size="icon" variant="ghost" data-testid="button-profile">
            <User className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </nav>
  );
}
