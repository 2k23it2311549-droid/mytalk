# Mini WhatsApp - Real-Time Chat Application

A production-ready real-time chat application built with React, Node.js, Socket.io, and MongoDB. This is an upgraded version of myTalk with enhanced features, better performance, and WhatsApp-like UI.

---

## 🌟 New Features (v2.0)

### Performance Optimization
- **Pagination**: Load only 20 messages initially
- **Lazy Loading**: Load older messages on scroll up
- **MongoDB Indexes**: Optimized queries for chatId, senderId, receiverId
- **Reduced Re-renders**: Proper Zustand usage with memoization

### Real-Time Improvements
- **Chat Rooms**: Socket.io rooms for efficient message broadcasting
- **Typing Indicator**: Real-time typing status
- **Online/Offline Tracking**: In-memory user status (no Redis)
- **Message Status**: sent → delivered → seen

### Message System
- Text messages
- File attachments (images/PDFs)
- Message status tracking
- Date separators in chat

### File Sharing
- Multer + Cloudinary integration
- Support for images and PDFs
- File preview in chat
- Download links for PDFs

### UI/UX Improvements
- WhatsApp-like design
- Message bubbles (sent/received)
- Message status indicators (✓, ✓✓)
- Typing indicator
- Online status badges
- Scroll to bottom button

### Authentication
- JWT-based authentication
- Google OAuth login (optional)
- OTP-based 2FA

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Cloudinary account (for file uploads)

### Installation

1. **Clone and install dependencies:**
```bash
# Backend
cd Backend
npm install

# Frontend
cd ../Frontend
npm install
```

2. **Configure environment variables:**

Copy `Backend/.env.example` to `Backend/.env` and fill in:
```env
PORT=5001
MONGODB_URI=your-mongodb-uri
JWT_SECRET=your-secret-key
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

3. **Start the development servers:**

```bash
# Terminal 1 - Backend
cd Backend
npm run dev

# Terminal 2 - Frontend
cd Frontend
npm run dev
```

4. **Open http://localhost:5173**

---

## 📁 Project Structure

```
Backend/
├── src/
│   ├── controllers/       # Business logic
│   │   ├── message.controllers.js
│   │   └── google.auth.controller.js
│   ├── lib/              # Utilities
│   │   ├── socket.js     # Socket.io handler
│   │   ├── upload.js     # Multer + Cloudinary
│   │   └── db.js         # MongoDB connection
│   ├── middlewears/      # Express middleware
│   ├── models/           # Mongoose schemas
│   │   ├── user.model.js
│   │   └── message.model.js
│   ├── routes/           # API routes
│   └── index.js          # Entry point

Frontend/
├── src/
│   ├── components/       # React components
│   ├── pages/            # Page components
│   ├── StoreValues/      # Zustand stores
│   └── lib/              # Utilities
```

---

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/google` - Google OAuth login
- `POST /api/auth/login` - Email/password login
- `POST /api/auth/signup` - User registration
- `GET /api/auth/check` - Check auth status

### Messages
- `GET /api/message/followers` - Get followed users
- `GET /api/message/alluser` - Search users
- `GET /api/message/get-message/:id` - Get messages (paginated)
- `POST /api/message/send-message/:id` - Send message
- `PUT /api/message/mark-seen` - Mark messages as seen

---

## 🛠️ Deployment

### Backend (Render)
1. Connect GitHub repository
2. Set environment variables:
   - `NODE_ENV=production`
   - `MONGODB_URI` (MongoDB Atlas)
   - `JWT_SECRET`
   - `CLOUDINARY_*` credentials
3. Build command: `npm run build` (or empty)
4. Start command: `npm start`

### Frontend (Vercel)
1. Import GitHub repository
2. Set environment variables:
   - `VITE_API_URL` = your-backend-url
3. Build command: `npm run build`
4. Output directory: `dist`

---

## 📦 Tech Stack

- **Frontend:** React, Vite, TailwindCSS, DaisyUI, Zustand
- **Backend:** Node.js, Express, Socket.io, MongoDB
- **File Storage:** Cloudinary
- **Authentication:** JWT, Google OAuth

---

## 📄 License

ISC
