import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Share2, ShieldCheck } from "lucide-react";
import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

interface ImpactPostProps {
  id: string;
  authorName: string;
  authorRole: string;
  isVerified: boolean;
  timestamp: string;
  content: string;
  imageUrl?: string;
  donationId?: string;
  likes: number;
  comments: number;
}

export function ImpactPost({
  id,
  authorName,
  authorRole,
  isVerified,
  timestamp,
  content,
  imageUrl,
  donationId,
  likes: initialLikes,
  comments,
}: ImpactPostProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [likes, setLikes] = useState(initialLikes);
  const [isLiked, setIsLiked] = useState(false);

  // Update likes when initialLikes changes (from query refresh)
  useEffect(() => {
    if (!isLiked) {
      setLikes(initialLikes);
    }
  }, [initialLikes, isLiked]);

  // Mutation for liking post
  const likePostMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/impact-posts/${id}/like`, {
        method: "POST",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to like post");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/impact-posts"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleLike = () => {
    if (!isLiked) {
      setIsLiked(true);
      setLikes(likes + 1);
      likePostMutation.mutate();
    }
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/impact/${id}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Impact Story by ${authorName}`,
          text: content,
          url: url,
        });
      } catch (err) {
        // User cancelled or error occurred
      }
    } else {
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(url);
        toast({
          title: "Link copied!",
          description: "Post link has been copied to clipboard",
        });
      } catch (err) {
        toast({
          title: "Error",
          description: "Failed to copy link",
          variant: "destructive",
        });
      }
    }
  };

  const initials = authorName
    .split(" ")
    .map((n) => n[0])
    .join("");

  return (
    <Card className="p-6" data-testid={`post-${id}`}>
      <div className="flex gap-4 mb-4">
        <Avatar>
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold" data-testid={`text-author-${id}`}>
              {authorName}
            </span>
            {isVerified && <ShieldCheck className="w-4 h-4 text-primary" />}
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{authorRole}</span>
            <span>•</span>
            <span>{timestamp}</span>
          </div>
        </div>
      </div>

      <p className="mb-4 text-base" data-testid={`text-content-${id}`}>
        {content}
      </p>

      {imageUrl && (
        <div className="mb-4 rounded-md overflow-hidden">
          <img
            src={imageUrl}
            alt="Impact"
            className="w-full aspect-video object-cover"
          />
        </div>
      )}

      {donationId && (
        <div className="mb-4 text-sm text-muted-foreground">
          Related to{" "}
          <button className="text-primary hover:underline">
            Donation #{donationId}
          </button>
        </div>
      )}

      <div className="flex items-center gap-4 pt-4 border-t">
        <Button
          size="sm"
          variant="ghost"
          className={`gap-2 ${isLiked ? "text-destructive" : ""}`}
          onClick={handleLike}
          data-testid={`button-like-${id}`}
        >
          <Heart className={`w-4 h-4 ${isLiked ? "fill-current" : ""}`} />
          <span>{likes}</span>
        </Button>

        <Button
          size="sm"
          variant="ghost"
          className="gap-2"
          data-testid={`button-comment-${id}`}
        >
          <MessageCircle className="w-4 h-4" />
          <span>{comments}</span>
        </Button>

        <Button
          size="sm"
          variant="ghost"
          className="gap-2"
          onClick={handleShare}
          data-testid={`button-share-${id}`}
        >
          <Share2 className="w-4 h-4" />
          Share
        </Button>
      </div>
    </Card>
  );
}
