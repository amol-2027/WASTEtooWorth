import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Clock, MapPin, Package } from "lucide-react";

interface ClaimModalProps {
  open: boolean;
  onClose: () => void;
  donationTitle: string;
  quantity: string;
  pickupAddress: string;
}

export function ClaimModal({ open, onClose, donationTitle, quantity, pickupAddress }: ClaimModalProps) {
  const [eta, setEta] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  
  const handleClaim = () => {
    console.log("Claiming donation with ETA:", eta);
    onClose();
  };
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md" data-testid="modal-claim-donation">
        <DialogHeader>
          <DialogTitle className="text-2xl font-heading">Claim Donation</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="bg-muted p-4 rounded-md space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <Package className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">{donationTitle}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span>{quantity}</span>
            </div>
            <div className="flex items-start gap-2 text-sm text-muted-foreground">
              <MapPin className="w-4 h-4 mt-0.5" />
              <span>{pickupAddress}</span>
            </div>
          </div>
          
          <div>
            <Label htmlFor="eta">Expected Pickup Time *</Label>
            <Input
              id="eta"
              placeholder="e.g., Within 30 minutes"
              value={eta}
              onChange={(e) => setEta(e.target.value)}
              required
              data-testid="input-eta"
            />
          </div>
          
          <div className="bg-tier-1-bg border border-tier-1 rounded-md p-4">
            <div className="text-sm font-mono font-semibold mb-2 text-tier-1">
              OTP will be generated upon claim
            </div>
            <div className="text-xs text-muted-foreground">
              You'll receive a verification code to confirm pickup with the donor.
            </div>
          </div>
          
          <div className="flex items-start gap-2">
            <Checkbox
              id="terms"
              checked={acceptedTerms}
              onCheckedChange={(checked) => setAcceptedTerms(checked as boolean)}
              data-testid="checkbox-terms"
            />
            <Label htmlFor="terms" className="text-sm cursor-pointer">
              I confirm that I will pick up this donation within the specified time window and handle it according to food safety guidelines.
            </Label>
          </div>
          
          <div className="flex gap-2 pt-4">
            <Button variant="outline" onClick={onClose} className="flex-1" data-testid="button-cancel-claim">
              Cancel
            </Button>
            <Button 
              onClick={handleClaim} 
              className="flex-1"
              disabled={!acceptedTerms || !eta}
              data-testid="button-confirm-claim"
            >
              Confirm Claim
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
