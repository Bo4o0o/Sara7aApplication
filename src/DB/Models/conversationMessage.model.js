import { Schema, model } from "mongoose";

const conversationMessageSchema = new Schema(
  {
    conversationId: {
      type: Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },
    senderId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content: {
      type: String,
      required: [true, "Message content is required"],
      trim: true,
      minlength: [1, "Message content must be at least 1 character long"],
      maxlength: [500, "Message content must be at most 500 characters long"],
    },
  },
  {
    timestamps: true,
  }
);

conversationMessageSchema.index({ conversationId: 1, createdAt: 1 });

export const ConversationMessageModel = model(
  "ConversationMessage",
  conversationMessageSchema
);
