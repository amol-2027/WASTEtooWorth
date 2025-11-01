import { Clock } from "lucide-react";

interface TimeCountdownProps {
  hoursRemaining: number;
}

export function TimeCountdown({ hoursRemaining }: TimeCountdownProps) {
  const urgency = hoursRemaining < 2 ? "high" : hoursRemaining < 4 ? "medium" : "low";
  const colorClass = 
    urgency === "high" ? "text-urgency-high" : 
    urgency === "medium" ? "text-urgency-medium" : 
    "text-urgency-low";
  
  return (
    <div className={`flex items-center gap-1 text-sm font-medium ${colorClass}`} data-testid="text-time-remaining">
      <Clock className="w-4 h-4" />
      <span>{hoursRemaining}h remaining</span>
    </div>
  );
}
