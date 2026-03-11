import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// --- Users Table ---
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().$type<"student" | "admin" | "staff">(),
  department: text("department"), // for staff only
  createdAt: timestamp("created_at").defaultNow(),
});

// --- Complaints Table ---
export const complaints = pgTable("complaints", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(), // Academics, Facilities, Hostel, Faculty, Other
  department: text("department").notNull(),
  status: text("status").notNull().default("Pending"), // Pending, In Review, Resolved, Rejected
  createdAt: timestamp("created_at").defaultNow(),
});

// --- Responses Table ---
export const responses = pgTable("responses", {
  id: serial("id").primaryKey(),
  complaintId: integer("complaint_id").notNull(),
  staffId: integer("staff_id").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// --- Feedback Table ---
export const feedback = pgTable("feedback", {
  id: serial("id").primaryKey(),
  complaintId: integer("complaint_id").notNull().unique(),
  rating: integer("rating").notNull(), // 1 to 5
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

// --- Schemas ---
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertComplaintSchema = createInsertSchema(complaints).omit({ id: true, studentId: true, status: true, createdAt: true });
export const insertResponseSchema = createInsertSchema(responses).omit({ id: true, staffId: true, complaintId: true, createdAt: true });
export const insertFeedbackSchema = createInsertSchema(feedback).omit({ id: true, complaintId: true, createdAt: true });

// --- API Contracts ---
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Complaint = typeof complaints.$inferSelect;
export type InsertComplaint = z.infer<typeof insertComplaintSchema>;
export type Response = typeof responses.$inferSelect;
export type InsertResponse = z.infer<typeof insertResponseSchema>;
export type Feedback = typeof feedback.$inferSelect;
export type InsertFeedback = z.infer<typeof insertFeedbackSchema>;
