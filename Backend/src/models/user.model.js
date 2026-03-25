import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        index: true, // Index for fast lookups
    },
    name: {
        type: String,
        required: true,
        trim: true,
    },
    password: {
        type: String,
        required: false, // Not required for OAuth users
        default: null,
    },
    profilePicture: {
        type: String,
        default: "",
    },
    bio: {
        type: String,
        default: "Hey there! I am using myTalk.",
        trim: true,
        maxLength: 150,
    },
    // Google OAuth fields
    googleId: {
        type: String,
        default: null,
    },
    authProvider: {
        type: String,
        enum: ['local', 'google'],
        default: 'local',
    },
    // Online status tracking
    isOnline: {
        type: Boolean,
        default: false,
    },
    lastSeen: {
        type: Date,
        default: Date.now,
    },
}, { timestamps: true });

// Index for searching users by name
userSchema.index({ name: 'text' });

const User = mongoose.model('User', userSchema);

export default User;