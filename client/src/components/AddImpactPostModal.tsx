import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Upload, X, Image as ImageIcon, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AddImpactPostModalProps {
  open: boolean;
  onClose: () => void;
}

export function AddImpactPostModal({ open, onClose }: AddImpactPostModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [content, setContent] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [donationId, setDonationId] = useState("");

  // Mutation for creating post
  const createPostMutation = useMutation({
    mutationFn: async (data: any) => {
      // For now, we'll use the image preview URL if available
      // In production, upload image to cloud storage and get URL
      const imageUrl = imagePreview || null;

      const response = await fetch("/api/impact-posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          authorId: "user-1", // In production, get from auth - using existing demo user
          imageUrl,
          donationId: data.donationId || null,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create post");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/impact-posts"] });
      toast({
        title: "Success!",
        description: "Your impact post has been shared",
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

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setImage(null);
    setImagePreview(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!content.trim()) {
      toast({
        title: "Validation Error",
        description: "Please write something to share",
        variant: "destructive",
      });
      return;
    }

    createPostMutation.mutate({
      content: content.trim(),
      donationId: donationId.trim() || null,
    });
  };

  const resetForm = () => {
    setContent("");
    setDonationId("");
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setImage(null);
    setImagePreview(null);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        className="max-w-2xl max-h-[90vh] overflow-y-auto"
        data-testid="modal-add-impact-post"
      >
        <DialogHeader>
          <DialogTitle className="text-2xl font-heading">
            Share Your Impact Story
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="content">Your Story *</Label>
            <Textarea
              id="content"
              placeholder="Share how your donation or contribution made a difference..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              rows={6}
              className="resize-none"
              data-testid="input-content"
            />
            <div className="text-xs text-muted-foreground mt-2">
              {content.length} characters
            </div>
          </div>

          <div>
            <Label htmlFor="donationId">Related Donation ID (Optional)</Label>
            <input
              id="donationId"
              type="text"
              placeholder="e.g., donation-123"
              value={donationId}
              onChange={(e) => setDonationId(e.target.value)}
              className="w-full px-3 py-2 border border-input rounded-md bg-background"
              data-testid="input-donation-id"
            />
          </div>

          <div>
            <Label>Photo (Optional)</Label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />

            {!imagePreview ? (
              <div
                className="mt-2 border-2 border-dashed rounded-md p-8 text-center hover-elevate cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                <div className="text-sm text-muted-foreground">
                  Click to upload a photo
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  PNG, JPG up to 5MB
                </div>
              </div>
            ) : (
              <div className="mt-2 relative">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full max-h-64 object-cover rounded-md border"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-2 right-2 p-1 bg-destructive text-destructive-foreground rounded-full"
                >
                  <X className="w-4 h-4" />
                </button>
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
              disabled={createPostMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              data-testid="button-submit-post"
              disabled={createPostMutation.isPending}
            >
              {createPostMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Sharing...
                </>
              ) : (
                "Share Post"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
