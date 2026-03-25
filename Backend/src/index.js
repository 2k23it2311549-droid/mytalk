import express from "express";
import authRoutes from "./routes/auth.routes.js";
import followerRoutes from "./routes/follower.routes.js";
import messageRoutes from "./routes/message.routes.js";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import connect from "./lib/db.js";
import path from "path";
import { app, server } from "./lib/socket.js";

dotenv.config();

const PORT = process.env.PORT || 5001;
const __dirname = path.resolve();

// Get client URL from environment
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));
app.use(cookieParser());

// CORS configuration for production and development
app.use(
    cors({
        origin: process.env.NODE_ENV === "production" 
            ? process.env.CLIENT_URL 
            : CLIENT_URL,
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    })
);

// Handle preflight requests
app.options('/{*splat}', cors());

// Middleware to catch malformed or invalid paths
app.use((req, res, next) => {
    try { 
        decodeURIComponent(req.path); 
    }
    catch (err) {
        console.error("❌ Malformed path (decode failed):", req.url);
        return res.status(400).send("Malformed URL");
    }
    next();
});

app.use((req, res, next) => {
    const invalidPattern = /\/:[^\w]/;
    if (invalidPattern.test(req.path)) {
        console.error("❌ Blocked malformed route pattern:", req.path);
        return res.status(400).send("Malformed route pattern");
    }
    next();
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ 
        status: 'ok', 
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
    });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/follower", followerRoutes);
app.use("/api/message", messageRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    
    if (err.name === 'MulterError') {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ 
                message: 'File too large. Maximum size is 10MB.',
                success: false 
            });
        }
        return res.status(400).json({ 
            message: err.message, 
            success: false 
        });
    }
    
    res.status(err.status || 500).json({
        message: err.message || 'Internal server error',
        success: false,
    });
});

// Serve static files in production
if (process.env.NODE_ENV === "production") {
    app.use(express.static(path.join(__dirname, "../Frontend/dist")));

    app.get('/*splat', (req, res) => {
        res.sendFile(path.join(__dirname, "../Frontend/dist/index.html"));
    });
}

// 404 handler (must be AFTER static file serving)
app.use((req, res) => {
    res.status(404).json({ 
        message: 'Route not found', 
        success: false 
    });
});

// Log environment (without sensitive data)
console.log("🚀 Environment:", process.env.NODE_ENV || "development");
console.log("🔗 Client URL:", CLIENT_URL);
console.log("📦 Port:", PORT);

// Start server
server.listen(PORT, () => {
    connect();
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || "development"}`);
});

export default app;
