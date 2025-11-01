import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const roleEnum = pgEnum("role", ["donor", "ngo", "volunteer", "admin"]);
export const tierEnum = pgEnum("tier", ["1", "2", "3"]);
export const donationStatusEnum = pgEnum("donation_status", ["available", "claimed", "in-transit", "delivered", "cancelled"]);
export const taskStatusEnum = pgEnum("task_status", ["available", "accepted", "picked-up", "delivered"]);
export const storageMethodEnum = pgEnum("storage_method", ["refrigerated", "room"]);

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  roles: text("roles").array().notNull().default(sql`ARRAY['donor']::text[]`),
  phone: text("phone"),
  address: text("address"),
  isVerified: boolean("is_verified").notNull().default(false),
  organizationName: text("organization_name"),
  vehicleType: text("vehicle_type"),
  vehicleCapacity: text("vehicle_capacity"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const donations = pgTable("donations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  donorId: varchar("donor_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  tier: integer("tier").notNull().default(1),
  quantity: text("quantity").notNull(),
  isVeg: boolean("is_veg").notNull().default(true),
  timeCooked: text("time_cooked").notNull(),
  storageMethod: varchar("storage_method").notNull(),
  packagingStatus: text("packaging_status"),
  pickupWindow: text("pickup_window").notNull(),
  pickupAddress: text("pickup_address").notNull(),
  pickupLat: text("pickup_lat"),
  pickupLng: text("pickup_lng"),
  status: varchar("status").notNull().default("available"),
  imageUrl: text("image_url"),
  claimedBy: varchar("claimed_by").references(() => users.id),
  claimedAt: timestamp("claimed_at"),
  assignedVolunteer: varchar("assigned_volunteer").references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  expiresAt: timestamp("expires_at"),
});

export const volunteerTasks = pgTable("volunteer_tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  donationId: varchar("donation_id").notNull().references(() => donations.id),
  volunteerId: varchar("volunteer_id").references(() => users.id),
  pickupAddress: text("pickup_address").notNull(),
  dropoffAddress: text("dropoff_address").notNull(),
  distance: text("distance").notNull(),
  eta: text("eta"),
  status: varchar("status").notNull().default("available"),
  acceptedAt: timestamp("accepted_at"),
  pickedUpAt: timestamp("picked_up_at"),
  deliveredAt: timestamp("delivered_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const otpRecords = pgTable("otp_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  donationId: varchar("donation_id").notNull().references(() => donations.id),
  otp: text("otp").notNull(),
  qrCode: text("qr_code"),
  isVerified: boolean("is_verified").notNull().default(false),
  verifiedAt: timestamp("verified_at"),
  proofPhotoUrl: text("proof_photo_url"),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const impactPosts = pgTable("impact_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  authorId: varchar("author_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  imageUrl: text("image_url"),
  donationId: varchar("donation_id").references(() => donations.id),
  likes: integer("likes").notNull().default(0),
  commentsCount: integer("comments_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertDonationSchema = createInsertSchema(donations).omit({
  id: true,
  createdAt: true,
  claimedBy: true,
  claimedAt: true,
  assignedVolunteer: true,
});

export const insertVolunteerTaskSchema = createInsertSchema(volunteerTasks).omit({
  id: true,
  createdAt: true,
  volunteerId: true,
  acceptedAt: true,
  pickedUpAt: true,
  deliveredAt: true,
});

export const insertOtpRecordSchema = createInsertSchema(otpRecords).omit({
  id: true,
  createdAt: true,
  isVerified: true,
  verifiedAt: true,
});

export const insertImpactPostSchema = createInsertSchema(impactPosts).omit({
  id: true,
  createdAt: true,
  likes: true,
  commentsCount: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertDonation = z.infer<typeof insertDonationSchema>;
export type Donation = typeof donations.$inferSelect;

export type InsertVolunteerTask = z.infer<typeof insertVolunteerTaskSchema>;
export type VolunteerTask = typeof volunteerTasks.$inferSelect;

export type InsertOtpRecord = z.infer<typeof insertOtpRecordSchema>;
export type OtpRecord = typeof otpRecords.$inferSelect;

export type InsertImpactPost = z.infer<typeof insertImpactPostSchema>;
export type ImpactPost = typeof impactPosts.$inferSelect;
