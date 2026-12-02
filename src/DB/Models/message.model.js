import {Schema, model} from 'mongoose';

const messageSchema = new Schema({
  content: {
    type: String,
    required: [ true, 'Message content is required'],
    trim: true,
    minlength: [1, 'Message content must be at least 1 character long'],
    maxlength: [500, 'Message content must be at most 500 characters long']
  },
  isRead: {
    type: Boolean,
    default: false,
  },
  isFavorite: {
    type: Boolean,
    default: false
  },
  senderId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  receiverId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isIdentityRevealed: {
    type: Boolean,
    default: false
  },
}, {
  timestamps: true
});

messageSchema.index({ receiverId: 1 });
messageSchema.index({ senderId: 1 });

export const MessageModel = model('Message', messageSchema);