import {Router} from 'express';
import * as userService from"./user.service.js"
import { authentication, authoraization } from '../../Middlewares/auth.middleware.js';
import { RoleEnum, TokenTypeEnum } from '../../utils/enums/user.enum.js';
import { fileValidation, localFileUpload, validationMagicNumbers } from '../../utils/multer/local.multer.js';
import {validation} from "../../Middlewares/validation.middleware.js"
import * as userValidation from "./user.validation.js"
const router = Router();

router.get("/profile" ,authentication({tokenType:TokenTypeEnum.ACCESS}),
                        authoraization({accessRole:[RoleEnum.ADMIN]}),
                    userService.getProfile )
router.patch(
    "/update-profile-pic",
    authentication({ tokenType: TokenTypeEnum.ACCESS }), 
    authoraization({ accessRole: [RoleEnum.ADMIN] }),
    localFileUpload({ customPath: "User" , validation: [...fileValidation.images , ...fileValidation.documents] }).single("attachments"),
    userService.uploadProfilePic,
);
router.patch(
    "/update-cover-images",
    authentication({ tokenType: TokenTypeEnum.ACCESS }), 
    authoraization({ accessRole: [RoleEnum.ADMIN] }),
    localFileUpload({ customPath: "User" , validation: [...fileValidation.images , ...fileValidation.documents] }).array("attachments" , 10),
    validationMagicNumbers(fileValidation.images),
    userService.uploadCoverImages,
);

router.patch("{/:userId}/freeze-account" , 
    authentication({ tokenType: TokenTypeEnum.ACCESS}),
    authoraization({accessRole :[RoleEnum.ADMIN , RoleEnum.USER]}),
    validation(userValidation.freezeAccountSchema),
    userService.freezeAccount
);

router.patch("{/:userId}/restore-account" , 
    authentication({ tokenType: TokenTypeEnum.ACCESS}),
    authoraization({accessRole :[RoleEnum.ADMIN , RoleEnum.USER]}),
    validation(userValidation.restoreAccountSchema),
    userService.restoreAccount
);

router.delete("/:userId/hard-delete-account" , 
    authentication({ tokenType: TokenTypeEnum.ACCESS}),
    authoraization({accessRole :[RoleEnum.ADMIN]}),
    validation(userValidation.hardDeleteAccountSchema),
    userService.hardDeleteAccount
);
export default router;