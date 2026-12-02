import { Schema, model } from "mongoose";
import { IdentityRequestStatusEnum } from "../../utils/enums/message.enum.js";

const identityRequestSchema = new Schema(
  {
    messageId: {
      type: Schema.Types.ObjectId,
      ref: "Message",
      required: true,
    },
    requesterId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    senderId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(IdentityRequestStatusEnum),
      default: IdentityRequestStatusEnum.PENDING,
    },
    conversationId: {
      type: Schema.Types.ObjectId,
      ref: "Conversation",
    },
  },
  {
    timestamps: true,
  }
);

identityRequestSchema.index({ messageId: 1, requesterId: 1 }, { unique: true });
identityRequestSchema.index({ senderId: 1, status: 1 });

export const IdentityRequestModel = model("IdentityRequest", identityRequestSchema);
