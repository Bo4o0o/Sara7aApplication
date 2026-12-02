import {Schema, model} from 'mongoose';
import UserModel from './user.model.js';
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
  receiverId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
}, {
  timestamps: true
});

messageSchema.index({ receiverId: 1 });

export const MessageModel = model('Message', messageSchema);