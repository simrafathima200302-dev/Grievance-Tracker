import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import {
  users, complaints, responses, feedback,
  type User, type InsertUser,
  type Complaint, type InsertComplaint,
  type Response as ResponseModel, type InsertResponse,
  type Feedback, type InsertFeedback
} from "@shared/schema";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Complaints
  getComplaints(): Promise<(Complaint & { user?: Omit<User, "password"> })[]>;
  getComplaint(id: number): Promise<(Complaint & { user?: Omit<User, "password"> }) | undefined>;
  createComplaint(complaint: InsertComplaint): Promise<Complaint>;
  updateComplaintStatus(id: number, status: string): Promise<Complaint | undefined>;
  assignComplaint(id: number, department: string): Promise<Complaint | undefined>;

  // Responses
  getResponses(complaintId: number): Promise<(ResponseModel & { staff?: Omit<User, "password"> })[]>;
  createResponse(response: InsertResponse): Promise<ResponseModel>;

  // Feedback
  getFeedback(complaintId: number): Promise<Feedback | undefined>;
  createFeedback(fb: InsertFeedback): Promise<Feedback>;
  
  // Analytics
  getAnalyticsStats(): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getComplaints(): Promise<(Complaint & { user?: Omit<User, "password"> })[]> {
    const results = await db.select().from(complaints).orderBy(desc(complaints.createdAt));
    
    // In a real app we'd use a join, but for simplicity we'll fetch users manually or leave them out if not strictly needed
    // Let's do a join
    const complaintsWithUsers = await db.select({
      complaint: complaints,
      user: users
    })
    .from(complaints)
    .leftJoin(users, eq(complaints.studentId, users.id))
    .orderBy(desc(complaints.createdAt));
    
    return complaintsWithUsers.map(({ complaint, user }) => ({
      ...complaint,
      user: user ? {
        id: user.id, name: user.name, email: user.email, role: user.role, department: user.department, createdAt: user.createdAt
      } : undefined
    }));
  }

  async getComplaint(id: number): Promise<(Complaint & { user?: Omit<User, "password"> }) | undefined> {
    const [result] = await db.select({
      complaint: complaints,
      user: users
    })
    .from(complaints)
    .leftJoin(users, eq(complaints.studentId, users.id))
    .where(eq(complaints.id, id));

    if (!result) return undefined;
    
    return {
      ...result.complaint,
      user: result.user ? {
        id: result.user.id, name: result.user.name, email: result.user.email, role: result.user.role, department: result.user.department, createdAt: result.user.createdAt
      } : undefined
    };
  }

  async createComplaint(complaint: InsertComplaint): Promise<Complaint> {
    const [newComplaint] = await db.insert(complaints).values({ ...complaint, status: "Pending" }).returning();
    return newComplaint;
  }

  async updateComplaintStatus(id: number, status: string): Promise<Complaint | undefined> {
    const [updated] = await db.update(complaints)
      .set({ status })
      .where(eq(complaints.id, id))
      .returning();
    return updated;
  }

  async assignComplaint(id: number, department: string): Promise<Complaint | undefined> {
    const [updated] = await db.update(complaints)
      .set({ department })
      .where(eq(complaints.id, id))
      .returning();
    return updated;
  }

  async getResponses(complaintId: number): Promise<(ResponseModel & { staff?: Omit<User, "password"> })[]> {
    const results = await db.select({
      response: responses,
      staff: users
    })
    .from(responses)
    .leftJoin(users, eq(responses.staffId, users.id))
    .where(eq(responses.complaintId, complaintId))
    .orderBy(desc(responses.createdAt));

    return results.map(({ response, staff }) => ({
      ...response,
      staff: staff ? {
        id: staff.id, name: staff.name, email: staff.email, role: staff.role, department: staff.department, createdAt: staff.createdAt
      } : undefined
    }));
  }

  async createResponse(response: InsertResponse): Promise<ResponseModel> {
    const [newResponse] = await db.insert(responses).values(response).returning();
    return newResponse;
  }

  async getFeedback(complaintId: number): Promise<Feedback | undefined> {
    const [result] = await db.select().from(feedback).where(eq(feedback.complaintId, complaintId));
    return result;
  }

  async createFeedback(fb: InsertFeedback): Promise<Feedback> {
    const [newFeedback] = await db.insert(feedback).values(fb).returning();
    return newFeedback;
  }
  
  async getAnalyticsStats(): Promise<any> {
    const allComplaints = await db.select().from(complaints);
    
    const byDepartment = allComplaints.reduce((acc, c) => {
      acc[c.department] = (acc[c.department] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const byStatus = allComplaints.reduce((acc, c) => {
      acc[c.status] = (acc[c.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      total: allComplaints.length,
      byDepartment,
      byStatus
    };
  }
}

export const storage = new DatabaseStorage();