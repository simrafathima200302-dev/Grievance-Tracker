import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

// JWT Secret - should be in env in production
const JWT_SECRET = process.env.JWT_SECRET || "super_secret_jwt_key_for_dev";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Middleware to verify JWT token
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message: "No token provided" });

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.status(403).json({ message: "Invalid token" });
      req.user = user;
      next();
    });
  };

  // Auth Routes
  app.post(api.auth.register.path, async (req, res) => {
    try {
      const input = api.auth.register.input.parse(req.body);
      const existingUser = await storage.getUserByEmail(input.email);
      
      if (existingUser) {
        return res.status(400).json({ message: "Email already in use", field: "email" });
      }

      const hashedPassword = await bcrypt.hash(input.password, 10);
      const newUser = await storage.createUser({ ...input, password: hashedPassword });
      
      const token = jwt.sign({ id: newUser.id, role: newUser.role, department: newUser.department }, JWT_SECRET, { expiresIn: '24h' });
      
      const { password, ...userWithoutPassword } = newUser;
      res.status(201).json({ user: userWithoutPassword, token });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.auth.login.path, async (req, res) => {
    try {
      const input = api.auth.login.input.parse(req.body);
      const user = await storage.getUserByEmail(input.email);
      
      if (!user) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      const isMatch = await bcrypt.compare(input.password, user.password);
      if (!isMatch) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      const token = jwt.sign({ id: user.id, role: user.role, department: user.department }, JWT_SECRET, { expiresIn: '24h' });
      
      const { password, ...userWithoutPassword } = user;
      res.status(200).json({ user: userWithoutPassword, token });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.auth.me.path, authenticateToken, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Complaints Routes
  app.get(api.complaints.list.path, authenticateToken, async (req: any, res) => {
    try {
      let complaints = await storage.getComplaints();
      
      // Filter based on role
      if (req.user.role === 'student') {
        complaints = complaints.filter(c => c.studentId === req.user.id);
      } else if (req.user.role === 'staff') {
        complaints = complaints.filter(c => c.department === req.user.department);
      }
      // Admin sees all
      
      res.json(complaints);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.complaints.get.path, authenticateToken, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const complaint = await storage.getComplaint(id);
      
      if (!complaint) {
        return res.status(404).json({ message: "Complaint not found" });
      }

      // Check permissions
      if (req.user.role === 'student' && complaint.studentId !== req.user.id) {
        return res.status(403).json({ message: "Access denied" });
      }
      if (req.user.role === 'staff' && complaint.department !== req.user.department) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      res.json(complaint);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.complaints.create.path, authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'student') {
        return res.status(403).json({ message: "Only students can create complaints" });
      }

      const input = api.complaints.create.input.parse(req.body);
      const complaint = await storage.createComplaint({
        ...input,
        studentId: req.user.id
      });
      res.status(201).json(complaint);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch(api.complaints.updateStatus.path, authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role === 'student') {
        return res.status(403).json({ message: "Students cannot update status" });
      }

      const id = parseInt(req.params.id);
      const input = api.complaints.updateStatus.input.parse(req.body);
      
      const existing = await storage.getComplaint(id);
      if (!existing) return res.status(404).json({ message: "Complaint not found" });

      if (req.user.role === 'staff' && existing.department !== req.user.department) {
         return res.status(403).json({ message: "Access denied to update this complaint" });
      }

      const updated = await storage.updateComplaintStatus(id, input.status);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch(api.complaints.assign.path, authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'admin') {
        return res.status(403).json({ message: "Only admins can reassign complaints" });
      }

      const id = parseInt(req.params.id);
      const input = api.complaints.assign.input.parse(req.body);
      
      const updated = await storage.assignComplaint(id, input.department);
      if (!updated) return res.status(404).json({ message: "Complaint not found" });
      
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Responses Routes
  app.get(api.responses.list.path, authenticateToken, async (req: any, res) => {
    try {
      const complaintId = parseInt(req.params.complaintId);
      const responses = await storage.getResponses(complaintId);
      res.json(responses);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.responses.create.path, authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'staff' && req.user.role !== 'admin') {
        return res.status(403).json({ message: "Only staff or admins can reply" });
      }

      const complaintId = parseInt(req.params.complaintId);
      const input = api.responses.create.input.parse(req.body);
      
      const response = await storage.createResponse({
        ...input,
        complaintId,
        staffId: req.user.id
      });
      res.status(201).json(response);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Feedback Routes
  app.get(api.feedback.get.path, authenticateToken, async (req: any, res) => {
    try {
      const complaintId = parseInt(req.params.complaintId);
      const feedback = await storage.getFeedback(complaintId);
      res.json(feedback || null);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.feedback.create.path, authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'student') {
        return res.status(403).json({ message: "Only students can provide feedback" });
      }

      const complaintId = parseInt(req.params.complaintId);
      
      // Ensure complaint is resolved before feedback
      const complaint = await storage.getComplaint(complaintId);
      if (!complaint) return res.status(404).json({ message: "Complaint not found" });
      if (complaint.status !== "Resolved") return res.status(400).json({ message: "Can only provide feedback on resolved complaints" });
      if (complaint.studentId !== req.user.id) return res.status(403).json({ message: "Access denied" });

      const existingFeedback = await storage.getFeedback(complaintId);
      if (existingFeedback) return res.status(400).json({ message: "Feedback already provided" });

      const input = api.feedback.create.input.parse(req.body);
      const feedback = await storage.createFeedback({
        ...input,
        complaintId
      });
      res.status(201).json(feedback);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });
  
  // Analytics
  app.get(api.analytics.stats.path, authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'admin') {
        return res.status(403).json({ message: "Only admins can view stats" });
      }

      const stats = await storage.getAnalyticsStats();
      res.json(stats);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Seed DB on startup if empty
  seedDatabase().catch(console.error);

  return httpServer;
}

async function seedDatabase() {
  const admin = await storage.getUserByEmail("admin@example.com");
  if (!admin) {
    console.log("Seeding database with initial users and data...");
    const adminPassword = await bcrypt.hash("admin123", 10);
    const staffPassword = await bcrypt.hash("staff123", 10);
    const studentPassword = await bcrypt.hash("student123", 10);

    // Admin
    await storage.createUser({
      name: "System Admin",
      email: "admin@example.com",
      password: adminPassword,
      role: "admin",
    });

    // Staff
    const staff = await storage.createUser({
      name: "Academics Staff",
      email: "staff@example.com",
      password: staffPassword,
      role: "staff",
      department: "Academics"
    });

    // Student
    const student = await storage.createUser({
      name: "John Doe",
      email: "student@example.com",
      password: studentPassword,
      role: "student",
    });

    // Seed a couple complaints
    const c1 = await storage.createComplaint({
      title: "Course material not uploaded",
      description: "The slides for CS101 have not been uploaded to the portal yet.",
      category: "Academics",
      department: "Academics",
      studentId: student.id,
    });

    const c2 = await storage.createComplaint({
      title: "Water filter broken",
      description: "The water filter on the 2nd floor is broken and leaking.",
      category: "Facilities",
      department: "Facilities",
      studentId: student.id,
    });

    // Resolve one
    await storage.updateComplaintStatus(c1.id, "Resolved");
    
    // Add a response
    await storage.createResponse({
      complaintId: c1.id,
      staffId: staff.id,
      message: "The slides have been uploaded now. Sorry for the delay."
    });

    // Add feedback
    await storage.createFeedback({
      complaintId: c1.id,
      rating: 4,
      comment: "Thanks for the quick resolution."
    });
  }
}
