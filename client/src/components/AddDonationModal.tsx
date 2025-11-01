import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Upload, AlertCircle } from "lucide-react";

interface AddDonationModalProps {
  open: boolean;
  onClose: () => void;
}

export function AddDonationModal({ open, onClose }: AddDonationModalProps) {
  const [formData, setFormData] = useState({
    title: "",
    quantity: "",
    timeCooked: "",
    storage: "refrigerated",
    isVeg: true,
    pickupTime: ""
  });
  
  const [suggestedTier, setSuggestedTier] = useState<1 | 2 | 3>(1);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Donation submitted", formData);
    onClose();
  };
  
  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="modal-add-donation">
        <DialogHeader>
          <DialogTitle className="text-2xl font-heading">Add Donation</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-tier-1-bg border border-tier-1 rounded-md p-4 flex gap-3">
            <AlertCircle className="w-5 h-5 text-tier-1 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <div className="font-semibold text-tier-1 mb-1">Suggested: Tier {suggestedTier}</div>
              <div className="text-muted-foreground">
                Based on time cooked and storage method, this food is suitable for {suggestedTier === 1 ? "human consumption" : suggestedTier === 2 ? "animal feed" : "composting"}.
              </div>
            </div>
          </div>
          
          <div>
            <Label htmlFor="title">Food Name *</Label>
            <Input
              id="title"
              placeholder="e.g., Fresh Vegetable Curry"
              value={formData.title}
              onChange={(e) => updateField("title", e.target.value)}
              required
              data-testid="input-title"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="quantity">Quantity *</Label>
              <Input
                id="quantity"
                placeholder="e.g., 25 plates"
                value={formData.quantity}
                onChange={(e) => updateField("quantity", e.target.value)}
                required
                data-testid="input-quantity"
              />
            </div>
            
            <div>
              <Label htmlFor="timeCooked">Time Cooked *</Label>
              <Input
                id="timeCooked"
                type="time"
                value={formData.timeCooked}
                onChange={(e) => updateField("timeCooked", e.target.value)}
                required
                data-testid="input-time-cooked"
              />
            </div>
          </div>
          
          <div>
            <Label>Storage Method *</Label>
            <div className="flex gap-2 mt-2">
              {["refrigerated", "room"].map((method) => (
                <Button
                  key={method}
                  type="button"
                  size="sm"
                  variant={formData.storage === method ? "default" : "outline"}
                  onClick={() => updateField("storage", method)}
                  data-testid={`button-storage-${method}`}
                >
                  {method === "refrigerated" ? "Refrigerated" : "Room Temp"}
                </Button>
              ))}
            </div>
          </div>
          
          <div>
            <Label>Food Type *</Label>
            <div className="flex gap-2 mt-2">
              <Button
                type="button"
                size="sm"
                variant={formData.isVeg ? "default" : "outline"}
                onClick={() => updateField("isVeg", true)}
                data-testid="button-veg"
              >
                Vegetarian
              </Button>
              <Button
                type="button"
                size="sm"
                variant={!formData.isVeg ? "default" : "outline"}
                onClick={() => updateField("isVeg", false)}
                data-testid="button-non-veg"
              >
                Non-Veg
              </Button>
            </div>
          </div>
          
          <div>
            <Label htmlFor="pickupTime">Pickup Window *</Label>
            <Input
              id="pickupTime"
              placeholder="e.g., Today 6-8 PM"
              value={formData.pickupTime}
              onChange={(e) => updateField("pickupTime", e.target.value)}
              required
              data-testid="input-pickup-time"
            />
          </div>
          
          <div>
            <Label>Photos (Optional)</Label>
            <div className="mt-2 border-2 border-dashed rounded-md p-8 text-center hover-elevate cursor-pointer">
              <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
              <div className="text-sm text-muted-foreground">
                Click to upload or drag and drop
              </div>
            </div>
          </div>
          
          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1" data-testid="button-cancel">
              Cancel
            </Button>
            <Button type="submit" className="flex-1" data-testid="button-submit-donation">
              Add Donation
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
