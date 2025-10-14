import express from "express";
import passport from "passport";
import jwt from "jsonwebtoken";
import { requireAuth } from "../middleware/authMiddleware.js";
import { User } from "../models/user.js";

const router = express.Router();

// Traditional email/password login
router.post("/login", async (req, res) => {
  console.log('Login attempt:', { 
    email: req.body.email, 
    role: req.body.role,
    origin: req.headers.origin 
  });
  
  try {
    const { email, password, role } = req.body;

    // Validate input
    if (!email || !password || !role) {
      console.log('Missing fields:', { email: !!email, password: !!password, role: !!role });
      return res.status(400).json({ 
        message: "Email, password, and role are required" 
      });
    }

    // Find user by email and role
    const user = await User.findOne({ email, role });
    console.log('User lookup result:', user ? 'Found' : 'Not found');
    
    if (!user) {
      return res.status(401).json({ 
        message: "Invalid credentials or role mismatch" 
      });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    console.log('Password validation:', isPasswordValid ? 'Valid' : 'Invalid');
    
    if (!isPasswordValid) {
      return res.status(401).json({ 
        message: "Invalid credentials" 
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user._id, 
        role: user.role, 
        name: user.name,
        email: user.email 
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Set httpOnly cookie
    res.cookie("token", token, { 
      httpOnly: true, 
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    console.log('Login successful for:', user.email);

    // Send response
    res.json({ 
      message: "Login successful",
      user: { 
        name: user.name, 
        role: user.role, 
        email: user.email,
        token: token
      } 
    });

  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ 
      message: "Internal server error" 
    });
  }
});

// Logout route
router.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out successfully" });
});

// Register route (for demo purposes)
router.post("/register", async (req, res) => {
  try {
    const { email, password, name, role = "student" } = req.body;

    // Validate input
    if (!email || !password || !name) {
      return res.status(400).json({ 
        message: "Email, password, and name are required" 
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ 
        message: "User already exists with this email" 
      });
    }

    // Create new user
    const user = new User({
      email,
      password,
      name,
      role,
      isEmailVerified: true // For demo purposes
    });

    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user._id, 
        role: user.role, 
        name: user.name,
        email: user.email 
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Set httpOnly cookie
    res.cookie("token", token, { 
      httpOnly: true, 
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.status(201).json({ 
      message: "User registered successfully",
      user: { 
        name: user.name, 
        role: user.role, 
        email: user.email,
        token: token
      } 
    });

  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ 
      message: "Internal server error" 
    });
  }
});

// Google OAuth login
router.get("/google", (req, res, next) => {
  const role = req.query.role || "student"; // default role if not provided
  // Store role in session temporarily
  // Pass role in OAuth 'state' parameter (Google returns it back safely)
  passport.authenticate("google", {
    scope: ["profile", "email"],
    state: JSON.stringify({ role }),
  })(req, res, next);
});

router.get(
  "/google/callback",
  (req, res, next) => {
    passport.authenticate(
      "google",
      { session: false }, // if you use JWT
      (err, user, info) => {
        if (err) {
          console.error("Passport error:", err);
          return res.redirect(`http://localhost:8080/login?error=internal`);
        }
        if (!user) {
          // This is the role mismatch case
          const message = info?.message || "Authentication failed";
          return res.redirect(
            `http://localhost:8080/login?error=${encodeURIComponent(message)}`
          );
        }

        // User authenticated, generate JWT
        const token = jwt.sign(
          { id: user._id, role: user.role,name: user.name },
          process.env.JWT_SECRET,
          { expiresIn: "7d" }
        );

        res.cookie("token", token, { httpOnly: true, sameSite: "lax" });

        // Redirect to frontend with user data in URL params
        const redirectUrl = `http://localhost:8080/login?name=${encodeURIComponent(user.name)}&role=${user.role}&token=${token}`;
        res.redirect(redirectUrl);
      }
    )(req, res, next);
  }
);

router.get('/me', requireAuth(), (req, res) => {
  res.json({ user: req.user });
});




// Protected Routes
router.get("/student/dashboard", requireAuth(["student"]), (req, res) => {
  res.json({ message: "Welcome Student!", user: req.user });
});

router.get("/counselor/dashboard", requireAuth(["counselor"]), (req, res) => {
  res.json({ message: "Welcome Counselor!", user: req.user });
});

router.get("/admin/dashboard", requireAuth(["admin"]), (req, res) => {
  res.json({ message: "Welcome Admin!", user: req.user });
});

export default router;
