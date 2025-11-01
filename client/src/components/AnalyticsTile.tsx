import { Card } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface AnalyticsTileProps {
  icon: LucideIcon;
  label: string;
  value: string;
  change?: string;
  iconColor?: string;
}

export function AnalyticsTile({ icon: Icon, label, value, change, iconColor = "text-primary" }: AnalyticsTileProps) {
  const isPositive = change?.startsWith("+");
  
  return (
    <Card className="p-6 min-h-32 hover-elevate" data-testid={`tile-${label.toLowerCase().replace(/\s+/g, '-')}`}>
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center ${iconColor}`}>
          <Icon className="w-5 h-5" />
        </div>
        {change && (
          <span className={`text-xs font-medium ${isPositive ? 'text-urgency-low' : 'text-urgency-high'}`}>
            {change}
          </span>
        )}
      </div>
      
      <div>
        <div className="text-5xl font-heading font-bold mb-1" data-testid={`text-value-${label.toLowerCase().replace(/\s+/g, '-')}`}>
          {value}
        </div>
        <div className="text-sm text-muted-foreground">{label}</div>
      </div>
    </Card>
  );
}
