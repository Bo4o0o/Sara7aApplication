import UserModel from "../../DB/Models/user.model.js"
import * as dbService from '../../DB/database.repository.js';
import { RoleEnum } from "../../utils/enums/user.enum.js";
import successResponse from "../../utils/response/success.response.js"
import { ForbiddenException, NotFoundException} from "../../utils/response/error.response.js"
export const getProfile = async (req,res)=>{
    successResponse({res , message:"Done" , data:{user:req.user}})
};

export const uploadProfilePic = async (req,res)=>{
    const user = await dbService.findByIdAndUpdate({model:UserModel , 
        id:req.user._id,
        update:{profilePic:req.file.finalPath},
    })
    successResponse({res , message:"Profile picture uploaded successfully" , data:{file:req.file}})
};

export const uploadCoverImages = async (req,res)=>{
    const user = await dbService.findByIdAndUpdate({model:UserModel , 
        id:req.user._id,
        update:{coverPic:req.files?.map((file)=>file.finalPath)},
    })
    successResponse({res , message:"Cover images uploaded successfully" , data:{user:user}})
};

export const freezeAccount = async (req , res) =>{
    const {userId} = req.params;
    const targetUserId = userId || req.user._id;
     console.log({
        targetUserId: targetUserId.toString(),
        loggedUserId: req.user._id.toString(),
        loggedUserRole: req.user.role,
        adminRole: RoleEnum.ADMIN
    });
    if(targetUserId.toString() !== req.user._id.toString() && Number(req.user.role) !== RoleEnum.ADMIN){
        throw ForbiddenException({
            message:"You are not authorized to freeze account"
        })
    }
    const updateUser = await dbService.findOneAndUpdate({model:UserModel ,filter:{_id:targetUserId , freezedAt:{$exists:false}} ,update:{
        freezedAt:Date.now(),
        freezedBy:req.user._id,
        freezedByRole:req.user.role,
        $unset:{restoredBy:true , restoredAt: true}
    }});
    if(!updateUser) throw NotFoundException({message:"User not found or account is already frozen"})
    successResponse({res , message:"Frozen Successfully" , data:{updateUser} })    
};

export const restoreAccount = async (req, res) => {
    const { userId } = req.params;
    const targetUserId = userId || req.user._id;
    const user = await dbService.findById({ model: UserModel, id: targetUserId });
    if (!user || !user.freezedAt) {
        throw NotFoundException("User not found or account is not frozen");
    }
    if (Number(user.freezedByRole) === RoleEnum.ADMIN) {
        if (Number(req.user.role) !== RoleEnum.ADMIN) {
            throw ForbiddenException(
                "This account was frozen by an admin. Only admin can restore it",
            );
        }
    } else {
        if (targetUserId.toString() !== req.user._id.toString() && Number(req.user.role) !== RoleEnum.ADMIN){
            throw ForbiddenException({
            message:"You are not authorized to freeze account"
        })
        }
    }
    const updateUser = await dbService.findOneAndUpdate({
        model:UserModel ,
        filter:{_id:targetUserId } ,
        update:{
        restoredAt:Date.now(),
        restoredBy:req.user._id,
        $unset:{freezedBy:true , freezedAt: true , freezedByRole:true},
    }});
    successResponse({
        res,
        message:"Restored Successfully",
        data:{updateUser}
    })
};

export const hardDeleteAccount = async(req,res)=>{
    const {userId} = req.params;
    const results = await dbService.deleteOne({model:UserModel , filter:{_id:userId}})
    if(!results.deletedCount) throw NotFoundException({message:"user not found"})
    successResponse({res , message:"Deleted Successfully"})
}