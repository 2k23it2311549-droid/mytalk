import Follower from "../models/follwer.user.model.js";
import PendingRequest from "../models/pendingrequest.js";
import SendingRequest from "../models/sendingrequest.js";
import Message from "../models/message.model.js";
import User from "../models/user.model.js";
import { io, getReceiverSocketId, getChatId } from "../lib/socket.js";
import { uploadBase64Image, getFileType } from "../lib/upload.js";

// Constants
const MESSAGES_PER_PAGE = 20;

// Fetch followers of the current user
export const fetchfollowersuser = async (req, res) => {
    try {
        const userId = req.user._id;
        
        const followers = await Follower.findOne({ userId })
            .populate('followingIds', 'name email profilePicture isOnline lastSeen')
            .lean();

        if (!followers || !followers.followingIds || followers.followingIds.length === 0) {
            return res.status(200).json({
                message: "No followers found",
                success: true,
                followers: [],
            });
        }

        const followingIds = followers.followingIds;
        
        // Fetch last message and unread count for each follower
        const simplifiedFollowers = await Promise.all(followingIds.map(async (follower) => {
            const chatId = getChatId(userId, follower._id);
            
            const lastMessage = await Message.findOne({ chatId })
                .sort({ createdAt: -1 })
                .lean();
                
            const unreadCount = await Message.countDocuments({
                chatId,
                senderId: follower._id,
                receiverId: userId,
                read: false,
            });

            return {
                _id: follower._id,
                fullName: follower.name,
                email: follower.email,
                profilePic: follower.profilePicture,
                isOnline: follower.isOnline,
                lastSeen: follower.lastSeen,
                lastMessage: lastMessage ? {
                    text: lastMessage.text,
                    image: lastMessage.image ? "Photo" : null,
                    createdAt: lastMessage.createdAt,
                    senderId: lastMessage.senderId,
                } : null,
                unreadCount: unreadCount || 0,
            };
        }));

        res.status(200).json({
            message: "Followers fetched",
            success: true,
            followers: simplifiedFollowers.sort((a, b) => {
                const dateA = a.lastMessage?.createdAt || 0;
                const dateB = b.lastMessage?.createdAt || 0;
                return new Date(dateB) - new Date(dateA);
            }),
        });
    } catch (error) {
        console.error('Error fetching followers:', error);
        res.status(500).json({ 
            message: "Failed to fetch followers", 
            error: error.message,
            success: false 
        });
    }
};

// Fetch all users except the current one, with optional search
export const fetchalluser = async (req, res) => {
    try {
        const userId = req.user._id;
        const search = req.query.search;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;

        // Get all exclusion lists in parallel
        const [followers, pendingRequest, sendingRequest] = await Promise.all([
            Follower.findOne({ userId }),
            PendingRequest.findOne({ userId }),
            SendingRequest.findOne({ userId }),
        ]);

        const excludedIds = new Set();

        if (followers) followers.followingIds.forEach(id => excludedIds.add(id.toString()));
        if (pendingRequest) pendingRequest.pendingRequestIds.forEach(id => excludedIds.add(id.toString()));
        if (sendingRequest) sendingRequest.sendingRequestIds.forEach(id => excludedIds.add(id.toString()));

        excludedIds.add(userId.toString());

        const query = { _id: { $nin: Array.from(excludedIds) } };

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
            ];
        }

        const skip = (page - 1) * limit;

        const [alluser, total] = await Promise.all([
            User.find(query)
                .select('name email profilePicture isOnline lastSeen')
                .skip(skip)
                .limit(limit)
                .lean(),
            User.countDocuments(query),
        ]);

        res.status(200).json({
            message: "Users fetched",
            success: true,
            alluser,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ 
            message: "Failed to fetch users", 
            error: error.message,
            success: false 
        });
    }
};

// Send a message (with optional file/image)
export const sendmessage = async (req, res) => {
    try {
        const senderId = req.user._id;
        const receiverId = req.params.id;

        // Validate receiver exists
        const receiver = await User.findById(receiverId);
        if (!receiver) {
            return res.status(404).json({
                message: "Receiver not found",
                success: false,
            });
        }

        const { text, image, fileUrl, fileType, fileName } = req.body;

        // Handle base64 image upload
        let uploadedFileUrl = fileUrl;
        let uploadedFileType = fileType;

        if (image && image.startsWith('data:')) {
            const uploadResult = await uploadBase64Image(image);
            uploadedFileUrl = uploadResult.url;
            uploadedFileType = 'image';
        } else if (image) {
            // Legacy: image is already a URL
            uploadedFileUrl = image;
            uploadedFileType = 'image';
        }

        // Generate chat ID
        const chatId = getChatId(senderId, receiverId);

        // Create message
        const message = new Message({
            chatId,
            senderId,
            receiverId,
            text: text || null,
            fileUrl: uploadedFileUrl,
            fileType: uploadedFileType,
            fileName: fileName || null,
            image: uploadedFileUrl, // Legacy field
            status: 'sent',
        });

        await message.save();

        // Populate sender info for response
        await message.populate('senderId', 'name email profilePicture');

        // Emit to receiver via socket
        const receiverSocketId = getReceiverSocketId(receiverId);
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("newMessage", message);
            io.to(receiverSocketId).emit("messageReceived", {
                message,
                chatId,
            });
        }

        // Also emit to chat room
        io.to(chatId).emit("newMessage", message);

        res.status(200).json({
            message: "Message sent",
            success: true,
            data: message,
        });
    } catch (error) {
        console.error('Error sending message:', error);
        res.status(500).json({ 
            message: "Failed to send message", 
            error: error.message,
            success: false 
        });
    }
};

// Fetch chat messages with pagination
export const getmessage = async (req, res) => {
    try {
        const userId = req.user._id;
        const { id: otherUserId } = req.params;
        
        // Pagination params
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || MESSAGES_PER_PAGE;
        const before = req.query.before; // For lazy loading (cursor-based)

        // Generate chat ID
        const chatId = getChatId(userId, otherUserId);

        // Build query
        const query = {
            chatId: chatId,
        };

        // If 'before' is provided, load older messages
        if (before) {
            query.createdAt = { $lt: new Date(before) };
        }

        // Fetch messages with pagination
        const messages = await Message.find(query)
            .sort({ createdAt: -1 })
            .limit(limit + 1) // Fetch one extra to check if there are more
            .populate('senderId', 'name email profilePicture')
            .lean();

        // Check if there are more messages
        const hasMore = messages.length > limit;
        const resultMessages = hasMore ? messages.slice(0, limit) : messages;
        
        // Reverse to get chronological order
        const sortedMessages = resultMessages.reverse();

        // Get total count for unread
        const unreadCount = await Message.countDocuments({
            chatId,
            receiverId: userId,
            status: { $in: ['sent', 'delivered'] },
        });

        res.status(200).json({
            message: "Messages fetched",
            success: true,
            messages: sortedMessages,
            pagination: {
                page,
                limit,
                hasMore,
                unreadCount,
            },
        });
    } catch (error) {
        console.error('Error fetching messages:', error);
        res.status(500).json({ 
            message: "Failed to fetch messages", 
            error: error.message,
            success: false 
        });
    }
};

// Mark messages as seen
export const markMessagesSeen = async (req, res) => {
    try {
        const userId = req.user._id;
        const { chatId } = req.body;

        if (!chatId) {
            return res.status(400).json({
                message: "Chat ID is required",
                success: false,
            });
        }

        // Update messages
        const result = await Message.updateMany(
            {
                chatId,
                receiverId: userId,
                status: { $in: ['sent', 'delivered'] },
            },
            {
                status: 'seen',
                seenAt: new Date(),
                read: true,
            }
        );

        // Notify sender
        const lastMessage = await Message.findOne({ chatId }).sort({ createdAt: -1 });
        if (lastMessage) {
            const senderSocketId = getReceiverSocketId(lastMessage.senderId);
            if (senderSocketId) {
                io.to(senderSocketId).emit('messagesSeen', {
                    chatId,
                    seenBy: userId,
                    count: result.modifiedCount,
                });
            }
        }

        res.status(200).json({
            message: "Messages marked as seen",
            success: true,
            count: result.modifiedCount,
        });
    } catch (error) {
        console.error('Error marking seen:', error);
        res.status(500).json({ 
            message: "Failed to mark messages as seen", 
            error: error.message,
            success: false 
        });
    }
};

// Get chat list (conversations)
export const getChatList = async (req, res) => {
    try {
        const userId = req.user._id;

        // Get all unique chat IDs where user is involved
        const messages = await Message.aggregate([
            {
                $match: {
                    $or: [{ senderId: userId }, { receiverId: userId }],
                },
            },
            {
                $sort: { createdAt: -1 },
            },
            {
                $group: {
                    _id: '$chatId',
                    lastMessage: { $first: '$$ROOT' },
                    unreadCount: {
                        $sum: {
                            $cond: [
                                {
                                    $and: [
                                        { $eq: ['$receiverId', userId] },
                                        { $eq: ['$status', 'sent'] },
                                    ],
                                },
                                1,
                                0,
                            ],
                        },
                    },
                },
            },
            {
                $sort: { 'lastMessage.createdAt': -1 },
            },
        ]);

        // Populate user info for each chat
        const chatList = await Promise.all(
            messages.map(async (chat) => {
                const otherUserId = chat.lastMessage.senderId.equals(userId)
                    ? chat.lastMessage.receiverId
                    : chat.lastMessage.senderId;

                const otherUser = await User.findById(otherUserId)
                    .select('name email profilePicture isOnline lastSeen')
                    .lean();

                return {
                    chatId: chat._id,
                    lastMessage: chat.lastMessage,
                    unreadCount: chat.unreadCount,
                    otherUser,
                };
            })
        );

        res.status(200).json({
            message: "Chat list fetched",
            success: true,
            chatList,
        });
    } catch (error) {
        console.error('Error fetching chat list:', error);
        res.status(500).json({ 
            message: "Failed to fetch chat list", 
            error: error.message,
            success: false 
        });
    }
};

// Upload file handler
export const uploadFile = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "No file uploaded",
                success: false,
            });
        }

        const fileType = getFileType(req.file.mimetype);

        res.status(200).json({
            message: "File uploaded",
            success: true,
            data: {
                fileUrl: req.file.path,
                fileType,
                fileName: req.file.originalname,
            },
        });
    } catch (error) {
        console.error('Error uploading file:', error);
        res.status(500).json({ 
            message: "Failed to upload file", 
            error: error.message,
            success: false 
        });
    }
};

// Edit message
export const editMessage = async (req, res) => {
    try {
        const { id } = req.params;
        const { text } = req.body;
        const userId = req.user._id;

        const message = await Message.findById(id);
        
        if (!message) {
            return res.status(404).json({ message: "Message not found", success: false });
        }
        if (message.senderId.toString() !== userId.toString()) {
            return res.status(403).json({ message: "Not authorized to edit this message", success: false });
        }
        
        if ((!text || text.trim() === '') && !message.image && !message.fileUrl) {
            return res.status(400).json({ message: "Message cannot be empty", success: false });
        }

        message.text = text;
        message.isEdited = true;
        await message.save();

        io.to(message.chatId).emit("messageEdited", { messageId: id, newText: text });

        res.status(200).json({ message: "Message updated", success: true, data: message });
    } catch (error) {
        console.error('Error editing message:', error);
        res.status(500).json({ message: "Failed to edit message", error: error.message, success: false });
    }
};

// Delete message
export const deleteMessage = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        const message = await Message.findById(id);

        if (!message) {
            return res.status(404).json({ message: "Message not found", success: false });
        }
        if (message.senderId.toString() !== userId.toString()) {
            return res.status(403).json({ message: "Not authorized to delete this message", success: false });
        }

        await Message.findByIdAndDelete(id);

        io.to(message.chatId).emit("messageDeleted", { messageId: id });

        res.status(200).json({ message: "Message deleted", success: true, messageId: id });
    } catch (error) {
        console.error('Error deleting message:', error);
        res.status(500).json({ message: "Failed to delete message", error: error.message, success: false });
    }
};
