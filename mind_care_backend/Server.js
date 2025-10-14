import express from "express";
import mongoose from "mongoose";
import passport from "passport";
import session from "express-session";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

import authRoutes from "./routes/authRoutes.js";
import "./config/Passport.js";
import { User } from "./models/user.js";

const app = express();

// Middleware - Allow all origins for development
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Credentials', 'true');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies
app.use(cookieParser());
app.use(session({ 
  secret: process.env.SESSION_SECRET || "secret", 
  resave: false, 
  saveUninitialized: true,
  cookie: { maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));
app.use(passport.initialize());
app.use(passport.session());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    // Create demo users after successful DB connection
    User.createDemoUsers();
  })
  .catch(err => {
    console.error("MongoDB connection error:", err);
  });

// Routes
app.use("/auth", authRoutes);

// Health check route
app.get("/", (req, res) => {
  res.json({ 
    message: "Mind Care Backend API is running!",
    timestamp: new Date().toISOString(),
    cors: "enabled for ports 8080 and 8081"
  });
});

// Test endpoint for login debugging
app.get("/test", (req, res) => {
  res.json({ 
    message: "Backend is accessible",
    cors: req.headers.origin || "no-origin-header"
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Something went wrong!" });
});

// 404 handler - must be last
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
