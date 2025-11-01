import { useState } from "react";
import { Search, Grid, MapIcon, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface FilterBarProps {
  onViewChange: (view: "grid" | "map") => void;
  currentView: "grid" | "map";
}

export function FilterBar({ onViewChange, currentView }: FilterBarProps) {
  const [selectedTiers, setSelectedTiers] = useState<number[]>([1, 2, 3]);
  const [searchQuery, setSearchQuery] = useState("");
  
  const toggleTier = (tier: number) => {
    setSelectedTiers(prev => 
      prev.includes(tier) ? prev.filter(t => t !== tier) : [...prev, tier]
    );
  };
  
  return (
    <div className="sticky top-16 z-40 bg-background/95 backdrop-blur-md border-b">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-sm font-medium text-muted-foreground">Tier:</span>
            {[1, 2, 3].map((tier) => {
              const isSelected = selectedTiers.includes(tier);
              const bgClass = tier === 1 ? "bg-tier-1-bg" : tier === 2 ? "bg-tier-2-bg" : "bg-tier-3-bg";
              const textClass = tier === 1 ? "text-tier-1" : tier === 2 ? "text-tier-2" : "text-tier-3";
              
              return (
                <Button
                  key={tier}
                  size="sm"
                  variant={isSelected ? "default" : "outline"}
                  onClick={() => toggleTier(tier)}
                  className={isSelected ? `${bgClass} ${textClass} hover:${bgClass}` : ""}
                  data-testid={`button-filter-tier-${tier}`}
                >
                  Tier {tier}
                </Button>
              );
            })}
            
            <Button size="sm" variant="outline" className="gap-2" data-testid="button-more-filters">
              <SlidersHorizontal className="w-4 h-4" />
              More Filters
            </Button>
          </div>
          
          <div className="flex gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search donations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search"
              />
            </div>
            
            <div className="flex gap-1 bg-card p-1 rounded-md border border-card-border">
              <Button
                size="icon"
                variant={currentView === "grid" ? "default" : "ghost"}
                onClick={() => onViewChange("grid")}
                data-testid="button-view-grid"
              >
                <Grid className="w-4 h-4" />
              </Button>
              <Button
                size="icon"
                variant={currentView === "map" ? "default" : "ghost"}
                onClick={() => onViewChange("map")}
                data-testid="button-view-map"
              >
                <MapIcon className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
