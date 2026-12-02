import {Schema, model , mongoose} from 'mongoose';
import {GenderEnum , RoleEnum ,ProviderEnum } from '../../utils/enums/user.enum.js';

const userSchema = new Schema({
    firstName: {
        type: String,
        required: [true, "First Name is required"],
        minlength: 2,
        maxlength: 25,
        trim: true,
    },
    lastName: {
        type: String,
        required: [true, "Last Name is required"],
        minlength: 2,
        maxlength: 25,
        trim: true,
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
    },
    password: {
        type: String,
        required:function () {
            return this.provider === ProviderEnum.SYSTEM
        },
    },
    DOB: Date,
    phone:String,
    gender: {
        type: String,
        enum: Object.values(GenderEnum),
        default: GenderEnum.MALE,
    },
    role: {
        type: String,
        enum: Object.values(RoleEnum),
        default: RoleEnum.USER,
    },
    provider: {
        type: String,
        enum: Object.values(ProviderEnum),
        default: ProviderEnum.SYSTEM,
    },
    confirmEmail : Date,
    confirmEmailOtp : String,
    forgetPasswordOtp : String,
    failedLoginAttempts: {
        type: Number,
        default: 0,
    },
    banExpiresAt: Date,
    twoStepVerification: {
        type: Boolean,
        default: false,
    },
    twoStepVerificationOtp: String,
    loginOtp: String,
    changeCredentialTime : Date,
    profilePic : String,
    coverPic:[String],
    freezedAt:Date,
    freezedBy:{type:mongoose.Schema.Types.ObjectId, ref:"User"},
    freezedByRole:{
        type : Number,
        enum : Object.values(RoleEnum),
    },
    restoredBy:{type:mongoose.Schema.Types.ObjectId, ref:"User"},
    restoredAt:Date,
},{
    timestamps: true,
    toJSON: {virtuals: true},
    toObject: {virtuals: true},
});

userSchema.virtual('userName').set(function(value) {
    const [firstName, lastName] = value.split(' ') || [];
    this.set({firstName, lastName})}).get(function() {
    return `${this.firstName} ${this.lastName}`;
});

const UserModel = mongoose.model('User', userSchema);
export default UserModel;
