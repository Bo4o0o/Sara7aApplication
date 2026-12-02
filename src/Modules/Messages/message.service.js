import * as dbService from "../../DB/database.repository.js";
import UserModel  from "../../DB/Models/user.model.js";
import { MessageModel } from "../../DB/Models/message.model.js";
import { NotFoundException , BadRequestException } from "../../utils/response/error.response.js";
import  successResponse  from "../../utils/response/success.response.js";

export const sendMessage = async (req, res) => {
    const { receiverId } = req.params;
    const { content } = req.body;

    const receiver = await dbService.findOne({
        model: UserModel,
        filter: {
            _id: receiverId,
            freezedAt: { $exists: true },
        },
    });

    if (receiver)
        throw NotFoundException({
            message: "Receiver not found or account is deactivated",
        });

    const msg = await dbService.create({
        model: MessageModel,
        data: [{ content , receiverId }],
    });

    successResponse({
        res,
        statusCode: 201,
        message: "Message sent successfully",
        data: { message: msg },
    });
};

export const getAllMessages = async (req, res) => {
    const receiverId = req.user._id;
    const messages = await dbService.find({
        model: MessageModel,
        filter: { receiverId },
    });
    successResponse({
        res,
        message: "Messages retrieved successfully",
        data: { messages },
    });
}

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
    successResponse({
        res,
        message: "Message read status toggled successfully",
        data: { message },
    });
}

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
    successResponse({
        res,
        message: message.isFavorite ? "Message marked as favorite" : "Message unmarked as favorite",
        data: { message },
    });

}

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
        filter: { _id: messageId , receiverId },
    });
    successResponse({
        res,
        message: "Message deleted successfully",
    });
}