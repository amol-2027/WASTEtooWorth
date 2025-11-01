import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Navigation, Clock, Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface VolunteerTaskCardProps {
  id: string;
  pickupAddress: string;
  dropoffAddress: string;
  distance: string;
  eta: string;
  quantity: string;
  tier: 1 | 2 | 3;
  status: "available" | "accepted" | "picked-up" | "delivered";
}

export function VolunteerTaskCard({
  id,
  pickupAddress,
  dropoffAddress,
  distance,
  eta,
  quantity,
  tier,
  status
}: VolunteerTaskCardProps) {
  const handleAccept = () => {
    console.log("Accept task", id);
  };
  
  const handleNavigate = () => {
    console.log("Navigate to", pickupAddress);
  };
  
  const tierColor = tier === 1 ? "text-tier-1" : tier === 2 ? "text-tier-2" : "text-tier-3";
  
  return (
    <Card className="p-6 hover-elevate" data-testid={`card-task-${id}`}>
      <div className="flex gap-4">
        <div className="w-24 h-24 bg-muted rounded-md flex items-center justify-center">
          <div className="text-center">
            <MapPin className={`w-8 h-8 mx-auto mb-1 ${tierColor}`} />
            <div className="text-xs font-medium">{distance}</div>
          </div>
        </div>
        
        <div className="flex-1 space-y-3">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline" className={tierColor}>Tier {tier}</Badge>
              <Badge variant="outline">{quantity}</Badge>
            </div>
            
            <div className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <Package className="w-4 h-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                <div>
                  <div className="font-medium text-foreground">Pickup</div>
                  <div className="text-muted-foreground">{pickupAddress}</div>
                </div>
              </div>
              
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                <div>
                  <div className="font-medium text-foreground">Drop-off</div>
                  <div className="text-muted-foreground">{dropoffAddress}</div>
                </div>
              </div>
              
              <div className="flex items-center gap-1 text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>ETA: {eta}</span>
              </div>
            </div>
          </div>
          
          <div className="flex gap-2">
            {status === "available" && (
              <>
                <Button className="flex-1" onClick={handleAccept} data-testid={`button-accept-${id}`}>
                  Accept Task
                </Button>
                <Button variant="outline" data-testid={`button-decline-${id}`}>
                  Decline
                </Button>
              </>
            )}
            
            {(status === "accepted" || status === "picked-up") && (
              <>
                <Button className="flex-1 gap-2" onClick={handleNavigate} data-testid={`button-navigate-${id}`}>
                  <Navigation className="w-4 h-4" />
                  Navigate
                </Button>
                {status === "accepted" && (
                  <Button variant="outline" data-testid={`button-mark-picked-${id}`}>
                    Mark Picked Up
                  </Button>
                )}
                {status === "picked-up" && (
                  <Button variant="outline" data-testid={`button-mark-delivered-${id}`}>
                    Mark Delivered
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
