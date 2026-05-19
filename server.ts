import express from "express";
import path from "path";
import mongoose from "mongoose";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createServer as createViteServer } from "vite";
import { Mechanic } from "./backend/models/Mechanic.ts";
import { ServiceRecord } from "./backend/models/ServiceRecord.ts";

const JWT_SECRET = process.env.JWT_SECRET || "workshop-secret-key";
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/carWorkshopDB";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // Connect to MongoDB
  mongoose.connect(MONGODB_URI)
    .then(() => console.log("Connected to MongoDB"))
    .catch(err => {
      console.error("MongoDB connection error:", err);
      console.log("Note: If running in AI Studio, you may need a remote MongoDB instance if local service is unavailable.");
    });

  // --- API Routes ---

  // Health check for DB status
  app.get("/api/status", async (req, res) => {
    const dbStatus = mongoose.connection.readyState === 1 ? "Connected" : "Disconnected";
    res.json({ 
      status: "Server is Running", 
      database: dbStatus,
      mongodb_uri: MONGODB_URI.includes('localhost') ? 'Using Localhost (May not work in cloud environment)' : 'Using Remote DB'
    });
  });

  // Auth: Register
  app.post("/api/mechanics/register", async (req, res) => {
    try {
      const { name, email, password, workshopBranch } = req.body;
      const hashedPassword = await bcrypt.hash(password, 10);
      const mechanic = new Mechanic({ name, email, password: hashedPassword, workshopBranch });
      await mechanic.save();
      res.status(201).json({ message: "Mechanic registered successfully" });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Auth: Login
  app.post("/api/mechanics/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      const mechanic = await Mechanic.findOne({ email });
      if (!mechanic || !(await bcrypt.compare(password, mechanic.password))) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      const token = jwt.sign({ id: mechanic._id }, JWT_SECRET, { expiresIn: "1d" });
      res.json({ token, mechanicId: mechanic._id, name: mechanic.name });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Get My Dashboard with Search
  app.get("/api/my-dashboard", async (req, res) => {
    try {
      const { mechanicId, search } = req.query;
      if (!mechanicId) return res.status(400).json({ error: "mechanicId is required" });

      let query: any = { mechanicId };
      if (search) {
        query.carNumber = { $regex: search as string, $options: "i" };
      }

      const records = await ServiceRecord.find(query).sort({ createdAt: -1 });
      res.json(records);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Add Service Record
  app.post("/api/services/add", async (req, res) => {
    try {
      const record = new ServiceRecord(req.body);
      await record.save();
      res.status(201).json(record);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
