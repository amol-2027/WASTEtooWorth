import { useState } from "react";
import {
  MapPin,
  Calendar,
  User,
  ShieldCheck,
  Edit,
  Trash2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TierBadge } from "./TierBadge";
import { StatusBadge } from "./StatusBadge";
import { TimeCountdown } from "./TimeCountdown";
import { DonationStatusTracker } from "./DonationStatusTracker";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface DonationCardProps {
  id: string;
  title: string;
  tier: 1 | 2 | 3;
  quantity: string;
  hoursRemaining: number;
  distance: string;
  donorName: string;
  isDonorVerified: boolean;
  status: "available" | "claimed" | "in-transit" | "delivered" | "cancelled";
  isVeg: boolean;
  pickupWindow: string;
  userRole: "donor" | "ngo" | "volunteer" | "admin";
  imageUrl?: string;
  claimedAt?: Date | string | null;
  pickedUpAt?: Date | string | null;
  deliveredAt?: Date | string | null;
  onEdit?: (id: string) => void;
  onCancel?: (id: string) => void;
}

export function DonationCard({
  id,
  title,
  tier,
  quantity,
  hoursRemaining,
  distance,
  donorName,
  isDonorVerified,
  status,
  isVeg,
  pickupWindow,
  userRole,
  imageUrl,
  claimedAt,
  pickedUpAt,
  deliveredAt,
  onEdit,
  onCancel,
}: DonationCardProps) {
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  const handleAction = () => {
    if (userRole === "donor") {
      onEdit?.(id);
    } else if (userRole === "ngo") {
      console.log("Claim donation", id);
    } else if (userRole === "volunteer") {
      console.log("Accept delivery", id);
    }
  };

  const handleCancel = () => {
    setShowCancelDialog(true);
  };

  const confirmCancel = () => {
    onCancel?.(id);
    setShowCancelDialog(false);
  };

  const tierBgClass =
    tier === 1 ? "bg-tier-1" : tier === 2 ? "bg-tier-2" : "bg-tier-3";

  return (
    <Card
      className="overflow-hidden hover-elevate transition-transform duration-200 hover:scale-[1.02]"
      data-testid={`card-donation-${id}`}
    >
      <div className="relative h-40 bg-gradient-to-br from-muted to-accent">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className={`w-full h-full ${tierBgClass} opacity-20`} />
        )}

        <div className="absolute top-2 right-2 flex gap-2">
          <StatusBadge status={status} />
        </div>

        <div className="absolute top-2 left-2">
          <TierBadge tier={tier} />
        </div>
      </div>

      <div className="p-6 space-y-4">
        <div>
          <h3
            className="text-lg font-semibold mb-2"
            data-testid={`text-title-${id}`}
          >
            {title}
          </h3>
          <div className="flex flex-wrap gap-2 mb-3">
            <Badge variant="outline" className="text-xs">
              {quantity}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {isVeg ? "Vegetarian" : "Non-Veg"}
            </Badge>
          </div>
        </div>

        <div className="space-y-2 text-sm">
          <TimeCountdown hoursRemaining={hoursRemaining} />

          <div className="flex items-center gap-1 text-muted-foreground">
            <MapPin className="w-4 h-4" />
            <span>{distance} away</span>
          </div>

          <div className="flex items-center gap-1 text-muted-foreground">
            <Calendar className="w-4 h-4" />
            <span>{pickupWindow}</span>
          </div>

          <div className="flex items-center gap-1 text-muted-foreground">
            <User className="w-4 h-4" />
            <span>{donorName}</span>
            {isDonorVerified && (
              <ShieldCheck className="w-4 h-4 text-primary" />
            )}
          </div>
        </div>

        <div className="pt-2">
          {userRole === "donor" && (
            <>
              {(status === "available" || status === "pending") && (
                <div className="flex gap-2">
                  <Button
                    className="flex-1 gap-2"
                    variant="outline"
                    onClick={handleAction}
                    data-testid={`button-edit-${id}`}
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={handleCancel}
                    data-testid={`button-delete-${id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              )}
              {status !== "available" &&
                status !== "pending" &&
                status !== "cancelled" && (
                  <div className="pt-2 border-t">
                    <DonationStatusTracker
                      status={status}
                      claimedAt={claimedAt}
                      pickedUpAt={pickedUpAt}
                      deliveredAt={deliveredAt}
                    />
                  </div>
                )}
              {status === "cancelled" && (
                <div className="pt-2 border-t">
                  <DonationStatusTracker status="cancelled" />
                </div>
              )}
            </>
          )}

          {userRole === "ngo" && status === "available" && (
            <Button
              className="w-full"
              onClick={handleAction}
              data-testid={`button-claim-${id}`}
            >
              Claim Donation
            </Button>
          )}

          {userRole === "volunteer" && status === "claimed" && (
            <Button
              className="w-full"
              onClick={handleAction}
              data-testid={`button-accept-delivery-${id}`}
            >
              Accept Delivery
            </Button>
          )}

          {userRole === "admin" && (
            <Button
              className="w-full"
              variant="outline"
              data-testid={`button-manage-${id}`}
            >
              Manage
            </Button>
          )}
        </div>
      </div>

      <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Donation?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel this donation? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep Donation</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmCancel}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Cancel Donation
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
