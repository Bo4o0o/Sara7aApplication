import { z} from 'zod';
import {generalFields} from "../../utils/validation/general.fields.js"

export const sendMessageSchema = {
    params : z.object({
        receiverId: generalFields.id,
    }),
    body:z.object({
        content:z.string().trim().min(1).max(500)
    }),
}

export const isReadSchema = {
    params : z.object({
        messageId: generalFields.id,
    }),
}

export const isFavoriteSchema = {
    params : z.object({
        messageId: generalFields.id,
    }),
}
export const deleteMessageSchema = {
    params : z.object({
        messageId: generalFields.id,
    }),
}

