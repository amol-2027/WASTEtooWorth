import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Upload,
  AlertCircle,
  X,
  Image as ImageIcon,
  Loader2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AddDonationModalProps {
  open: boolean;
  onClose: () => void;
}

export function AddDonationModal({ open, onClose }: AddDonationModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    title: "",
    quantity: "",
    timeCooked: "",
    storage: "refrigerated",
    isVeg: true,
    pickupDate: "",
    pickupTimeStart: "",
    pickupTimeEnd: "",
    pickupAddress: "",
    description: "",
  });

  const [photos, setPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [suggestedTier, setSuggestedTier] = useState<1 | 2 | 3>(1);

  // Mutation for creating donation
  const createDonationMutation = useMutation({
    mutationFn: async (data: any) => {
      // For now, we'll use the first photo URL if available
      // In production, upload photos to cloud storage and get URLs
      const imageUrl = photoPreviews[0] || null;

      const response = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          donorId: "demo-donor-id", // In production, get from auth
          imageUrl,
          status: "available",
          pickupWindow: `${data.pickupDate} ${data.pickupTimeStart} - ${data.pickupTimeEnd}`,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create donation");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/donations"] });
      toast({
        title: "Success!",
        description: "Donation created successfully",
      });
      resetForm();
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Mutation for suggesting tier
  const suggestTierMutation = useMutation({
    mutationFn: async ({
      timeCooked,
      storageMethod,
    }: {
      timeCooked: string;
      storageMethod: string;
    }) => {
      const response = await fetch("/api/donations/suggest-tier", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ timeCooked, storageMethod }),
      });

      if (!response.ok) throw new Error("Failed to suggest tier");
      return response.json();
    },
    onSuccess: (data) => {
      setSuggestedTier(data.suggestedTier);
    },
  });

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const newPhotos = [...photos, ...files].slice(0, 5); // Max 5 photos
    const newPreviews = newPhotos.map((file) => URL.createObjectURL(file));

    setPhotos(newPhotos);
    setPhotoPreviews(newPreviews);
  };

  const removePhoto = (index: number) => {
    const newPhotos = photos.filter((_, i) => i !== index);
    const newPreviews = photoPreviews.filter((_, i) => i !== index);

    // Revoke object URLs to prevent memory leaks
    URL.revokeObjectURL(photoPreviews[index]);

    setPhotos(newPhotos);
    setPhotoPreviews(newPreviews);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.title ||
      !formData.quantity ||
      !formData.timeCooked ||
      !formData.pickupDate ||
      !formData.pickupTimeStart ||
      !formData.pickupTimeEnd ||
      !formData.pickupAddress
    ) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    createDonationMutation.mutate({
      title: formData.title,
      quantity: formData.quantity,
      timeCooked: formData.timeCooked,
      storageMethod: formData.storage,
      isVeg: formData.isVeg,
      pickupWindow: `${formData.pickupDate} ${formData.pickupTimeStart} - ${formData.pickupTimeEnd}`,
      pickupAddress: formData.pickupAddress,
      tier: suggestedTier,
    });
  };

  const updateField = (field: string, value: any) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };

      // Auto-suggest tier when timeCooked or storage changes
      if (
        (field === "timeCooked" || field === "storage") &&
        updated.timeCooked &&
        updated.storage
      ) {
        suggestTierMutation.mutate({
          timeCooked: field === "timeCooked" ? value : updated.timeCooked,
          storageMethod: field === "storage" ? value : updated.storage,
        });
      }

      return updated;
    });
  };

  const resetForm = () => {
    setFormData({
      title: "",
      quantity: "",
      timeCooked: "",
      storage: "refrigerated",
      isVeg: true,
      pickupDate: "",
      pickupTimeStart: "",
      pickupTimeEnd: "",
      pickupAddress: "",
      description: "",
    });
    photos.forEach((_, index) => URL.revokeObjectURL(photoPreviews[index]));
    setPhotos([]);
    setPhotoPreviews([]);
    setSuggestedTier(1);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        className="max-w-2xl max-h-[90vh] overflow-y-auto"
        data-testid="modal-add-donation"
      >
        <DialogHeader>
          <DialogTitle className="text-2xl font-heading">
            Add Donation
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-tier-1-bg border border-tier-1 rounded-md p-4 flex gap-3">
            <AlertCircle className="w-5 h-5 text-tier-1 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <div className="font-semibold text-tier-1 mb-1">
                Suggested: Tier {suggestedTier}
              </div>
              <div className="text-muted-foreground">
                Based on time cooked and storage method, this food is suitable
                for{" "}
                {suggestedTier === 1
                  ? "human consumption"
                  : suggestedTier === 2
                  ? "animal feed"
                  : "composting"}
                .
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="pickupDate">Pickup Date *</Label>
              <Input
                id="pickupDate"
                type="date"
                value={formData.pickupDate}
                onChange={(e) => updateField("pickupDate", e.target.value)}
                required
                min={new Date().toISOString().split("T")[0]}
                data-testid="input-pickup-date"
              />
            </div>
            <div>
              <Label htmlFor="pickupTimeStart">Start Time *</Label>
              <Input
                id="pickupTimeStart"
                type="time"
                value={formData.pickupTimeStart}
                onChange={(e) => updateField("pickupTimeStart", e.target.value)}
                required
                data-testid="input-pickup-time-start"
              />
            </div>
            <div>
              <Label htmlFor="pickupTimeEnd">End Time *</Label>
              <Input
                id="pickupTimeEnd"
                type="time"
                value={formData.pickupTimeEnd}
                onChange={(e) => updateField("pickupTimeEnd", e.target.value)}
                required
                data-testid="input-pickup-time-end"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="pickupAddress">Pickup Address *</Label>
            <Textarea
              id="pickupAddress"
              placeholder="Enter full address where donation can be picked up"
              value={formData.pickupAddress}
              onChange={(e) => updateField("pickupAddress", e.target.value)}
              required
              rows={2}
              data-testid="input-pickup-address"
            />
          </div>

          <div>
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              placeholder="Additional details about the donation"
              value={formData.description}
              onChange={(e) => updateField("description", e.target.value)}
              rows={3}
              data-testid="input-description"
            />
          </div>

          <div>
            <Label>Photos (Optional - Max 5)</Label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handlePhotoUpload}
              className="hidden"
            />

            {photoPreviews.length === 0 ? (
              <div
                className="mt-2 border-2 border-dashed rounded-md p-8 text-center hover-elevate cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                <div className="text-sm text-muted-foreground">
                  Click to upload or drag and drop
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  PNG, JPG up to 5MB each
                </div>
              </div>
            ) : (
              <div className="mt-2 space-y-2">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {photoPreviews.map((preview, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={preview}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-32 object-cover rounded-md border"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(index)}
                        className="absolute top-1 right-1 p-1 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
                {photoPreviews.length < 5 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full"
                  >
                    <ImageIcon className="w-4 h-4 mr-2" />
                    Add More Photos ({photoPreviews.length}/5)
                  </Button>
                )}
              </div>
            )}
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                resetForm();
                onClose();
              }}
              className="flex-1"
              data-testid="button-cancel"
              disabled={createDonationMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              data-testid="button-submit-donation"
              disabled={createDonationMutation.isPending}
            >
              {createDonationMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                "Add Donation"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
