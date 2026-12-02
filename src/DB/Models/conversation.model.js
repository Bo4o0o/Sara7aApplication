import { Schema, model } from "mongoose";

const conversationSchema = new Schema(
  {
    messageId: {
      type: Schema.Types.ObjectId,
      ref: "Message",
      required: true,
      unique: true,
    },
    participants: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],
    identityRequestId: {
      type: Schema.Types.ObjectId,
      ref: "IdentityRequest",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

conversationSchema.index({ participants: 1 });

export const ConversationModel = model("Conversation", conversationSchema);
