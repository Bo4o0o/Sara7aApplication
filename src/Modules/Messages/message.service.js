import * as dbService from "../../DB/database.repository.js";
import UserModel from "../../DB/Models/user.model.js";
import { MessageModel } from "../../DB/Models/message.model.js";
import { IdentityRequestModel } from "../../DB/Models/identityRequest.model.js";
import { ConversationModel } from "../../DB/Models/conversation.model.js";
import { ConversationMessageModel } from "../../DB/Models/conversationMessage.model.js";
import {
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  ConflictException,
} from "../../utils/response/error.response.js";
import successResponse from "../../utils/response/success.response.js";
import { IdentityRequestStatusEnum } from "../../utils/enums/message.enum.js";

const isParticipant = (conversation, userId) =>
  conversation.participants.some(
    (participantId) => participantId.toString() === userId.toString()
  );

export const sendMessage = async (req, res) => {
  const { receiverId } = req.params;
  const { content } = req.body;
  const senderId = req.user._id;

  if (senderId.toString() === receiverId.toString()) {
    throw BadRequestException({ message: "You cannot send a message to yourself" });
  }

  const receiver = await dbService.findOne({
    model: UserModel,
    filter: {
      _id: receiverId,
      freezedAt: { $exists: false },
      confirmEmail: { $exists: true },
    },
  });

  if (!receiver) {
    throw NotFoundException({
      message: "Receiver not found or account is deactivated",
    });
  }

  const msg = await dbService.create({
    model: MessageModel,
    data: [{ content, receiverId, senderId }],
  });

  const messageResponse = msg.toObject();
  delete messageResponse.senderId;

  return successResponse({
    res,
    statusCode: 201,
    message: "Anonymous message sent successfully",
    data: { message: messageResponse },
  });
};

export const getAllMessages = async (req, res) => {
  const receiverId = req.user._id;
  const messages = await dbService.find({
    model: MessageModel,
    filter: { receiverId },
    options: {
      populate: [{ path: "senderId", select: "firstName lastName email profilePic" }],
      sort: { createdAt: -1 },
    },
  });

  const sanitizedMessages = messages.map((message) => {
    const messageObject = message.toObject();
    if (!messageObject.isIdentityRevealed) {
      delete messageObject.senderId;
    }
    return messageObject;
  });

  return successResponse({
    res,
    message: "Messages retrieved successfully",
    data: { messages: sanitizedMessages },
  });
};

export const toogleReadMessages = async (req, res) => {
  const { messageId } = req.params;
  const receiverId = req.user._id;
  const message = await dbService.findById({
    model: MessageModel,
    id: messageId,
  });
  if (!message || message.receiverId.toString() !== receiverId.toString()) {
    throw BadRequestException({ message: "Message not found" });
  }
  message.isRead = !message.isRead;
  await message.save();
  return successResponse({
    res,
    message: "Message read status toggled successfully",
    data: { message },
  });
};

export const toogleFavoriteMessages = async (req, res) => {
  const { messageId } = req.params;
  const receiverId = req.user._id;
  const message = await dbService.findById({
    model: MessageModel,
    id: messageId,
  });
  if (!message || message.receiverId.toString() !== receiverId.toString()) {
    throw BadRequestException({ message: "Message not found" });
  }
  message.isFavorite = !message.isFavorite;
  await message.save();
  return successResponse({
    res,
    message: message.isFavorite
      ? "Message marked as favorite"
      : "Message unmarked as favorite",
    data: { message },
  });
};

export const deleteMessage = async (req, res) => {
  const { messageId } = req.params;
  const receiverId = req.user._id;
  const message = await dbService.findById({
    model: MessageModel,
    id: messageId,
  });
  if (!message || message.receiverId.toString() !== receiverId.toString()) {
    throw BadRequestException({ message: "Message not found" });
  }
  await dbService.deleteOne({
    model: MessageModel,
    filter: { _id: messageId, receiverId },
  });
  return successResponse({
    res,
    message: "Message deleted successfully",
  });
};

export const requestSenderIdentity = async (req, res) => {
  const { messageId } = req.params;
  const requesterId = req.user._id;

  const message = await dbService.findById({
    model: MessageModel,
    id: messageId,
  });

  if (!message || message.receiverId.toString() !== requesterId.toString()) {
    throw NotFoundException({ message: "Message not found" });
  }

  if (message.isIdentityRevealed) {
    throw BadRequestException({ message: "Sender identity is already revealed" });
  }

  const existingRequest = await dbService.findOne({
    model: IdentityRequestModel,
    filter: { messageId, requesterId },
  });

  if (existingRequest) {
    throw ConflictException({
      message: "Identity request already exists for this message",
      extra: { status: existingRequest.status },
    });
  }

  const request = await dbService.create({
    model: IdentityRequestModel,
    data: [
      {
        messageId,
        requesterId,
        senderId: message.senderId,
        status: IdentityRequestStatusEnum.PENDING,
      },
    ],
  });

  return successResponse({
    res,
    statusCode: 201,
    message: "Identity request created successfully",
    data: { request },
  });
};

export const getIdentityRequests = async (req, res) => {
  const senderId = req.user._id;
  const requests = await dbService.find({
    model: IdentityRequestModel,
    filter: { senderId },
    options: {
      populate: [
        { path: "requesterId", select: "firstName lastName email profilePic" },
        { path: "messageId", select: "content createdAt" },
      ],
      sort: { createdAt: -1 },
    },
  });

  return successResponse({
    res,
    message: "Identity requests retrieved successfully",
    data: { requests },
  });
};

export const respondToIdentityRequest = async (req, res) => {
  const { requestId } = req.params;
  const { status } = req.body;
  const senderId = req.user._id;

  if (
    ![
      IdentityRequestStatusEnum.ACCEPTED,
      IdentityRequestStatusEnum.REJECTED,
    ].includes(status)
  ) {
    throw BadRequestException({
      message: "Status must be accepted or rejected",
    });
  }
  const request = await dbService.findOne({
    model: IdentityRequestModel,
    filter: {
      _id: requestId,
      senderId,
      status: IdentityRequestStatusEnum.PENDING,
    },
  });

  if (!request) {
    throw NotFoundException({
      message: "Pending identity request not found",
    });
  }

  if (status === IdentityRequestStatusEnum.REJECTED) {
    const updatedRequest = await dbService.findOneAndUpdate({
      model: IdentityRequestModel,
      filter: { _id: requestId },
      update: { status: IdentityRequestStatusEnum.REJECTED },
    });

    return successResponse({
      res,
      message: "Identity request rejected",
      data: { request: updatedRequest },
    });
  }

  const existingConversation = await dbService.findOne({
    model: ConversationModel,
    filter: { messageId: request.messageId },
  });

  if (existingConversation) {
    throw ConflictException({ message: "Conversation already exists for this message" });
  }

  const conversation = await dbService.create({
    model: ConversationModel,
    data: [
      {
        messageId: request.messageId,
        participants: [request.senderId, request.requesterId],
        identityRequestId: request._id,
      },
    ],
  });

  const updatedRequest = await dbService.findOneAndUpdate({
    model: IdentityRequestModel,
    filter: { _id: requestId },
    update: {
      status: IdentityRequestStatusEnum.ACCEPTED,
      conversationId: conversation._id,
    },
  });

  await dbService.updateOne({
    model: MessageModel,
    filter: { _id: request.messageId },
    update: { isIdentityRevealed: true },
  });

  return successResponse({
    res,
    message: "Identity request accepted and conversation created",
    data: { request: updatedRequest, conversation },
  });
};

export const sendConversationMessage = async (req, res) => {
  const { conversationId } = req.params;
  const { content } = req.body;
  const senderId = req.user._id;

  const conversation = await dbService.findById({
    model: ConversationModel,
    id: conversationId,
  });

  if (!conversation) {
    throw NotFoundException({ message: "Conversation not found" });
  }

  if (!isParticipant(conversation, senderId)) {
    throw ForbiddenException({
      message: "You are not authorized to send messages in this conversation",
    });
  }

  const message = await dbService.create({
    model: ConversationMessageModel,
    data: [{ conversationId, senderId, content }],
  });

  return successResponse({
    res,
    statusCode: 201,
    message: "Message sent successfully",
    data: { message },
  });
};

export const getConversationMessages = async (req, res) => {
  const { conversationId } = req.params;
  const userId = req.user._id;

  const conversation = await dbService.findById({
    model: ConversationModel,
    id: conversationId,
  });

  if (!conversation) {
    throw NotFoundException({ message: "Conversation not found" });
  }

  if (!isParticipant(conversation, userId)) {
    throw ForbiddenException({
      message: "You are not authorized to view this conversation",
    });
  }

  const messages = await dbService.find({
    model: ConversationMessageModel,
    filter: { conversationId },
    options: {
      populate: [{ path: "senderId", select: "firstName lastName email profilePic" }],
      sort: { createdAt: 1 },
    },
  });

  return successResponse({
    res,
    message: "Conversation messages retrieved successfully",
    data: { conversation, messages },
  });
};
