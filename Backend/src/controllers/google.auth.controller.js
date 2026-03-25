import User from "../models/user.model.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

// Generate JWT token
const generateToken = (userId) => {
    return jwt.sign({ userId }, process.env.JWT_SECRET, {
        expiresIn: "7d",
    });
};

// Google OAuth login/signup
export const googleAuth = async (req, res) => {
    try {
        const { googleId, email, name, profilePicture } = req.body;

        if (!googleId || !email) {
            return res.status(400).json({
                message: "Google ID and email are required",
                success: false,
            });
        }

        // Check if user exists
        let user = await User.findOne({ 
            $or: [
                { googleId },
                { email: email.toLowerCase() }
            ]
        });

        if (!user) {
            // Create new user
            user = new User({
                googleId,
                email: email.toLowerCase(),
                name,
                profilePicture: profilePicture || "",
                password: null, // No password for OAuth users
                authProvider: 'google',
                isOnline: true,
            });

            await user.save();
        } else {
            // Update existing user with Google info if not already linked
            if (!user.googleId) {
                user.googleId = googleId;
                user.authProvider = 'google';
                if (profilePicture && !user.profilePicture) {
                    user.profilePicture = profilePicture;
                }
                await user.save();
            }
            
            // Update online status
            user.isOnline = true;
            user.lastSeen = new Date();
            await user.save();
        }

        // Generate token
        const token = generateToken(user._id);

        // Set cookie
        res.cookie("jwt", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });

        res.status(200).json({
            message: "Google auth successful",
            success: true,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                profilePicture: user.profilePicture,
                authProvider: user.authProvider,
            },
            token,
        });
    } catch (error) {
        console.error('Google auth error:', error);
        res.status(500).json({
            message: "Google authentication failed",
            error: error.message,
            success: false,
        });
    }
};

// Link Google account to existing user
export const linkGoogleAccount = async (req, res) => {
    try {
        const userId = req.user._id;
        const { googleId, email, profilePicture } = req.body;

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found",
                success: false,
            });
        }

        if (user.googleId) {
            return res.status(400).json({
                message: "Google account already linked",
                success: false,
            });
        }

        // Check if Google account is already linked to another user
        const existingUser = await User.findOne({ googleId });
        if (existingUser) {
            return res.status(400).json({
                message: "This Google account is already linked to another user",
                success: false,
            });
        }

        user.googleId = googleId;
        user.authProvider = 'google';
        if (profilePicture) {
            user.profilePicture = profilePicture;
        }

        await user.save();

        res.status(200).json({
            message: "Google account linked successfully",
            success: true,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                profilePicture: user.profilePicture,
                authProvider: user.authProvider,
            },
        });
    } catch (error) {
        console.error('Link Google account error:', error);
        res.status(500).json({
            message: "Failed to link Google account",
            error: error.message,
            success: false,
        });
    }
};

export default {
    googleAuth,
    linkGoogleAccount,
};