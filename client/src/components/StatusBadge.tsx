import { Badge } from "@/components/ui/badge";

interface StatusBadgeProps {
  status: "available" | "claimed" | "in-transit" | "delivered" | "cancelled";
}

const statusConfig: Record<
  StatusBadgeProps["status"],
  { label: string; className: string }
> = {
  available: {
    label: "Available",
    className: "bg-tier-1 text-tier-1-foreground",
  },
  claimed: {
    label: "Claimed",
    className: "bg-tier-2 text-tier-2-foreground",
  },
  "in-transit": {
    label: "In Transit",
    className: "bg-tier-3 text-tier-3-foreground",
  },
  delivered: {
    label: "Delivered",
    className: "bg-tier-1 text-tier-1-foreground",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-destructive text-destructive-foreground",
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];

  if (!config) {
    // Fallback for unknown status
    return (
      <Badge
        className="bg-muted text-muted-foreground"
        data-testid={`badge-status-${status}`}
      >
        {status}
      </Badge>
    );
  }

  return (
    <Badge className={config.className} data-testid={`badge-status-${status}`}>
      {config.label}
    </Badge>
  );
}
