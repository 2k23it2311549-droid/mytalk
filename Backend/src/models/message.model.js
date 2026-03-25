import mongoose from 'mongoose';

// Message status enum
const MESSAGE_STATUS = {
    SENT: 'sent',
    DELIVERED: 'delivered',
    SEEN: 'seen',
};

// File type enum
const FILE_TYPE = {
    IMAGE: 'image',
    PDF: 'pdf',
    OTHER: 'other',
};

const messageSchema = new mongoose.Schema({
    // Chat room identifier (for grouping messages)
    chatId: {
        type: String,
        required: true,
        index: true, // Index for fast chat queries
    },
    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    },
    receiverId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    },
    // Message content
    text: {
        type: String,
        default: null,
    },
    isEdited: {
        type: Boolean,
        default: false,
    },
    // File attachments
    fileUrl: {
        type: String,
        default: null,
    },
    fileType: {
        type: String,
        enum: [FILE_TYPE.IMAGE, FILE_TYPE.PDF, FILE_TYPE.OTHER, null],
        default: null,
    },
    fileName: {
        type: String,
        default: null,
    },
    // Legacy image field (for backward compatibility)
    image: {
        type: String,
        default: null,
    },
    // Message status
    status: {
        type: String,
        enum: Object.values(MESSAGE_STATUS),
        default: MESSAGE_STATUS.SENT,
    },
    // Read status (legacy field)
    read: {
        type: Boolean,
        default: false,
    },
    // Timestamps for status changes
    deliveredAt: {
        type: Date,
        default: null,
    },
    seenAt: {
        type: Date,
        default: null,
    },
}, { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});

// Compound indexes for optimized queries
messageSchema.index({ chatId: 1, createdAt: -1 }); // For paginated chat queries
messageSchema.index({ senderId: 1, receiverId: 1, createdAt: -1 }); // For conversation queries
messageSchema.index({ receiverId: 1, status: 1 }); // For unread message queries

// Virtual for checking if message is read
messageSchema.virtual('isRead').get(function() {
    return this.read || this.status === MESSAGE_STATUS.SEEN;
});

// Static method to get or create chat ID between two users
messageSchema.statics.getChatId = function(userId1, userId2) {
    // Sort IDs to ensure consistent chat ID regardless of order
    const sortedIds = [userId1.toString(), userId2.toString()].sort();
    return `chat_${sortedIds[0]}_${sortedIds[1]}`;
};

const Message = mongoose.model('Message', messageSchema);

// Export enums for use in other modules
export { MESSAGE_STATUS, FILE_TYPE };
export default Message;