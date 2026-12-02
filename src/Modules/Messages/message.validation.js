import { z } from "zod";
import { generalFields } from "../../utils/validation/general.fields.js";
import { IdentityRequestStatusEnum } from "../../utils/enums/message.enum.js";

export const sendMessageSchema = {
  params: z.object({
    receiverId: generalFields.id,
  }),
  body: z.object({
    content: z.string().trim().min(1).max(500),
  }),
};

export const isReadSchema = {
  params: z.object({
    messageId: generalFields.id,
  }),
};

export const isFavoriteSchema = {
  params: z.object({
    messageId: generalFields.id,
  }),
};

export const deleteMessageSchema = {
  params: z.object({
    messageId: generalFields.id,
  }),
};

export const requestSenderIdentitySchema = {
  params: z.object({
    messageId: generalFields.id,
  }),
};

export const respondToIdentityRequestSchema = {
  params: z.object({
    requestId: generalFields.id,
  }),
  body: z.strictObject({
    status: z.enum([
      IdentityRequestStatusEnum.ACCEPTED,
      IdentityRequestStatusEnum.REJECTED,
    ]),
  }),
};

export const sendConversationMessageSchema = {
  params: z.object({
    conversationId: generalFields.id,
  }),
  body: z.object({
    content: z.string().trim().min(1).max(500),
  }),
};

export const getConversationMessagesSchema = {
  params: z.object({
    conversationId: generalFields.id,
  }),
};
