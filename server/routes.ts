import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertDonationSchema, insertVolunteerTaskSchema, insertImpactPostSchema } from "@shared/schema";
import { triggerEscalation } from "./tier-escalation";

// Helper function to calculate auto-tier based on time cooked and storage method
function calculateAutoTier(timeCooked: string, storageMethod: string): number {
  const now = new Date();
  const [hours, minutes] = timeCooked.split(':').map(Number);
  const cookedTime = new Date(now);
  cookedTime.setHours(hours, minutes, 0, 0);
  
  const hoursSinceCooked = (now.getTime() - cookedTime.getTime()) / (1000 * 60 * 60);
  
  // If cooked time is in the future, assume it was yesterday
  const adjustedHours = hoursSinceCooked < 0 ? hoursSinceCooked + 24 : hoursSinceCooked;
  
  // Tier 1: Fresh food (<4 hours refrigerated, <2 hours room temp)
  if (storageMethod === "refrigerated" && adjustedHours < 4) return 1;
  if (storageMethod === "room" && adjustedHours < 2) return 1;
  
  // Tier 2: Suitable for animal feed (<24 hours refrigerated, <6 hours room temp)
  if (storageMethod === "refrigerated" && adjustedHours < 24) return 2;
  if (storageMethod === "room" && adjustedHours < 6) return 2;
  
  // Tier 3: Compost/biogas
  return 3;
}

// Helper function to generate OTP
function generateOTP(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let otp = '';
  for (let i = 0; i < 6; i++) {
    otp += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `${otp.slice(0, 3)}-${otp.slice(3)}`;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // ===== Auth Routes =====
  
  // Register
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ error: "User already exists" });
      }
      
      const user = await storage.createUser(userData);
      
      // Don't send password back
      const { password, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });
  
  // Login
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      const user = await storage.getUserByEmail(email);
      if (!user || user.password !== password) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });
  
  // Get current user
  app.get("/api/auth/me", async (req, res) => {
    // In a real app, this would use session/token
    // For now, we'll return a demo user
    const user = await storage.getUserByEmail("donor@greenvalley.com");
    if (user) {
      const { password, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } else {
      res.status(401).json({ error: "Not authenticated" });
    }
  });
  
  // Update user roles
  app.patch("/api/users/:id/roles", async (req, res) => {
    try {
      const { id } = req.params;
      const { roles } = req.body;
      
      const user = await storage.updateUser(id, { roles });
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const { password, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });
  
  // ===== Donation Routes =====
  
  // List donations
  app.get("/api/donations", async (req, res) => {
    try {
      const { status, tier, donorId } = req.query;
      
      const donations = await storage.listDonations({
        status: status as string,
        tier: tier ? parseInt(tier as string) : undefined,
        donorId: donorId as string,
      });
      
      // Enrich with donor info
      const enrichedDonations = await Promise.all(
        donations.map(async (donation) => {
          const donor = await storage.getUser(donation.donorId);
          return {
            ...donation,
            donorName: donor?.name || "Unknown",
            isDonorVerified: donor?.isVerified || false,
          };
        })
      );
      
      res.json({ donations: enrichedDonations });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });
  
  // Get single donation
  app.get("/api/donations/:id", async (req, res) => {
    try {
      const donation = await storage.getDonation(req.params.id);
      if (!donation) {
        return res.status(404).json({ error: "Donation not found" });
      }
      
      const donor = await storage.getUser(donation.donorId);
      res.json({
        donation: {
          ...donation,
          donorName: donor?.name || "Unknown",
          isDonorVerified: donor?.isVerified || false,
        },
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });
  
  // Create donation
  app.post("/api/donations", async (req, res) => {
    try {
      const donationData = insertDonationSchema.parse(req.body);
      
      // Calculate auto tier
      const suggestedTier = calculateAutoTier(donationData.timeCooked, donationData.storageMethod);
      
      // Set expiry based on tier (for auto-fallback)
      const expiresAt = new Date();
      if (suggestedTier === 1) {
        expiresAt.setHours(expiresAt.getHours() + 2); // 2 hours for Tier 1
      } else if (suggestedTier === 2) {
        expiresAt.setHours(expiresAt.getHours() + 4); // 4 hours for Tier 2
      } else {
        expiresAt.setHours(expiresAt.getHours() + 8); // 8 hours for Tier 3
      }
      
      const donation = await storage.createDonation({
        ...donationData,
        tier: donationData.tier || suggestedTier,
        expiresAt,
      });
      
      res.json({ donation, suggestedTier });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });
  
  // Update donation
  app.patch("/api/donations/:id", async (req, res) => {
    try {
      const donation = await storage.updateDonation(req.params.id, req.body);
      if (!donation) {
        return res.status(404).json({ error: "Donation not found" });
      }
      res.json({ donation });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });
  
  // Delete donation
  app.delete("/api/donations/:id", async (req, res) => {
    try {
      const success = await storage.deleteDonation(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Donation not found" });
      }
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });
  
  // Calculate suggested tier
  app.post("/api/donations/suggest-tier", async (req, res) => {
    try {
      const { timeCooked, storageMethod } = req.body;
      const suggestedTier = calculateAutoTier(timeCooked, storageMethod);
      
      const tierInfo = {
        1: "Suitable for human consumption (fresh food)",
        2: "Suitable for animal feed",
        3: "Suitable for composting or biogas production",
      };
      
      res.json({
        suggestedTier,
        reason: tierInfo[suggestedTier as keyof typeof tierInfo],
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });
  
  // ===== Claim & Verification Routes =====
  
  // Claim donation
  app.post("/api/donations/:id/claim", async (req, res) => {
    try {
      const { id } = req.params;
      const { claimedBy, eta } = req.body;
      
      const donation = await storage.getDonation(id);
      if (!donation) {
        return res.status(404).json({ error: "Donation not found" });
      }
      
      if (donation.status !== "available") {
        return res.status(400).json({ error: "Donation is not available" });
      }
      
      // Generate OTP
      const otp = generateOTP();
      const otpExpiry = new Date();
      otpExpiry.setHours(otpExpiry.getHours() + 2); // OTP valid for 2 hours
      
      await storage.createOtpRecord({
        donationId: id,
        otp,
        qrCode: `QR-${id}`, // In production, this would be a real QR code
        expiresAt: otpExpiry,
      });
      
      // Update donation status
      await storage.updateDonation(id, {
        status: "claimed",
        claimedBy,
        claimedAt: new Date(),
      });
      
      // Create volunteer task
      const claimer = await storage.getUser(claimedBy);
      const donor = await storage.getUser(donation.donorId);
      
      await storage.createVolunteerTask({
        donationId: id,
        pickupAddress: donation.pickupAddress,
        dropoffAddress: claimer?.address || "Receiver address",
        distance: "2.5 km", // In production, calculate actual distance
        eta,
        status: "available",
      });
      
      res.json({ success: true, otp });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });
  
  // Verify OTP
  app.post("/api/donations/:id/verify", async (req, res) => {
    try {
      const { id } = req.params;
      const { otp, proofPhotoUrl } = req.body;
      
      const isValid = await storage.verifyOtp(id, otp);
      if (!isValid) {
        return res.status(400).json({ error: "Invalid or expired OTP" });
      }
      
      // Update OTP record with proof photo
      const otpRecord = await storage.getOtpRecordByDonation(id);
      if (otpRecord && proofPhotoUrl) {
        await storage.updateOtpRecord(otpRecord.id, { proofPhotoUrl });
      }
      
      // Update donation status
      await storage.updateDonation(id, { status: "delivered" });
      
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });
  
  // Get OTP for donation
  app.get("/api/donations/:id/otp", async (req, res) => {
    try {
      const otpRecord = await storage.getOtpRecordByDonation(req.params.id);
      if (!otpRecord) {
        return res.status(404).json({ error: "No OTP found for this donation" });
      }
      res.json({ otp: otpRecord });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });
  
  // ===== Volunteer Task Routes =====
  
  // List volunteer tasks
  app.get("/api/volunteer-tasks", async (req, res) => {
    try {
      const { status, volunteerId } = req.query;
      
      const tasks = await storage.listVolunteerTasks({
        status: status as string,
        volunteerId: volunteerId as string,
      });
      
      // Enrich with donation info
      const enrichedTasks = await Promise.all(
        tasks.map(async (task) => {
          const donation = await storage.getDonation(task.donationId);
          return {
            ...task,
            quantity: donation?.quantity || "Unknown",
            tier: donation?.tier || 1,
          };
        })
      );
      
      res.json({ tasks: enrichedTasks });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });
  
  // Accept volunteer task
  app.post("/api/volunteer-tasks/:id/accept", async (req, res) => {
    try {
      const { id } = req.params;
      const { volunteerId } = req.body;
      
      const task = await storage.updateVolunteerTask(id, {
        volunteerId,
        status: "accepted",
        acceptedAt: new Date(),
      });
      
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }
      
      // Update donation
      await storage.updateDonation(task.donationId, {
        assignedVolunteer: volunteerId,
        status: "in-transit",
      });
      
      res.json({ task });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });
  
  // Update task status
  app.patch("/api/volunteer-tasks/:id/status", async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      const updates: any = { status };
      
      if (status === "picked-up") {
        updates.pickedUpAt = new Date();
      } else if (status === "delivered") {
        updates.deliveredAt = new Date();
      }
      
      const task = await storage.updateVolunteerTask(id, updates);
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }
      
      res.json({ task });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });
  
  // ===== Impact Post Routes =====
  
  // List impact posts
  app.get("/api/impact-posts", async (req, res) => {
    try {
      const { limit } = req.query;
      const posts = await storage.listImpactPosts(
        limit ? parseInt(limit as string) : undefined
      );
      
      // Enrich with author info
      const enrichedPosts = await Promise.all(
        posts.map(async (post) => {
          const author = await storage.getUser(post.authorId);
          return {
            ...post,
            authorName: author?.name || "Unknown",
            authorRole: author?.roles[0] || "user",
            isVerified: author?.isVerified || false,
          };
        })
      );
      
      res.json({ posts: enrichedPosts });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });
  
  // Create impact post
  app.post("/api/impact-posts", async (req, res) => {
    try {
      const postData = insertImpactPostSchema.parse(req.body);
      const post = await storage.createImpactPost(postData);
      res.json({ post });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });
  
  // Like post
  app.post("/api/impact-posts/:id/like", async (req, res) => {
    try {
      const success = await storage.likePost(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Post not found" });
      }
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });
  
  // ===== Analytics Routes =====
  
  // Get analytics
  app.get("/api/analytics", async (req, res) => {
    try {
      const allDonations = await storage.listDonations();
      const allTasks = await storage.listVolunteerTasks();
      const allPosts = await storage.listImpactPosts();
      
      // Calculate metrics
      const totalMealsSaved = allDonations
        .filter(d => d.status === "delivered")
        .reduce((acc, d) => {
          const match = d.quantity.match(/(\d+)/);
          return acc + (match ? parseInt(match[1]) : 0);
        }, 0);
      
      const activeDonors = new Set(allDonations.map(d => d.donorId)).size;
      const activeVolunteers = new Set(
        allTasks.filter(t => t.volunteerId).map(t => t.volunteerId)
      ).size;
      
      // CO2 avoided (estimate: 1 meal = 2.5kg CO2)
      const co2Avoided = (totalMealsSaved * 2.5) / 1000; // in tons
      
      // Tier distribution
      const tierDistribution = {
        tier1: allDonations.filter(d => d.tier === 1).length,
        tier2: allDonations.filter(d => d.tier === 2).length,
        tier3: allDonations.filter(d => d.tier === 3).length,
      };
      
      // Top donors
      const donorCounts = allDonations.reduce((acc: any, d) => {
        acc[d.donorId] = (acc[d.donorId] || 0) + 1;
        return acc;
      }, {});
      
      const topDonorIds = Object.entries(donorCounts)
        .sort(([, a]: any, [, b]: any) => b - a)
        .slice(0, 5)
        .map(([id]) => id);
      
      const topDonors = await Promise.all(
        topDonorIds.map(async (id) => {
          const user = await storage.getUser(id as string);
          return {
            name: user?.name || "Unknown",
            count: donorCounts[id as string],
          };
        })
      );
      
      res.json({
        analytics: {
          totalMealsSaved,
          activeDonors,
          activeVolunteers,
          co2Avoided: co2Avoided.toFixed(1),
          tierDistribution,
          topDonors,
          totalDonations: allDonations.length,
          totalPosts: allPosts.length,
        },
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });
  
  // ===== Admin/Tier Escalation Routes =====
  
  // Manually trigger tier escalation for a donation (admin feature)
  app.post("/api/admin/donations/:id/escalate", async (req, res) => {
    try {
      const result = await triggerEscalation(req.params.id);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
