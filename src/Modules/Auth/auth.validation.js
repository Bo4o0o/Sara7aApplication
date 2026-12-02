import { z} from 'zod';
import { generalFields } from '../../utils/validation/general.fields.js';
import { LogoutTypeEnum } from '../../utils/enums/user.enum.js';

export const sighnupSchema = {
    body : z.strictObject({
        userName : generalFields.userName,
        email : generalFields.email,
        password : generalFields.password,
        confirmPassword : z.string({error:"confirmPassword is required"}),
        age : generalFields.age.optional(),
        phone : generalFields.phone.optional(),
        role : generalFields.role.optional(),
        gender: generalFields.gender,
        DOB : generalFields.DOB.optional(),
    }).refine((data)=> data.password === data.confirmPassword , {
            error:"Password do not match",
            path : ["confirmPassword"],
        
    })
}

export const confirmEmailSchema = {
    body : z.strictObject({
        email : generalFields.email,
        otp : generalFields.otp
    }),
}

export const loginSchema = {
    body : z.strictObject({
        email : generalFields.email,
        password : generalFields.password
    }),
}

export const confirmEnableTwoStepVerificationSchema = {
    body : z.strictObject({
        otp : generalFields.otp
    }),
}

export const confirmLoginSchema = {
    body : z.strictObject({
        email : generalFields.email,
        otp : generalFields.otp
    }),
}

export const refreshTokenSchema = {
    headers : z.strictObject({
        authorization : generalFields.authorization,
    }),
}

export const socialLoginSchema = {
    body : z.strictObject({
        idToken : z.string({error:"idToken is required"}).min(1),
    }),
}

export const logoutShema = {
    query : z.strictObject({
        flag : z.enum(Object.values(LogoutTypeEnum) , {
            error:`flag must be one of:${Object.values(LogoutTypeEnum).join(" , ")}`,
        }),
    }),
}

export const forgetPasswordSchema = {
    body : z.strictObject({
        email : generalFields.email
    }),
}

export const resetPasswordSchema = {
    query : z.strictObject({
        email : generalFields.email,
        otp : generalFields.otp,
        newPassword : generalFields.password,
    }).refine((data)=> data.password === data.confirmPassword , {
            error:"Password do not match",
            path : ["confirmPassword"],
        
    })
}