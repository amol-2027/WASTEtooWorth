import {
  type User,
  type InsertUser,
  type Donation,
  type InsertDonation,
  type VolunteerTask,
  type InsertVolunteerTask,
  type OtpRecord,
  type InsertOtpRecord,
  type ImpactPost,
  type InsertImpactPost,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;

  // Donations
  getDonation(id: string): Promise<Donation | undefined>;
  listDonations(filters?: {
    status?: string;
    tier?: number;
    donorId?: string;
  }): Promise<Donation[]>;
  createDonation(donation: InsertDonation): Promise<Donation>;
  updateDonation(
    id: string,
    updates: Partial<Donation>
  ): Promise<Donation | undefined>;
  deleteDonation(id: string): Promise<boolean>;

  // Volunteer Tasks
  getVolunteerTask(id: string): Promise<VolunteerTask | undefined>;
  listVolunteerTasks(filters?: {
    status?: string;
    volunteerId?: string;
  }): Promise<VolunteerTask[]>;
  createVolunteerTask(task: InsertVolunteerTask): Promise<VolunteerTask>;
  updateVolunteerTask(
    id: string,
    updates: Partial<VolunteerTask>
  ): Promise<VolunteerTask | undefined>;

  // OTP Records
  getOtpRecord(id: string): Promise<OtpRecord | undefined>;
  getOtpRecordByDonation(donationId: string): Promise<OtpRecord | undefined>;
  createOtpRecord(record: InsertOtpRecord): Promise<OtpRecord>;
  updateOtpRecord(
    id: string,
    updates: Partial<OtpRecord>
  ): Promise<OtpRecord | undefined>;
  verifyOtp(donationId: string, otp: string): Promise<boolean>;

  // Impact Posts
  getImpactPost(id: string): Promise<ImpactPost | undefined>;
  listImpactPosts(limit?: number): Promise<ImpactPost[]>;
  createImpactPost(post: InsertImpactPost): Promise<ImpactPost>;
  updateImpactPost(
    id: string,
    updates: Partial<ImpactPost>
  ): Promise<ImpactPost | undefined>;
  likePost(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private donations: Map<string, Donation>;
  private volunteerTasks: Map<string, VolunteerTask>;
  private otpRecords: Map<string, OtpRecord>;
  private impactPosts: Map<string, ImpactPost>;

  constructor() {
    this.users = new Map();
    this.donations = new Map();
    this.volunteerTasks = new Map();
    this.otpRecords = new Map();
    this.impactPosts = new Map();

    // Seed with demo data
    this.seedDemoData();
  }

  private seedDemoData() {
    // Create demo users
    const demoUsers = [
      {
        id: "user-1",
        email: "donor@greenvalley.com",
        password: "password",
        name: "Green Valley Restaurant",
        roles: ["donor"],
        phone: "+1234567890",
        address: "123 Main St, City",
        isVerified: true,
        organizationName: "Green Valley Restaurant",
        vehicleType: null,
        vehicleCapacity: null,
        createdAt: new Date(),
      },
      {
        id: "user-2",
        email: "ngo@hope.org",
        password: "password",
        name: "Hope Foundation",
        roles: ["ngo"],
        phone: "+1234567891",
        address: "456 Oak Ave, City",
        isVerified: true,
        organizationName: "Hope Foundation",
        vehicleType: null,
        vehicleCapacity: null,
        createdAt: new Date(),
      },
      {
        id: "user-3",
        email: "volunteer@example.com",
        password: "password",
        name: "John Volunteer",
        roles: ["volunteer"],
        phone: "+1234567892",
        address: "789 Pine Rd, City",
        isVerified: true,
        organizationName: null,
        vehicleType: "Car",
        vehicleCapacity: "50kg",
        createdAt: new Date(),
      },
      {
        id: "user-4",
        email: "donor@sunshinecafe.com",
        password: "password",
        name: "Sunshine Cafe",
        roles: ["donor"],
        phone: "+1234567893",
        address: "456 Park Ave, City",
        isVerified: true,
        organizationName: "Sunshine Cafe",
        vehicleType: null,
        vehicleCapacity: null,
        createdAt: new Date(),
      },
      {
        id: "user-5",
        email: "donor@healthyeats.com",
        password: "password",
        name: "Healthy Eats Bistro",
        roles: ["donor"],
        phone: "+1234567894",
        address: "789 Food Street, City",
        isVerified: true,
        organizationName: "Healthy Eats Bistro",
        vehicleType: null,
        vehicleCapacity: null,
        createdAt: new Date(),
      },
      {
        id: "user-6",
        email: "volunteer2@example.com",
        password: "password",
        name: "Sarah Helper",
        roles: ["volunteer"],
        phone: "+1234567895",
        address: "321 Service Lane, City",
        isVerified: true,
        organizationName: null,
        vehicleType: "Van",
        vehicleCapacity: "100kg",
        createdAt: new Date(),
      },
    ];

    demoUsers.forEach((user) => this.users.set(user.id, user as User));

    // Create demo donations
    const demoDonations = [
      {
        id: "donation-1",
        donorId: "user-1",
        title: "Fresh Vegetable Curry",
        tier: 1,
        quantity: "25 plates",
        isVeg: true,
        timeCooked: "16:00",
        storageMethod: "refrigerated",
        packagingStatus: "Sealed containers",
        pickupWindow: "Today 6-8 PM",
        pickupAddress: "Green Valley Restaurant, 123 Main St",
        pickupLat: "40.7128",
        pickupLng: "-74.0060",
        status: "available",
        imageUrl: null,
        claimedBy: null,
        claimedAt: null,
        assignedVolunteer: null,
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
      },
      {
        id: "donation-2",
        donorId: "user-1",
        title: "Cooked Rice & Dal",
        tier: 1,
        quantity: "40 plates",
        isVeg: true,
        timeCooked: "17:00",
        storageMethod: "refrigerated",
        packagingStatus: "Sealed containers",
        pickupWindow: "Today 7-9 PM",
        pickupAddress: "Sunshine Cafe, 789 Elm St",
        pickupLat: "40.7138",
        pickupLng: "-74.0070",
        status: "available",
        imageUrl: null,
        claimedBy: null,
        claimedAt: null,
        assignedVolunteer: null,
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 3 * 60 * 60 * 1000),
      },
      // Delivered donations for analytics
      {
        id: "donation-3",
        donorId: "user-1",
        title: "Fresh Pasta & Sauce",
        tier: 1,
        quantity: "50 plates",
        isVeg: true,
        timeCooked: "14:00",
        storageMethod: "refrigerated",
        packagingStatus: "Sealed containers",
        pickupWindow: "Yesterday 5-7 PM",
        pickupAddress: "Green Valley Restaurant, 123 Main St",
        pickupLat: "40.7128",
        pickupLng: "-74.0060",
        status: "delivered",
        imageUrl: null,
        claimedBy: "user-2",
        claimedAt: new Date(Date.now() - 20 * 60 * 60 * 1000), // 20 hours ago
        assignedVolunteer: "user-3",
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
        expiresAt: new Date(Date.now() - 22 * 60 * 60 * 1000),
      },
      {
        id: "donation-4",
        donorId: "user-1",
        title: "Chicken Biryani",
        tier: 1,
        quantity: "30 plates",
        isVeg: false,
        timeCooked: "15:00",
        storageMethod: "refrigerated",
        packagingStatus: "Sealed containers",
        pickupWindow: "2 days ago 6-8 PM",
        pickupAddress: "Green Valley Restaurant, 123 Main St",
        pickupLat: "40.7128",
        pickupLng: "-74.0060",
        status: "delivered",
        imageUrl: null,
        claimedBy: "user-2",
        claimedAt: new Date(Date.now() - 44 * 60 * 60 * 1000), // 44 hours ago
        assignedVolunteer: "user-3",
        createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000), // 2 days ago
        expiresAt: new Date(Date.now() - 46 * 60 * 60 * 1000),
      },
      // Tier 2 donations
      {
        id: "donation-5",
        donorId: "user-1",
        title: "Leftover Bread & Pastries",
        tier: 2,
        quantity: "60 plates",
        isVeg: true,
        timeCooked: "12:00",
        storageMethod: "refrigerated",
        packagingStatus: "Bulk packaging",
        pickupWindow: "3 days ago 10-12 AM",
        pickupAddress: "Green Valley Restaurant, 123 Main St",
        pickupLat: "40.7128",
        pickupLng: "-74.0060",
        status: "delivered",
        imageUrl: null,
        claimedBy: "user-2",
        claimedAt: new Date(Date.now() - 70 * 60 * 60 * 1000),
        assignedVolunteer: "user-3",
        createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000), // 3 days ago
        expiresAt: new Date(Date.now() - 68 * 60 * 60 * 1000),
      },
      {
        id: "donation-6",
        donorId: "user-1",
        title: "Mixed Vegetables (Day Old)",
        tier: 2,
        quantity: "35 plates",
        isVeg: true,
        timeCooked: "13:00",
        storageMethod: "room",
        packagingStatus: "Bulk packaging",
        pickupWindow: "4 days ago 2-4 PM",
        pickupAddress: "Green Valley Restaurant, 123 Main St",
        pickupLat: "40.7128",
        pickupLng: "-74.0060",
        status: "delivered",
        imageUrl: null,
        claimedBy: "user-2",
        claimedAt: new Date(Date.now() - 96 * 60 * 60 * 1000),
        assignedVolunteer: "user-3",
        createdAt: new Date(Date.now() - 96 * 60 * 60 * 1000), // 4 days ago
        expiresAt: new Date(Date.now() - 92 * 60 * 60 * 1000),
      },
      // Tier 3 donation
      {
        id: "donation-7",
        donorId: "user-1",
        title: "Expired Food Waste",
        tier: 3,
        quantity: "50 plates", // Changed from "100 kg" to work with analytics
        isVeg: true,
        timeCooked: "08:00",
        storageMethod: "room",
        packagingStatus: "Bulk packaging",
        pickupWindow: "5 days ago 9-11 AM",
        pickupAddress: "Green Valley Restaurant, 123 Main St",
        pickupLat: "40.7128",
        pickupLng: "-74.0060",
        status: "delivered",
        imageUrl: null,
        claimedBy: "user-2",
        claimedAt: new Date(Date.now() - 120 * 60 * 60 * 1000),
        assignedVolunteer: "user-3",
        createdAt: new Date(Date.now() - 120 * 60 * 60 * 1000), // 5 days ago
        expiresAt: new Date(Date.now() - 112 * 60 * 60 * 1000),
      },
      // More delivered donations for better analytics
      {
        id: "donation-8",
        donorId: "user-1",
        title: "Fresh Salad & Soup",
        tier: 1,
        quantity: "45 plates",
        isVeg: true,
        timeCooked: "16:30",
        storageMethod: "refrigerated",
        packagingStatus: "Sealed containers",
        pickupWindow: "Yesterday 7-9 PM",
        pickupAddress: "Green Valley Restaurant, 123 Main St",
        pickupLat: "40.7128",
        pickupLng: "-74.0060",
        status: "delivered",
        imageUrl: null,
        claimedBy: "user-2",
        claimedAt: new Date(Date.now() - 18 * 60 * 60 * 1000),
        assignedVolunteer: "user-3",
        createdAt: new Date(Date.now() - 20 * 60 * 60 * 1000),
        expiresAt: new Date(Date.now() - 18 * 60 * 60 * 1000),
      },
      {
        id: "donation-9",
        donorId: "user-1",
        title: "Dessert Platter",
        tier: 1,
        quantity: "20 plates",
        isVeg: true,
        timeCooked: "17:30",
        storageMethod: "refrigerated",
        packagingStatus: "Sealed containers",
        pickupWindow: "3 days ago 8-10 PM",
        pickupAddress: "Green Valley Restaurant, 123 Main St",
        pickupLat: "40.7128",
        pickupLng: "-74.0060",
        status: "delivered",
        imageUrl: null,
        claimedBy: "user-2",
        claimedAt: new Date(Date.now() - 66 * 60 * 60 * 1000),
        assignedVolunteer: "user-3",
        createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000),
        expiresAt: new Date(Date.now() - 70 * 60 * 60 * 1000),
      },
      {
        id: "donation-10",
        donorId: "user-1",
        title: "Sandwiches & Wraps",
        tier: 1,
        quantity: "55 plates",
        isVeg: true,
        timeCooked: "15:30",
        storageMethod: "refrigerated",
        packagingStatus: "Sealed containers",
        pickupWindow: "Yesterday 6-8 PM",
        pickupAddress: "Green Valley Restaurant, 123 Main St",
        pickupLat: "40.7128",
        pickupLng: "-74.0060",
        status: "delivered",
        imageUrl: null,
        claimedBy: "user-2",
        claimedAt: new Date(Date.now() - 22 * 60 * 60 * 1000),
        assignedVolunteer: "user-3",
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
        expiresAt: new Date(Date.now() - 22 * 60 * 60 * 1000),
      },
      // Donations from other donors
      {
        id: "donation-11",
        donorId: "user-4",
        title: "Fresh Smoothies & Juices",
        tier: 1,
        quantity: "30 plates",
        isVeg: true,
        timeCooked: "14:00",
        storageMethod: "refrigerated",
        packagingStatus: "Sealed containers",
        pickupWindow: "Yesterday 4-6 PM",
        pickupAddress: "Sunshine Cafe, 456 Park Ave",
        pickupLat: "40.7148",
        pickupLng: "-74.0080",
        status: "delivered",
        imageUrl: null,
        claimedBy: "user-2",
        claimedAt: new Date(Date.now() - 26 * 60 * 60 * 1000),
        assignedVolunteer: "user-3",
        createdAt: new Date(Date.now() - 28 * 60 * 60 * 1000),
        expiresAt: new Date(Date.now() - 26 * 60 * 60 * 1000),
      },
      {
        id: "donation-12",
        donorId: "user-4",
        title: "Pizza Slices",
        tier: 1,
        quantity: "40 plates",
        isVeg: false,
        timeCooked: "18:00",
        storageMethod: "refrigerated",
        packagingStatus: "Sealed containers",
        pickupWindow: "2 days ago 8-10 PM",
        pickupAddress: "Sunshine Cafe, 456 Park Ave",
        pickupLat: "40.7148",
        pickupLng: "-74.0080",
        status: "delivered",
        imageUrl: null,
        claimedBy: "user-2",
        claimedAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
        assignedVolunteer: "user-6",
        createdAt: new Date(Date.now() - 50 * 60 * 60 * 1000),
        expiresAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
      },
      {
        id: "donation-13",
        donorId: "user-5",
        title: "Organic Grain Bowl",
        tier: 1,
        quantity: "35 plates",
        isVeg: true,
        timeCooked: "15:00",
        storageMethod: "refrigerated",
        packagingStatus: "Sealed containers",
        pickupWindow: "3 days ago 5-7 PM",
        pickupAddress: "Healthy Eats Bistro, 789 Food Street",
        pickupLat: "40.7158",
        pickupLng: "-74.0090",
        status: "delivered",
        imageUrl: null,
        claimedBy: "user-2",
        claimedAt: new Date(Date.now() - 68 * 60 * 60 * 1000),
        assignedVolunteer: "user-6",
        createdAt: new Date(Date.now() - 70 * 60 * 60 * 1000),
        expiresAt: new Date(Date.now() - 68 * 60 * 60 * 1000),
      },
      {
        id: "donation-14",
        donorId: "user-5",
        title: "Fresh Fruit Salad",
        tier: 1,
        quantity: "25 plates",
        isVeg: true,
        timeCooked: "13:00",
        storageMethod: "refrigerated",
        packagingStatus: "Sealed containers",
        pickupWindow: "Yesterday 3-5 PM",
        pickupAddress: "Healthy Eats Bistro, 789 Food Street",
        pickupLat: "40.7158",
        pickupLng: "-74.0090",
        status: "delivered",
        imageUrl: null,
        claimedBy: "user-2",
        claimedAt: new Date(Date.now() - 20 * 60 * 60 * 1000),
        assignedVolunteer: "user-3",
        createdAt: new Date(Date.now() - 22 * 60 * 60 * 1000),
        expiresAt: new Date(Date.now() - 20 * 60 * 60 * 1000),
      },
    ];

    demoDonations.forEach((donation) =>
      this.donations.set(donation.id, donation as Donation)
    );

    // Create demo impact posts
    const demoPosts = [
      {
        id: "post-1",
        authorId: "user-1",
        content:
          "Just donated 50 meals today! So grateful to be part of this amazing community. Together we can make a difference! 🌱✨",
        imageUrl: null,
        donationId: "donation-1",
        likes: 24,
        commentsCount: 5,
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      },
      {
        id: "post-2",
        authorId: "user-2",
        content:
          "Received an amazing donation of fresh meals today. Our shelter residents are so happy! Thank you to all the donors. 🙏",
        imageUrl: null,
        donationId: null,
        likes: 42,
        commentsCount: 8,
        createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
      },
      {
        id: "post-3",
        authorId: "user-3",
        content:
          "Just completed my 10th delivery! The smile on people's faces when they receive food is priceless. Keep up the great work everyone! 🚗💚",
        imageUrl: null,
        donationId: null,
        likes: 67,
        commentsCount: 12,
        createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 hours ago
      },
      {
        id: "post-4",
        authorId: "user-1",
        content:
          "Sustainability isn't just about reducing waste - it's about building a community that cares. Proud to be part of Waste2Worth! 🌍",
        imageUrl: null,
        donationId: null,
        likes: 89,
        commentsCount: 15,
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
      },
      {
        id: "post-5",
        authorId: "user-2",
        content:
          "This week we saved over 200 meals from going to waste. That's 200 people who went to bed with full stomachs. Thank you all! 🎉",
        imageUrl: null,
        donationId: null,
        likes: 156,
        commentsCount: 23,
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      },
      {
        id: "post-6",
        authorId: "user-1",
        content:
          "Every donation counts! No matter how small, you're making a difference in someone's life. Keep spreading love and kindness! ❤️",
        imageUrl: null,
        donationId: "donation-2",
        likes: 31,
        commentsCount: 6,
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      },
    ];

    demoPosts.forEach((post) =>
      this.impactPosts.set(post.id, post as ImpactPost)
    );

    // Create demo volunteer tasks (linked to delivered donations)
    const demoTasks = [
      {
        id: "task-1",
        donationId: "donation-3",
        volunteerId: "user-3",
        pickupAddress: "Green Valley Restaurant, 123 Main St",
        dropoffAddress: "Hope Foundation, 456 Oak Ave",
        distance: "3.2 km",
        eta: "15 minutes",
        status: "delivered",
        acceptedAt: new Date(Date.now() - 22 * 60 * 60 * 1000),
        pickedUpAt: new Date(Date.now() - 21 * 60 * 60 * 1000),
        deliveredAt: new Date(Date.now() - 20 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 23 * 60 * 60 * 1000),
      },
      {
        id: "task-2",
        donationId: "donation-4",
        volunteerId: "user-3",
        pickupAddress: "Green Valley Restaurant, 123 Main St",
        dropoffAddress: "Hope Foundation, 456 Oak Ave",
        distance: "3.2 km",
        eta: "15 minutes",
        status: "delivered",
        acceptedAt: new Date(Date.now() - 46 * 60 * 60 * 1000),
        pickedUpAt: new Date(Date.now() - 45 * 60 * 60 * 1000),
        deliveredAt: new Date(Date.now() - 44 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 47 * 60 * 60 * 1000),
      },
      {
        id: "task-3",
        donationId: "donation-5",
        volunteerId: "user-3",
        pickupAddress: "Green Valley Restaurant, 123 Main St",
        dropoffAddress: "Hope Foundation, 456 Oak Ave",
        distance: "3.2 km",
        eta: "15 minutes",
        status: "delivered",
        acceptedAt: new Date(Date.now() - 71 * 60 * 60 * 1000),
        pickedUpAt: new Date(Date.now() - 70 * 60 * 60 * 1000),
        deliveredAt: new Date(Date.now() - 69 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000),
      },
      {
        id: "task-4",
        donationId: "donation-8",
        volunteerId: "user-3",
        pickupAddress: "Green Valley Restaurant, 123 Main St",
        dropoffAddress: "Hope Foundation, 456 Oak Ave",
        distance: "3.2 km",
        eta: "15 minutes",
        status: "delivered",
        acceptedAt: new Date(Date.now() - 19 * 60 * 60 * 1000),
        pickedUpAt: new Date(Date.now() - 18 * 60 * 60 * 1000),
        deliveredAt: new Date(Date.now() - 17 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 20 * 60 * 60 * 1000),
      },
      {
        id: "task-5",
        donationId: "donation-10",
        volunteerId: "user-3",
        pickupAddress: "Green Valley Restaurant, 123 Main St",
        dropoffAddress: "Hope Foundation, 456 Oak Ave",
        distance: "3.2 km",
        eta: "15 minutes",
        status: "delivered",
        acceptedAt: new Date(Date.now() - 23 * 60 * 60 * 1000),
        pickedUpAt: new Date(Date.now() - 22 * 60 * 60 * 1000),
        deliveredAt: new Date(Date.now() - 21 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      },
      {
        id: "task-6",
        donationId: "donation-12",
        volunteerId: "user-6",
        pickupAddress: "Sunshine Cafe, 456 Park Ave",
        dropoffAddress: "Hope Foundation, 456 Oak Ave",
        distance: "2.8 km",
        eta: "12 minutes",
        status: "delivered",
        acceptedAt: new Date(Date.now() - 49 * 60 * 60 * 1000),
        pickedUpAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
        deliveredAt: new Date(Date.now() - 47 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 50 * 60 * 60 * 1000),
      },
      {
        id: "task-7",
        donationId: "donation-13",
        volunteerId: "user-6",
        pickupAddress: "Healthy Eats Bistro, 789 Food Street",
        dropoffAddress: "Hope Foundation, 456 Oak Ave",
        distance: "4.5 km",
        eta: "18 minutes",
        status: "delivered",
        acceptedAt: new Date(Date.now() - 69 * 60 * 60 * 1000),
        pickedUpAt: new Date(Date.now() - 68 * 60 * 60 * 1000),
        deliveredAt: new Date(Date.now() - 67 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 70 * 60 * 60 * 1000),
      },
      {
        id: "task-8",
        donationId: "donation-14",
        volunteerId: "user-3",
        pickupAddress: "Healthy Eats Bistro, 789 Food Street",
        dropoffAddress: "Hope Foundation, 456 Oak Ave",
        distance: "4.5 km",
        eta: "18 minutes",
        status: "delivered",
        acceptedAt: new Date(Date.now() - 21 * 60 * 60 * 1000),
        pickedUpAt: new Date(Date.now() - 20 * 60 * 60 * 1000),
        deliveredAt: new Date(Date.now() - 19 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 22 * 60 * 60 * 1000),
      },
    ];

    demoTasks.forEach((task) =>
      this.volunteerTasks.set(task.id, task as VolunteerTask)
    );
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((user) => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      createdAt: new Date(),
      isVerified: false,
      roles: insertUser.roles || ["donor"],
      phone: insertUser.phone || null,
      address: insertUser.address || null,
      organizationName: insertUser.organizationName || null,
      vehicleType: insertUser.vehicleType || null,
      vehicleCapacity: insertUser.vehicleCapacity || null,
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(
    id: string,
    updates: Partial<User>
  ): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;

    const updated = { ...user, ...updates };
    this.users.set(id, updated);
    return updated;
  }

  // Donation methods
  async getDonation(id: string): Promise<Donation | undefined> {
    return this.donations.get(id);
  }

  async listDonations(filters?: {
    status?: string;
    tier?: number;
    donorId?: string;
  }): Promise<Donation[]> {
    let donations = Array.from(this.donations.values());

    if (filters?.status) {
      donations = donations.filter((d) => d.status === filters.status);
    }
    if (filters?.tier) {
      donations = donations.filter((d) => d.tier === filters.tier);
    }
    if (filters?.donorId) {
      donations = donations.filter((d) => d.donorId === filters.donorId);
    }

    return donations.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createDonation(insertDonation: InsertDonation): Promise<Donation> {
    const id = randomUUID();
    const donation: Donation = {
      ...insertDonation,
      id,
      tier: insertDonation.tier || 1,
      isVeg: insertDonation.isVeg ?? true,
      status: "available",
      claimedBy: null,
      claimedAt: null,
      assignedVolunteer: null,
      createdAt: new Date(),
      imageUrl: insertDonation.imageUrl || null,
      pickupLat: insertDonation.pickupLat || null,
      pickupLng: insertDonation.pickupLng || null,
      expiresAt: insertDonation.expiresAt || null,
      packagingStatus: insertDonation.packagingStatus || null,
    };
    this.donations.set(id, donation);
    return donation;
  }

  async updateDonation(
    id: string,
    updates: Partial<Donation>
  ): Promise<Donation | undefined> {
    const donation = this.donations.get(id);
    if (!donation) return undefined;

    const updated = { ...donation, ...updates };
    this.donations.set(id, updated);
    return updated;
  }

  async deleteDonation(id: string): Promise<boolean> {
    return this.donations.delete(id);
  }

  // Volunteer Task methods
  async getVolunteerTask(id: string): Promise<VolunteerTask | undefined> {
    return this.volunteerTasks.get(id);
  }

  async listVolunteerTasks(filters?: {
    status?: string;
    volunteerId?: string;
  }): Promise<VolunteerTask[]> {
    let tasks = Array.from(this.volunteerTasks.values());

    if (filters?.status) {
      tasks = tasks.filter((t) => t.status === filters.status);
    }
    if (filters?.volunteerId) {
      tasks = tasks.filter((t) => t.volunteerId === filters.volunteerId);
    }

    return tasks.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createVolunteerTask(
    insertTask: InsertVolunteerTask
  ): Promise<VolunteerTask> {
    const id = randomUUID();
    const task: VolunteerTask = {
      ...insertTask,
      id,
      volunteerId: null,
      status: "available",
      acceptedAt: null,
      pickedUpAt: null,
      deliveredAt: null,
      createdAt: new Date(),
      eta: insertTask.eta || null,
    };
    this.volunteerTasks.set(id, task);
    return task;
  }

  async updateVolunteerTask(
    id: string,
    updates: Partial<VolunteerTask>
  ): Promise<VolunteerTask | undefined> {
    const task = this.volunteerTasks.get(id);
    if (!task) return undefined;

    const updated = { ...task, ...updates };
    this.volunteerTasks.set(id, updated);
    return updated;
  }

  // OTP Record methods
  async getOtpRecord(id: string): Promise<OtpRecord | undefined> {
    return this.otpRecords.get(id);
  }

  async getOtpRecordByDonation(
    donationId: string
  ): Promise<OtpRecord | undefined> {
    return Array.from(this.otpRecords.values()).find(
      (record) => record.donationId === donationId && !record.isVerified
    );
  }

  async createOtpRecord(insertRecord: InsertOtpRecord): Promise<OtpRecord> {
    const id = randomUUID();
    const record: OtpRecord = {
      ...insertRecord,
      id,
      isVerified: false,
      verifiedAt: null,
      proofPhotoUrl: null,
      createdAt: new Date(),
      qrCode: insertRecord.qrCode || null,
    };
    this.otpRecords.set(id, record);
    return record;
  }

  async updateOtpRecord(
    id: string,
    updates: Partial<OtpRecord>
  ): Promise<OtpRecord | undefined> {
    const record = this.otpRecords.get(id);
    if (!record) return undefined;

    const updated = { ...record, ...updates };
    this.otpRecords.set(id, updated);
    return updated;
  }

  async verifyOtp(donationId: string, otp: string): Promise<boolean> {
    const record = await this.getOtpRecordByDonation(donationId);
    if (!record || record.otp !== otp) return false;

    // Check if expired
    if (new Date() > new Date(record.expiresAt)) return false;

    await this.updateOtpRecord(record.id, {
      isVerified: true,
      verifiedAt: new Date(),
    });

    return true;
  }

  // Impact Post methods
  async getImpactPost(id: string): Promise<ImpactPost | undefined> {
    return this.impactPosts.get(id);
  }

  async listImpactPosts(limit: number = 50): Promise<ImpactPost[]> {
    const posts = Array.from(this.impactPosts.values());
    return posts
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, limit);
  }

  async createImpactPost(insertPost: InsertImpactPost): Promise<ImpactPost> {
    const id = randomUUID();
    const post: ImpactPost = {
      ...insertPost,
      id,
      likes: 0,
      commentsCount: 0,
      createdAt: new Date(),
      imageUrl: insertPost.imageUrl || null,
      donationId: insertPost.donationId || null,
    };
    this.impactPosts.set(id, post);
    return post;
  }

  async updateImpactPost(
    id: string,
    updates: Partial<ImpactPost>
  ): Promise<ImpactPost | undefined> {
    const post = this.impactPosts.get(id);
    if (!post) return undefined;

    const updated = { ...post, ...updates };
    this.impactPosts.set(id, updated);
    return updated;
  }

  async likePost(id: string): Promise<boolean> {
    const post = this.impactPosts.get(id);
    if (!post) return false;

    await this.updateImpactPost(id, {
      likes: post.likes + 1,
    });

    return true;
  }
}

export const storage = new MemStorage();
