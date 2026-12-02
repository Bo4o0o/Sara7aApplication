import { Router } from "express";
import * as messageService from "./message.service.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import * as messageValidation from "./message.validation.js";
import {
  authentication,
  authoraization,
} from "../../Middlewares/auth.middleware.js";
import { RoleEnum, TokenTypeEnum } from "../../utils/enums/user.enum.js";

const router = Router();

const authGuard = [
  authentication({ tokenType: TokenTypeEnum.ACCESS }),
  authoraization({ accessRole: [RoleEnum.USER, RoleEnum.ADMIN] }),
];

router.post(
  "/send-message/:receiverId",
  ...authGuard,
  validation(messageValidation.sendMessageSchema),
  messageService.sendMessage
);

router.get("/", ...authGuard, messageService.getAllMessages);

router.get(
  "/identity-requests",
  ...authGuard,
  messageService.getIdentityRequests
);

router.patch(
  "/identity-requests/:requestId",
  ...authGuard,
  validation(messageValidation.respondToIdentityRequestSchema),
  messageService.respondToIdentityRequest
);

router.post(
  "/:messageId/request-identity",
  ...authGuard,
  validation(messageValidation.requestSenderIdentitySchema),
  messageService.requestSenderIdentity
);

router.post(
  "/conversations/:conversationId/messages",
  ...authGuard,
  validation(messageValidation.sendConversationMessageSchema),
  messageService.sendConversationMessage
);

router.get(
  "/conversations/:conversationId/messages",
  ...authGuard,
  validation(messageValidation.getConversationMessagesSchema),
  messageService.getConversationMessages
);

router.patch(
  "/:messageId/read",
  ...authGuard,
  validation(messageValidation.isReadSchema),
  messageService.toogleReadMessages
);

router.patch(
  "/:messageId/favourite",
  ...authGuard,
  validation(messageValidation.isFavoriteSchema),
  messageService.toogleFavoriteMessages
);

router.delete(
  "/:messageId/delete",
  ...authGuard,
  validation(messageValidation.deleteMessageSchema),
  messageService.deleteMessage
);

export default router;
