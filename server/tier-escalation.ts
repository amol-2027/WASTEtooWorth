import { storage } from "./storage";

// Configuration for tier escalation timeouts (in minutes for demo purposes)
const TIER_TIMEOUTS = {
  1: 2 * 60, // 2 hours for tier 1 (in minutes)
  2: 4 * 60, // 4 hours for tier 2
  3: 8 * 60, // 8 hours for tier 3
};

// For demo purposes, use shorter timeouts (in milliseconds)
const DEMO_TIMEOUTS = {
  1: 5 * 60 * 1000, // 5 minutes for tier 1
  2: 10 * 60 * 1000, // 10 minutes for tier 2
  3: 20 * 60 * 1000, // 20 minutes for tier 3
};

let escalationInterval: NodeJS.Timeout | null = null;

export function startTierEscalation(useDemoTimeouts: boolean = true) {
  // Check every minute for donations that need to be escalated
  escalationInterval = setInterval(async () => {
    await checkAndEscalateDonations(useDemoTimeouts);
  }, 60 * 1000); // Check every minute
  
  console.log("Tier escalation system started");
}

export function stopTierEscalation() {
  if (escalationInterval) {
    clearInterval(escalationInterval);
    escalationInterval = null;
    console.log("Tier escalation system stopped");
  }
}

async function checkAndEscalateDonations(useDemoTimeouts: boolean) {
  try {
    // Get all available donations (not claimed yet)
    const availableDonations = await storage.listDonations({ status: "available" });
    
    const now = new Date();
    
    for (const donation of availableDonations) {
      // Skip if already at tier 3
      if (donation.tier >= 3) continue;
      
      // Check if donation has expired for its current tier
      const createdTime = new Date(donation.createdAt).getTime();
      const timeElapsed = now.getTime() - createdTime;
      
      const timeouts = useDemoTimeouts ? DEMO_TIMEOUTS : TIER_TIMEOUTS;
      const tierTimeout = timeouts[donation.tier as keyof typeof timeouts];
      
      if (timeElapsed > tierTimeout) {
        const newTier = donation.tier + 1;
        
        console.log(`Escalating donation ${donation.id} from Tier ${donation.tier} to Tier ${newTier}`);
        
        // Update donation tier
        await storage.updateDonation(donation.id, {
          tier: newTier,
        });
        
        // In a real app, we would also:
        // 1. Notify receivers who work with the new tier
        // 2. Create an activity log entry
        // 3. Send push notifications
        
        console.log(`Successfully escalated donation ${donation.id} to Tier ${newTier}`);
      }
    }
  } catch (error) {
    console.error("Error in tier escalation check:", error);
  }
}

// Manually trigger escalation for testing/demo purposes
export async function triggerEscalation(donationId: string) {
  try {
    const donation = await storage.getDonation(donationId);
    if (!donation) {
      throw new Error("Donation not found");
    }
    
    if (donation.status !== "available") {
      throw new Error("Only available donations can be escalated");
    }
    
    if (donation.tier >= 3) {
      throw new Error("Donation is already at Tier 3");
    }
    
    const newTier = donation.tier + 1;
    await storage.updateDonation(donationId, {
      tier: newTier,
    });
    
    console.log(`Manually escalated donation ${donationId} to Tier ${newTier}`);
    return { success: true, newTier };
  } catch (error) {
    console.error("Error manually escalating donation:", error);
    throw error;
  }
}
