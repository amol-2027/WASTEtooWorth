import { useState } from "react";
import { TopNavBar } from "@/components/TopNavBar";
import { FilterBar } from "@/components/FilterBar";
import { DonationCard } from "@/components/DonationCard";
import { AnalyticsTile } from "@/components/AnalyticsTile";
import { ImpactPost } from "@/components/ImpactPost";
import { VolunteerTaskCard } from "@/components/VolunteerTaskCard";
import { AddDonationModal } from "@/components/AddDonationModal";
import { ClaimModal } from "@/components/ClaimModal";
import { OTPVerification } from "@/components/OTPVerification";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, TrendingUp, Users, Leaf, Zap } from "lucide-react";

type Role = "donor" | "ngo" | "volunteer" | "admin";
type View = "grid" | "map";

export default function Dashboard() {
  const [currentRole, setCurrentRole] = useState<Role>("ngo");
  const [currentView, setCurrentView] = useState<View>("grid");
  const [addDonationOpen, setAddDonationOpen] = useState(false);
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState("donations");
  
  const mockDonations = [
    {
      id: "1",
      title: "Fresh Vegetable Curry",
      tier: 1 as const,
      quantity: "25 plates",
      hoursRemaining: 2,
      distance: "1.5 km",
      donorName: "Green Valley Restaurant",
      isDonorVerified: true,
      status: "available" as const,
      isVeg: true,
      pickupWindow: "Today 6-8 PM"
    },
    {
      id: "2",
      title: "Cooked Rice & Dal",
      tier: 1 as const,
      quantity: "40 plates",
      hoursRemaining: 3,
      distance: "2.1 km",
      donorName: "Sunshine Cafe",
      isDonorVerified: true,
      status: "available" as const,
      isVeg: true,
      pickupWindow: "Today 7-9 PM"
    },
    {
      id: "3",
      title: "Leftover Bread",
      tier: 2 as const,
      quantity: "15 kg",
      hoursRemaining: 6,
      distance: "0.8 km",
      donorName: "Corner Bakery",
      isDonorVerified: false,
      status: "available" as const,
      isVeg: true,
      pickupWindow: "Tomorrow 8-10 AM"
    },
    {
      id: "4",
      title: "Vegetable Scraps",
      tier: 3 as const,
      quantity: "20 kg",
      hoursRemaining: 5,
      distance: "3.2 km",
      donorName: "Market Vendors",
      isDonorVerified: false,
      status: "claimed" as const,
      isVeg: true,
      pickupWindow: "Today 5-7 PM"
    }
  ];
  
  const mockTasks = [
    {
      id: "1",
      pickupAddress: "Green Valley Restaurant, 123 Main St",
      dropoffAddress: "Hope Foundation, 456 Oak Ave",
      distance: "3.2 km",
      eta: "15 min",
      quantity: "25 plates",
      tier: 1 as const,
      status: "available" as const
    },
    {
      id: "2",
      pickupAddress: "Sunshine Cafe, 789 Elm St",
      dropoffAddress: "Care Home, 321 Pine Rd",
      distance: "2.5 km",
      eta: "12 min",
      quantity: "40 plates",
      tier: 1 as const,
      status: "available" as const
    }
  ];
  
  const mockPosts = [
    {
      id: "1",
      authorName: "Hope Foundation",
      authorRole: "NGO",
      isVerified: true,
      timestamp: "2 hours ago",
      content: "Today we successfully distributed 50 plates of nutritious meals to our community members. Every meal makes a difference!",
      donationId: "D2547",
      likes: 24,
      comments: 5
    },
    {
      id: "2",
      authorName: "Green Valley Restaurant",
      authorRole: "Donor",
      isVerified: true,
      timestamp: "5 hours ago",
      content: "Proud to announce we've donated over 500 meals this month through Waste2Worth. Together we can end food waste!",
      likes: 42,
      comments: 8
    }
  ];
  
  return (
    <div className="min-h-screen bg-background">
      <TopNavBar 
        currentRole={currentRole} 
        onRoleChange={setCurrentRole}
        notificationCount={3}
      />
      
      <div className="pt-16">
        <FilterBar currentView={currentView} onViewChange={setCurrentView} />
        
        <main className="max-w-7xl mx-auto px-6 py-8">
          {currentRole === "donor" && (
            <div className="mb-6">
              <Button 
                size="lg" 
                className="gap-2"
                onClick={() => setAddDonationOpen(true)}
                data-testid="button-add-donation"
              >
                <Plus className="w-5 h-5" />
                Add Donation
              </Button>
            </div>
          )}
          
          <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
            <TabsList data-testid="tabs-dashboard">
              <TabsTrigger value="donations" data-testid="tab-donations">
                {currentRole === "volunteer" ? "Tasks" : "Donations"}
              </TabsTrigger>
              <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
              <TabsTrigger value="impact" data-testid="tab-impact">Impact Wall</TabsTrigger>
            </TabsList>
            
            <TabsContent value="donations" className="space-y-6">
              {currentRole === "volunteer" ? (
                <div className="space-y-4">
                  <h2 className="text-2xl font-heading font-bold">Available Tasks</h2>
                  {mockTasks.map((task) => (
                    <VolunteerTaskCard key={task.id} {...task} />
                  ))}
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-heading font-bold">
                      {currentRole === "donor" ? "My Donations" : "Available Donations"}
                    </h2>
                    <div className="text-sm text-muted-foreground">
                      {mockDonations.length} donations found
                    </div>
                  </div>
                  
                  {currentView === "grid" ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {mockDonations.map((donation) => (
                        <DonationCard
                          key={donation.id}
                          {...donation}
                          userRole={currentRole}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="bg-muted rounded-md h-96 flex items-center justify-center">
                      <div className="text-center text-muted-foreground">
                        <div className="text-lg font-semibold mb-2">Map View</div>
                        <div className="text-sm">Google Maps integration would display here</div>
                        <div className="text-xs mt-4">Showing {mockDonations.length} donations on map</div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </TabsContent>
            
            <TabsContent value="analytics" className="space-y-6">
              <h2 className="text-2xl font-heading font-bold">Impact Analytics</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <AnalyticsTile
                  icon={Users}
                  label="Meals Saved"
                  value="2,547"
                  change="+12%"
                />
                <AnalyticsTile
                  icon={TrendingUp}
                  label="Active Donors"
                  value="156"
                  change="+8%"
                />
                <AnalyticsTile
                  icon={Leaf}
                  label="CO₂ Avoided"
                  value="1.2T"
                  change="+15%"
                  iconColor="text-tier-1"
                />
                <AnalyticsTile
                  icon={Zap}
                  label="Volunteers"
                  value="89"
                  change="+5%"
                  iconColor="text-tier-2"
                />
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-card border border-card-border rounded-md p-6">
                  <h3 className="text-lg font-semibold mb-4">Donations by Tier</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-tier-1"></div>
                        <span className="text-sm">Tier 1 (Human)</span>
                      </div>
                      <span className="font-semibold">65%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-tier-2"></div>
                        <span className="text-sm">Tier 2 (Animal)</span>
                      </div>
                      <span className="font-semibold">25%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-tier-3"></div>
                        <span className="text-sm">Tier 3 (Compost)</span>
                      </div>
                      <span className="font-semibold">10%</span>
                    </div>
                  </div>
                </div>
                
                <div className="bg-card border border-card-border rounded-md p-6">
                  <h3 className="text-lg font-semibold mb-4">Top Contributors</h3>
                  <div className="space-y-3">
                    {["Green Valley Restaurant", "Sunshine Cafe", "Corner Bakery"].map((name, i) => (
                      <div key={i} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
                            {name[0]}
                          </div>
                          <span className="text-sm">{name}</span>
                        </div>
                        <span className="text-sm font-semibold">{[142, 98, 76][i]} meals</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="impact" className="space-y-6">
              <h2 className="text-2xl font-heading font-bold">Community Impact</h2>
              
              <div className="max-w-2xl space-y-6">
                {mockPosts.map((post) => (
                  <ImpactPost key={post.id} {...post} />
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
      
      <AddDonationModal open={addDonationOpen} onClose={() => setAddDonationOpen(false)} />
      <ClaimModal 
        open={claimModalOpen} 
        onClose={() => setClaimModalOpen(false)}
        donationTitle="Fresh Vegetable Curry"
        quantity="25 plates"
        pickupAddress="Green Valley Restaurant, 123 Main St"
      />
    </div>
  );
}
