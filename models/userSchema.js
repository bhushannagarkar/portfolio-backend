import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";

const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: [true, "Name Required!"],
  },
  email: {
    type: String,
    required: [true, "Email Required!"],
  },
  phone: {
    type: String,
    required: [true, "Phone Required!"],
  },
  aboutMe: {
    type: String,
    required: [true, "About Me Section Is Required!"],
  },
  password: {
    type: String,
    required: [true, "Password Required!"],
    minLength: [8, "Password Must Contain At Least 8 Characters!"],
    select: false
  },
  avatar: {
    public_id: {
      type: String,
      required: true,
    },
    url: {
      type: String,
      required: true,
    },
  },
  resume: {
    public_id: {
      type: String,
      required: true,
    },
    url: {
      type: String,
      required: true,
    },
  },
  portfolioURL: {
    type: String,
    required: [true, "Portfolio URL Required!"],
  },
  githubURL: {
    type: String,
  },
  instagramURL: {
    type: String,
  },
  twitterURL: {
    type: String,
  },
  linkedInURL: {
    type: String,
  },
  facebookURL: {
    type: String,
  },
  resetPasswordOTP: String,
  resetPasswordOTPExpire: Date,
});

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    next();
  }
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Method to generate JWT token
userSchema.methods.generateJsonWebToken = function () {
  if (!process.env.TOKEN_SECRET || !process.env.TOKEN_EXPIRE) {
    throw new Error("TOKEN_SECRET or TOKEN_EXPIRE is not defined in the environment variables");
  }

  return jwt.sign(
    { id: this._id },
    process.env.TOKEN_SECRET,
    {
      expiresIn: process.env.TOKEN_EXPIRE,
    }
  );
};

// Generating Reset Password OTP
userSchema.methods.generateResetPasswordOTP = function () {
  // Generate a 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  
  // Store hashed OTP in the database for security
  this.resetPasswordOTP = crypto
    .createHash("sha256")
    .update(otp)
    .digest("hex");

  // Set OTP expiry (15 minutes)
  this.resetPasswordOTPExpire = Date.now() + 15 * 60 * 1000;

  return otp;
};

export const User = mongoose.model("User", userSchema);