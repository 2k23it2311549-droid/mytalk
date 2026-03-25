import { Server } from 'socket.io';
import http from 'http';
import express from 'express';
import Message from '../models/message.model.js';
import User from '../models/user.model.js';

const app = express();
const server = http.createServer(app);

// Map to store online users by userId -> socketId
const userSocketMap = new Map();

// Map to track which socket is in which chat room
const socketChatRooms = new Map();

const io = new Server(server, {
    cors: {
        origin: process.env.CLIENT_URL || "http://localhost:5173",
        credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
});

// Helper: Get receiver socket ID
export function getReceiverSocketId(userId) {
    return userSocketMap.get(userId.toString());
}

// Helper: Get all online user IDs
export function getOnlineUserIds() {
    return Array.from(userSocketMap.keys());
}

// Helper: Get users in a specific chat room
export function getChatRoomUsers(chatId) {
    const room = io.sockets.adapter.rooms.get(chatId);
    return room ? Array.from(room) : [];
}

// Helper: Generate chat ID between two users
export function getChatId(userId1, userId2) {
    const sortedIds = [userId1.toString(), userId2.toString()].sort();
    return `chat_${sortedIds[0]}_${sortedIds[1]}`;
}

io.on('connection', (socket) => {
    console.log('🔌 Socket connected:', socket.id);

    const userId = socket.handshake.query.userId;
    
    if (userId) {
        // Store user socket mapping
        userSocketMap.set(userId.toString(), socket.id);
        
        // Update user online status in database
        User.findByIdAndUpdate(userId, { 
            isOnline: true, 
            lastSeen: new Date() 
        }).catch(err => console.error('Error updating user status:', err));

        // Broadcast online users list
        io.emit('onlineUsers', getOnlineUserIds());
        
        console.log('✅ User online:', userId, 'Socket:', socket.id);
    }

    // Join chat room
    socket.on('joinChat', ({ chatId }) => {
        if (chatId) {
            socket.join(chatId);
            socketChatRooms.set(socket.id, chatId);
            console.log('📥 Socket', socket.id, 'joined chat:', chatId);
        }
    });

    // Leave chat room
    socket.on('leaveChat', ({ chatId }) => {
        if (chatId) {
            socket.leave(chatId);
            socketChatRooms.delete(socket.id);
            console.log('📤 Socket', socket.id, 'left chat:', chatId);
        }
    });

    // Typing indicator
    socket.on('typing', ({ chatId, userId, isTyping }) => {
        if (chatId) {
            // Broadcast to other users in the same chat room
            socket.to(chatId).emit('userTyping', { 
                chatId, 
                userId, 
                isTyping 
            });
        }
    });

    // Handle new message
    socket.on('sendMessage', async (data) => {
        try {
            const { chatId, senderId, receiverId, text, fileUrl, fileType, fileName } = data;
            
            // Create chat ID if not provided
            const finalChatId = chatId || getChatId(senderId, receiverId);
            
            // Save message to database
            const message = new Message({
                chatId: finalChatId,
                senderId,
                receiverId,
                text,
                fileUrl,
                fileType,
                fileName,
                status: 'sent',
            });
            
            await message.save();

            // Join sender and receiver to the chat room
            socket.join(finalChatId);

            // Emit to users in the chat room
            io.to(finalChatId).emit('newMessage', message);

            // Also emit to receiver's personal socket if they're not in the room
            const receiverSocketId = getReceiverSocketId(receiverId);
            if (receiverSocketId) {
                io.to(receiverSocketId).emit('messageReceived', {
                    message,
                    chatId: finalChatId,
                });
            }

            console.log('💬 Message sent in chat:', finalChatId);
        } catch (error) {
            console.error('Error sending message:', error);
            socket.emit('messageError', { error: error.message });
        }
    });

    // Mark message as delivered
    socket.on('markDelivered', async ({ messageId, chatId }) => {
        try {
            await Message.findByIdAndUpdate(messageId, {
                status: 'delivered',
                deliveredAt: new Date(),
            });
            
            // Notify sender
            const message = await Message.findById(messageId);
            if (message) {
                const senderSocketId = getReceiverSocketId(message.senderId);
                if (senderSocketId) {
                    io.to(senderSocketId).emit('messageStatusUpdate', {
                        messageId,
                        status: 'delivered',
                    });
                }
            }
        } catch (error) {
            console.error('Error marking delivered:', error);
        }
    });

    // Mark messages as seen
    socket.on('markSeen', async ({ chatId, userId }) => {
        try {
            // Update all unread messages in the chat where user is receiver
            const result = await Message.updateMany(
                { 
                    chatId, 
                    receiverId: userId, 
                    status: { $in: ['sent', 'delivered'] }
                },
                { 
                    status: 'seen',
                    seenAt: new Date(),
                    read: true,
                }
            );

            // Notify sender about seen status
            const chat = await Message.findOne({ chatId }).sort({ createdAt: -1 });
            if (chat) {
                const senderSocketId = getReceiverSocketId(chat.senderId);
                if (senderSocketId) {
                    io.to(senderSocketId).emit('messagesSeen', {
                        chatId,
                        seenBy: userId,
                        count: result.modifiedCount,
                    });
                }
            }
        } catch (error) {
            console.error('Error marking seen:', error);
        }
    });

    // Handle disconnect
    socket.on('disconnect', () => {
        console.log('❌ Socket disconnected:', socket.id);
        
        if (userId) {
            userSocketMap.delete(userId.toString());
            
            // Update user offline status
            User.findByIdAndUpdate(userId, { 
                isOnline: false, 
                lastSeen: new Date() 
            }).catch(err => console.error('Error updating user status:', err));

            // Broadcast updated online users
            io.emit('onlineUsers', getOnlineUserIds());
        }

        // Clean up chat room membership
        socketChatRooms.delete(socket.id);
    });

    // Error handling
    socket.on('error', (error) => {
        console.error('Socket error:', error);
    });
});

export { io, app, server };
export default io;