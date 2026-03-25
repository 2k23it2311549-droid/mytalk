import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const connect = async () => {
  try {
    // Use MONGODB_URI for production, fallback to MONGODB_URL for legacy
    const mongoUri = process.env.MONGODB_URI || process.env.MONGODB_URL;
    
    if (!mongoUri) {
      console.error("❌ MongoDB URI not configured. Please set MONGODB_URI in .env");
      return;
    }
    
    await mongoose.connect(mongoUri);
    console.log("✅ Connected to MongoDB");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
    throw error;
  }
};

export default connect;