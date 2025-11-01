import { CheckCircle2, Circle, Clock } from "lucide-react";

type DonationStatus =
  | "available"
  | "claimed"
  | "in-transit"
  | "delivered"
  | "cancelled";

interface DonationStatusTrackerProps {
  status: DonationStatus;
  claimedAt?: Date | string | null;
  pickedUpAt?: Date | string | null;
  deliveredAt?: Date | string | null;
}

const statusSteps = [
  { key: "available", label: "Pending", icon: Clock },
  { key: "claimed", label: "Claimed", icon: CheckCircle2 },
  { key: "in-transit", label: "Picked Up", icon: Circle },
  { key: "delivered", label: "Delivered", icon: CheckCircle2 },
];

export function DonationStatusTracker({
  status,
  claimedAt,
  pickedUpAt,
  deliveredAt,
}: DonationStatusTrackerProps) {
  const getStatusIndex = (currentStatus: DonationStatus): number => {
    switch (currentStatus) {
      case "available":
        return 0;
      case "claimed":
        return 1;
      case "in-transit":
        return 2;
      case "delivered":
        return 3;
      case "cancelled":
        return -1;
      default:
        return 0;
    }
  };

  const currentIndex = getStatusIndex(status);

  if (status === "cancelled") {
    return (
      <div className="py-4">
        <div className="flex items-center gap-2 text-destructive">
          <Circle className="w-5 h-5" />
          <span className="font-semibold">Cancelled</span>
        </div>
      </div>
    );
  }

  return (
    <div className="py-4">
      <div className="relative">
        {/* Progress Line */}
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-muted">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{
              width: `${(currentIndex / (statusSteps.length - 1)) * 100}%`,
            }}
          />
        </div>

        {/* Status Steps */}
        <div className="relative flex justify-between">
          {statusSteps.map((step, index) => {
            const Icon = step.icon;
            const isActive = index <= currentIndex;
            const isCurrent = index === currentIndex;

            return (
              <div key={step.key} className="flex flex-col items-center flex-1">
                <div
                  className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 ${isCurrent ? "animate-pulse" : ""}`}
                  />
                </div>
                <div className="mt-2 text-center">
                  <div
                    className={`text-xs font-semibold ${
                      isActive ? "text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {step.label}
                  </div>
                  {isCurrent && index === 1 && claimedAt && (
                    <div className="text-xs text-muted-foreground mt-1">
                      {new Date(claimedAt).toLocaleDateString()}
                    </div>
                  )}
                  {isCurrent && index === 2 && pickedUpAt && (
                    <div className="text-xs text-muted-foreground mt-1">
                      {new Date(pickedUpAt).toLocaleDateString()}
                    </div>
                  )}
                  {isCurrent && index === 3 && deliveredAt && (
                    <div className="text-xs text-muted-foreground mt-1">
                      {new Date(deliveredAt).toLocaleDateString()}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
