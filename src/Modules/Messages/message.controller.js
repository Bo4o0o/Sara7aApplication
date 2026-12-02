import {Router} from 'express';
import * as messageService from './message.service.js';
import {validation} from '../../Middlewares/validation.middleware.js';
import * as messageValidation from './message.validation.js';
import {
  authentication,
  authoraization,
} from "../../Middlewares/auth.middleware.js";
import { RoleEnum, TokenTypeEnum } from "../../utils/enums/user.enum.js";
const router = Router();

router.post("/send-message/:receiverId",
    validation(messageValidation.sendMessageSchema), messageService.sendMessage);

router.get("/", authentication({ tokenType: TokenTypeEnum.ACCESS }), authoraization({ accessRole: [RoleEnum.USER , RoleEnum.ADMIN] }), messageService.getAllMessages);
router.patch("/:messageId/read", authentication({ tokenType: TokenTypeEnum.ACCESS }), authoraization({ accessRole: [RoleEnum.USER , RoleEnum.ADMIN] }), validation(messageValidation.isReadSchema), messageService.toogleReadMessages);
router.patch("/:messageId/favourite", authentication({ tokenType: TokenTypeEnum.ACCESS }), authoraization({ accessRole: [RoleEnum.USER , RoleEnum.ADMIN] }), validation(messageValidation.isFavoriteSchema), messageService.toogleFavoriteMessages);
router.delete("/:messageId/delete", authentication({ tokenType: TokenTypeEnum.ACCESS }), authoraization({ accessRole: [RoleEnum.USER , RoleEnum.ADMIN] }), validation(messageValidation.deleteMessageSchema), messageService.deleteMessage);


export default router;