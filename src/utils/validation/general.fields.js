import {z} from 'zod';
import { GenderEnum, RoleEnum } from '../enums/user.enum.js';
const allowedTlds = ["com" , "net" , "org" ];
export const generalFields = {
    userName: z.string({error : "userName is required"}).trim().min(2).max(25).regex(/^[a-zA-Z0-9 ]+$/, {message : "lastName must be letters and numbers only"}),
    email: z.email({message : "email must be a valid email address"}).refine((v) => allowedTlds.includes(v.split('.').pop().toLocaleLowerCase()), {error : `email must end with one of the following TLDs: ${allowedTlds.join(", ")}`}),
    password: z.string({error : "password is required"}).min(8).max(64),
    age: z.number({error : "age must be a number"}).int({error : "age must be an integer"}).positive({error : "age must be a positive number"}),
    phone: z.string({error : "phone is required"}),
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, {
        message: "Invalid ObjectId format"
    }),
    otp:z.string().regex(/^[0-9]{6}$/, {message : "OTP must be a 6 digit number"}),
    authorization:z.string({error : "authorization header is required"}),
    file:(allowedMimeTypes , maxSizeBytes = 5 * 1024 * 1024) => {
        z.object({
            fieldname: z.literal('attachments'),
            originalname: z.string().min(1),
            encoding: z.string(),
            mimetype: z.enum(allowedMimeTypes, {error : `unsupported file type`}),
            size:z.number().positive().max(maxSizeBytes),
            destination: z.string(),
            fieldname:z.string(),
            path:z.string(),
            finalPath:z.string()
    });
    },
    role: z.enum(RoleEnum),
    gender: z.enum(GenderEnum),
    DOB:z.coerce.date()
};