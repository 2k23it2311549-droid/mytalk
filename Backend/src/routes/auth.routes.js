import express from "express";
import dotenv from "dotenv";
dotenv.config();
import { protectRoute } from "../middlewears/auth.middlewear.js";
import { createAuthModule } from "authbackendpackage";
import userModel from "../models/user.model.js";
import cloudinary from "../lib/cloudinary.js";
import { googleAuth, linkGoogleAccount } from "../controllers/google.auth.controller.js";

const router = express.Router();

// Create auth module instance
const auth = createAuthModule({
    userModel,
    cloudinaryInstance: cloudinary,
    jwtSecret: process.env.JWT_SECRET,
    env: process.env.NODE_ENV,
});

// Attach all routes from auth module
router.post("/send-otp", auth.sendOtp);
router.post("/verify-otp", auth.verifyOTP);
router.post("/signup", auth.signup);
router.post("/login", auth.login);
router.post("/logout", auth.logout);
router.put("/update-profile", protectRoute, auth.updateProfile);
router.get("/check", protectRoute, auth.checkAuth);
router.post("/forgot-password", auth.forgotPassword);

// Google OAuth routes
router.post("/google", googleAuth);
router.post("/google/link", protectRoute, linkGoogleAccount);

export default router;
