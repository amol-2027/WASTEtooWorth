import { Badge } from "@/components/ui/badge";

interface TierBadgeProps {
  tier: 1 | 2 | 3;
  size?: "default" | "sm" | "lg";
}

const tierLabels = {
  1: "Tier 1: Human Consumption",
  2: "Tier 2: Animal Feed",
  3: "Tier 3: Compost/Biogas"
};

export function TierBadge({ tier, size = "default" }: TierBadgeProps) {
  const bgClass = tier === 1 ? "bg-tier-1" : tier === 2 ? "bg-tier-2" : "bg-tier-3";
  const fgClass = tier === 1 ? "text-tier-1-foreground" : tier === 2 ? "text-tier-2-foreground" : "text-tier-3-foreground";
  
  return (
    <Badge 
      className={`${bgClass} ${fgClass} font-semibold`}
      data-testid={`badge-tier-${tier}`}
    >
      Tier {tier}
    </Badge>
  );
}
