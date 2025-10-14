// models/User.js
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
  googleId: { type: String },
  email: { type: String, required: true, unique: true },
  password: { type: String },
  name: { type: String, required: true },
  role: { type: String, enum: ["student", "counselor", "admin"], default: "student" },
  isEmailVerified: { type: Boolean, default: false },
  profilePicture: { type: String },
  createdAt: { type: Date, default: Date.now },
  lastLogin: { type: Date },
});

// Password hashing middleware
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Password comparison method
userSchema.methods.comparePassword = async function(candidatePassword) {
  if (!this.password) return false;
  return await bcrypt.compare(candidatePassword, this.password);
};

// Create demo users if they don't exist
userSchema.statics.createDemoUsers = async function() {
  const demoUsers = [
    {
      email: 'student@mindbuddy.com',
      password: 'student123',
      name: 'Demo Student',
      role: 'student',
      isEmailVerified: true
    },
    {
      email: 'counselor@mindbuddy.com',
      password: 'counselor123',
      name: 'Demo Counselor',
      role: 'counselor',
      isEmailVerified: true
    },
    {
      email: 'admin@mindbuddy.com',
      password: 'admin123',
      name: 'Demo Admin',
      role: 'admin',
      isEmailVerified: true
    }
  ];

  for (const userData of demoUsers) {
    const existingUser = await this.findOne({ email: userData.email });
    if (!existingUser) {
      await this.create(userData);
      console.log(`Demo user created: ${userData.email}`);
    }
  }
};

export const User = mongoose.model("User", userSchema);
