import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { TopNavBar } from "@/components/TopNavBar";
import { FilterBar } from "@/components/FilterBar";
import { DonationCard } from "@/components/DonationCard";
import { AnalyticsTile } from "@/components/AnalyticsTile";
import { ImpactPost } from "@/components/ImpactPost";
import { VolunteerTaskCard } from "@/components/VolunteerTaskCard";
import { AddDonationModal } from "@/components/AddDonationModal";
import { EditDonationModal } from "@/components/EditDonationModal";
import { AddImpactPostModal } from "@/components/AddImpactPostModal";
import { ClaimModal } from "@/components/ClaimModal";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, TrendingUp, Users, Leaf, Zap, Loader2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

type Role = "donor" | "ngo" | "volunteer" | "admin";
type View = "grid" | "map";

export default function Dashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [currentRole, setCurrentRole] = useState<Role>("donor");
  const [currentView, setCurrentView] = useState<View>("grid");
  const [addDonationOpen, setAddDonationOpen] = useState(false);
  const [editDonationOpen, setEditDonationOpen] = useState(false);
  const [selectedDonation, setSelectedDonation] = useState<any>(null);
  const [addImpactPostOpen, setAddImpactPostOpen] = useState(false);
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState("donations");

  // Fetch donations
  const { data: donationsData, isLoading: isLoadingDonations } = useQuery({
    queryKey: ["/api/donations"],
  });

  // Fetch volunteer tasks
  const { data: tasksData, isLoading: isLoadingTasks } = useQuery({
    queryKey: ["/api/volunteer-tasks"],
  });

  // Fetch impact posts
  const { data: postsData, isLoading: isLoadingPosts } = useQuery({
    queryKey: ["/api/impact-posts"],
  });

  // Fetch analytics
  const { data: analyticsData, isLoading: isLoadingAnalytics } = useQuery({
    queryKey: ["/api/analytics"],
  });

  const donations = (donationsData as any)?.donations || [];
  const tasks = (tasksData as any)?.tasks || [];
  const posts = (postsData as any)?.posts || [];
  const analytics = (analyticsData as any)?.analytics || {
    totalMealsSaved: 0,
    activeDonors: 0,
    activeVolunteers: 0,
    co2Avoided: "0",
    tierDistribution: { tier1: 0, tier2: 0, tier3: 0 },
    topDonors: [],
  };

  // Filter donations by role
  const filteredDonations =
    currentRole === "donor"
      ? donations.filter((d: any) => d.donorId === "demo-donor-id") // In production, use actual user ID
      : donations;

  // Mutation for cancelling donation
  const cancelDonationMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/donations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to cancel donation");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/donations"] });
      toast({
        title: "Success!",
        description: "Donation cancelled successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Calculate hours remaining for each donation
  const enrichedDonations = filteredDonations.map((donation: any) => {
    const createdAt = new Date(donation.createdAt);
    const now = new Date();
    const hoursElapsed =
      (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);

    // Different timeout per tier
    const tierTimeouts = { 1: 2, 2: 4, 3: 8 };
    const timeout = tierTimeouts[donation.tier as keyof typeof tierTimeouts];
    const hoursRemaining = Math.max(0, timeout - hoursElapsed);

    return {
      ...donation,
      hoursRemaining: Math.round(hoursRemaining * 10) / 10,
      distance: "2.5 km", // TODO: Calculate actual distance
    };
  });

  // Enrich posts with relative timestamps
  const enrichedPosts = posts.map((post: any) => {
    const createdAt = new Date(post.createdAt);
    const now = new Date();
    const minutesAgo = Math.floor(
      (now.getTime() - createdAt.getTime()) / (1000 * 60)
    );

    let timestamp;
    if (minutesAgo < 60) {
      timestamp = `${minutesAgo} minutes ago`;
    } else if (minutesAgo < 1440) {
      timestamp = `${Math.floor(minutesAgo / 60)} hours ago`;
    } else {
      timestamp = `${Math.floor(minutesAgo / 1440)} days ago`;
    }

    return {
      ...post,
      timestamp,
      comments: post.commentsCount || post.comments || 0, // Map commentsCount to comments
    };
  });

  const handleEdit = (id: string) => {
    const donation = enrichedDonations.find((d: any) => d.id === id);
    if (donation) {
      setSelectedDonation(donation);
      setEditDonationOpen(true);
    }
  };

  const handleCancel = (id: string) => {
    cancelDonationMutation.mutate(id);
  };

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

          <Tabs
            value={selectedTab}
            onValueChange={setSelectedTab}
            className="space-y-6"
          >
            <TabsList data-testid="tabs-dashboard">
              <TabsTrigger value="donations" data-testid="tab-donations">
                {currentRole === "volunteer" ? "Tasks" : "Donations"}
              </TabsTrigger>
              <TabsTrigger value="analytics" data-testid="tab-analytics">
                Analytics
              </TabsTrigger>
              <TabsTrigger value="impact" data-testid="tab-impact">
                Impact Wall
              </TabsTrigger>
            </TabsList>

            <TabsContent value="donations" className="space-y-6">
              {currentRole === "volunteer" ? (
                <div className="space-y-4">
                  <h2 className="text-2xl font-heading font-bold">
                    Available Tasks
                  </h2>
                  {isLoadingTasks ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                    </div>
                  ) : tasks.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      No tasks available at the moment
                    </div>
                  ) : (
                    tasks.map((task: any) => (
                      <VolunteerTaskCard key={task.id} {...task} />
                    ))
                  )}
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-heading font-bold">
                      {currentRole === "donor"
                        ? "My Donations"
                        : "Available Donations"}
                    </h2>
                    <div className="text-sm text-muted-foreground">
                      {donations.length} donations found
                    </div>
                  </div>

                  {isLoadingDonations ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                    </div>
                  ) : currentView === "grid" ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {enrichedDonations.length === 0 ? (
                        <div className="col-span-full text-center py-12 text-muted-foreground">
                          No donations available
                        </div>
                      ) : (
                        enrichedDonations.map((donation: any) => (
                          <DonationCard
                            key={donation.id}
                            {...donation}
                            userRole={currentRole}
                            onEdit={
                              currentRole === "donor" ? handleEdit : undefined
                            }
                            onCancel={
                              currentRole === "donor" ? handleCancel : undefined
                            }
                          />
                        ))
                      )}
                    </div>
                  ) : (
                    <div className="bg-muted rounded-md h-96 flex items-center justify-center">
                      <div className="text-center text-muted-foreground">
                        <div className="text-lg font-semibold mb-2">
                          Map View
                        </div>
                        <div className="text-sm">
                          Google Maps integration would display here
                        </div>
                        <div className="text-xs mt-4">
                          Showing {donations.length} donations on map
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </TabsContent>

            <TabsContent value="analytics" className="space-y-6">
              <h2 className="text-2xl font-heading font-bold">
                Impact Analytics
              </h2>

              {isLoadingAnalytics ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <AnalyticsTile
                      icon={Users}
                      label="Meals Saved"
                      value={analytics.totalMealsSaved.toString()}
                      change="+12%"
                    />
                    <AnalyticsTile
                      icon={TrendingUp}
                      label="Active Donors"
                      value={analytics.activeDonors.toString()}
                      change="+8%"
                    />
                    <AnalyticsTile
                      icon={Leaf}
                      label="CO₂ Avoided"
                      value={`${analytics.co2Avoided}T`}
                      change="+15%"
                      iconColor="text-tier-1"
                    />
                    <AnalyticsTile
                      icon={Zap}
                      label="Volunteers"
                      value={analytics.activeVolunteers.toString()}
                      change="+5%"
                      iconColor="text-tier-2"
                    />
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-card border border-card-border rounded-md p-6">
                      <h3 className="text-lg font-semibold mb-4">
                        Donations by Tier
                      </h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-tier-1"></div>
                            <span className="text-sm">Tier 1 (Human)</span>
                          </div>
                          <span className="font-semibold">
                            {analytics.tierDistribution.tier1}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-tier-2"></div>
                            <span className="text-sm">Tier 2 (Animal)</span>
                          </div>
                          <span className="font-semibold">
                            {analytics.tierDistribution.tier2}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-tier-3"></div>
                            <span className="text-sm">Tier 3 (Compost)</span>
                          </div>
                          <span className="font-semibold">
                            {analytics.tierDistribution.tier3}
                          </span>
                        </div>
                        <div className="pt-2 border-t mt-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">
                              Total Donations
                            </span>
                            <span className="font-semibold">
                              {analytics.totalDonations || donations.length}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-card border border-card-border rounded-md p-6">
                      <h3 className="text-lg font-semibold mb-4">
                        Top Contributors
                      </h3>
                      <div className="space-y-3">
                        {analytics.topDonors.length === 0 ? (
                          <div className="text-sm text-muted-foreground">
                            No data yet
                          </div>
                        ) : (
                          analytics.topDonors.map((donor: any, i: number) => (
                            <div
                              key={i}
                              className="flex items-center justify-between"
                            >
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
                                  {donor.name[0]}
                                </div>
                                <span className="text-sm">{donor.name}</span>
                              </div>
                              <span className="text-sm font-semibold">
                                {donor.count} donations
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="bg-card border border-card-border rounded-md p-6">
                    <h3 className="text-lg font-semibold mb-4">
                      Community Engagement
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center justify-between p-4 bg-muted/50 rounded-md">
                        <div>
                          <div className="text-sm text-muted-foreground">
                            Impact Posts
                          </div>
                          <div className="text-2xl font-bold">
                            {analytics.totalPosts || posts.length}
                          </div>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <Leaf className="w-5 h-5 text-primary" />
                        </div>
                      </div>
                      <div className="flex items-center justify-between p-4 bg-muted/50 rounded-md">
                        <div>
                          <div className="text-sm text-muted-foreground">
                            Active Volunteers
                          </div>
                          <div className="text-2xl font-bold">
                            {analytics.activeVolunteers}
                          </div>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <Zap className="w-5 h-5 text-primary" />
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </TabsContent>

            <TabsContent value="impact" className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-heading font-bold">
                  Community Impact
                </h2>
                <Button
                  size="lg"
                  className="gap-2"
                  onClick={() => setAddImpactPostOpen(true)}
                  data-testid="button-add-impact-post"
                >
                  <Plus className="w-5 h-5" />
                  Share Your Story
                </Button>
              </div>

              {isLoadingPosts ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <div className="max-w-2xl space-y-6">
                  {enrichedPosts.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <p className="mb-4">
                        No impact posts yet. Be the first to share your story!
                      </p>
                      <Button
                        onClick={() => setAddImpactPostOpen(true)}
                        variant="outline"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Share Your Story
                      </Button>
                    </div>
                  ) : (
                    enrichedPosts.map((post: any) => (
                      <ImpactPost key={post.id} {...post} />
                    ))
                  )}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </main>
      </div>

      <AddDonationModal
        open={addDonationOpen}
        onClose={() => setAddDonationOpen(false)}
      />
      <EditDonationModal
        open={editDonationOpen}
        onClose={() => {
          setEditDonationOpen(false);
          setSelectedDonation(null);
        }}
        donation={selectedDonation}
      />
      <AddImpactPostModal
        open={addImpactPostOpen}
        onClose={() => setAddImpactPostOpen(false)}
      />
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
