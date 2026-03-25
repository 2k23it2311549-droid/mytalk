import express from 'express';
import { protectRoute } from '../middlewears/auth.middlewear.js';
import { 
    fetchfollowersuser, 
    fetchalluser, 
    sendmessage, 
    getmessage,
    markMessagesSeen,
    getChatList,
    uploadFile,
    editMessage,
    deleteMessage
} from '../controllers/message.controllers.js';
import { uploadSingle } from '../lib/upload.js';

const router = express.Router();

// Get followers for chat
router.get('/followers', protectRoute, fetchfollowersuser);

// Get all users (for starting new conversations)
router.get('/alluser', protectRoute, fetchalluser);

// Get chat list (conversations)
router.get('/chat-list', protectRoute, getChatList);

// Send message
router.post('/send-message/:id', protectRoute, sendmessage);

// Upload file
router.post('/upload', protectRoute, uploadSingle, uploadFile);

// Get messages with pagination
router.get('/get-message/:id', protectRoute, getmessage);

// Mark messages as seen
router.put('/mark-seen', protectRoute, markMessagesSeen);

// Edit message
router.put('/edit-message/:id', protectRoute, editMessage);

// Delete message
router.delete('/delete-message/:id', protectRoute, deleteMessage);

export default router;