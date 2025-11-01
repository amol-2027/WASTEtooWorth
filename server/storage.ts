import { 
  type User, type InsertUser,
  type Donation, type InsertDonation,
  type VolunteerTask, type InsertVolunteerTask,
  type OtpRecord, type InsertOtpRecord,
  type ImpactPost, type InsertImpactPost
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
  updateDonation(id: string, updates: Partial<Donation>): Promise<Donation | undefined>;
  deleteDonation(id: string): Promise<boolean>;
  
  // Volunteer Tasks
  getVolunteerTask(id: string): Promise<VolunteerTask | undefined>;
  listVolunteerTasks(filters?: {
    status?: string;
    volunteerId?: string;
  }): Promise<VolunteerTask[]>;
  createVolunteerTask(task: InsertVolunteerTask): Promise<VolunteerTask>;
  updateVolunteerTask(id: string, updates: Partial<VolunteerTask>): Promise<VolunteerTask | undefined>;
  
  // OTP Records
  getOtpRecord(id: string): Promise<OtpRecord | undefined>;
  getOtpRecordByDonation(donationId: string): Promise<OtpRecord | undefined>;
  createOtpRecord(record: InsertOtpRecord): Promise<OtpRecord>;
  updateOtpRecord(id: string, updates: Partial<OtpRecord>): Promise<OtpRecord | undefined>;
  verifyOtp(donationId: string, otp: string): Promise<boolean>;
  
  // Impact Posts
  getImpactPost(id: string): Promise<ImpactPost | undefined>;
  listImpactPosts(limit?: number): Promise<ImpactPost[]>;
  createImpactPost(post: InsertImpactPost): Promise<ImpactPost>;
  updateImpactPost(id: string, updates: Partial<ImpactPost>): Promise<ImpactPost | undefined>;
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
    ];
    
    demoUsers.forEach(user => this.users.set(user.id, user as User));
    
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
    ];
    
    demoDonations.forEach(donation => this.donations.set(donation.id, donation as Donation));
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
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
  
  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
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
      donations = donations.filter(d => d.status === filters.status);
    }
    if (filters?.tier) {
      donations = donations.filter(d => d.tier === filters.tier);
    }
    if (filters?.donorId) {
      donations = donations.filter(d => d.donorId === filters.donorId);
    }
    
    return donations.sort((a, b) => 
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

  async updateDonation(id: string, updates: Partial<Donation>): Promise<Donation | undefined> {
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
      tasks = tasks.filter(t => t.status === filters.status);
    }
    if (filters?.volunteerId) {
      tasks = tasks.filter(t => t.volunteerId === filters.volunteerId);
    }
    
    return tasks.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createVolunteerTask(insertTask: InsertVolunteerTask): Promise<VolunteerTask> {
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

  async updateVolunteerTask(id: string, updates: Partial<VolunteerTask>): Promise<VolunteerTask | undefined> {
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

  async getOtpRecordByDonation(donationId: string): Promise<OtpRecord | undefined> {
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

  async updateOtpRecord(id: string, updates: Partial<OtpRecord>): Promise<OtpRecord | undefined> {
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
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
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

  async updateImpactPost(id: string, updates: Partial<ImpactPost>): Promise<ImpactPost | undefined> {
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
