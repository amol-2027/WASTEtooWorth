import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Share2, ShieldCheck } from "lucide-react";
import { useState } from "react";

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
  comments
}: ImpactPostProps) {
  const [likes, setLikes] = useState(initialLikes);
  const [isLiked, setIsLiked] = useState(false);
  
  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikes(isLiked ? likes - 1 : likes + 1);
    console.log("Liked post", id);
  };
  
  const initials = authorName.split(" ").map(n => n[0]).join("");
  
  return (
    <Card className="p-6" data-testid={`post-${id}`}>
      <div className="flex gap-4 mb-4">
        <Avatar>
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold" data-testid={`text-author-${id}`}>{authorName}</span>
            {isVerified && <ShieldCheck className="w-4 h-4 text-primary" />}
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{authorRole}</span>
            <span>•</span>
            <span>{timestamp}</span>
          </div>
        </div>
      </div>
      
      <p className="mb-4 text-base" data-testid={`text-content-${id}`}>{content}</p>
      
      {imageUrl && (
        <div className="mb-4 rounded-md overflow-hidden">
          <img src={imageUrl} alt="Impact" className="w-full aspect-video object-cover" />
        </div>
      )}
      
      {donationId && (
        <div className="mb-4 text-sm text-muted-foreground">
          Related to <button className="text-primary hover:underline">Donation #{donationId}</button>
        </div>
      )}
      
      <div className="flex items-center gap-4 pt-4 border-t">
        <Button
          size="sm"
          variant="ghost"
          className={`gap-2 ${isLiked ? 'text-destructive' : ''}`}
          onClick={handleLike}
          data-testid={`button-like-${id}`}
        >
          <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
          <span>{likes}</span>
        </Button>
        
        <Button size="sm" variant="ghost" className="gap-2" data-testid={`button-comment-${id}`}>
          <MessageCircle className="w-4 h-4" />
          <span>{comments}</span>
        </Button>
        
        <Button size="sm" variant="ghost" className="gap-2" data-testid={`button-share-${id}`}>
          <Share2 className="w-4 h-4" />
          Share
        </Button>
      </div>
    </Card>
  );
}
