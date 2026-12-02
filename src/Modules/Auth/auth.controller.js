import { Router } from "express";
import * as authValidation from "./auth.validation.js";
import * as authService from "./auth.service.js";
import {
  authentication,
  authoraization,
} from "../../Middlewares/auth.middleware.js";
import { RoleEnum, TokenTypeEnum } from "../../utils/enums/user.enum.js";
import { validation } from "../../Middlewares/validation.middleware.js";
const router = Router();

router.post(
  "/signup",
  validation(authValidation.sighnupSchema),
  authService.signup,
);
router.post(
  "/login",
  validation(authValidation.loginSchema),
  authService.login,
);
router.patch(
  "/confirm-login",
  validation(authValidation.confirmLoginSchema),
  authService.confirmLogin,
);
router.patch(
  "/enable-2sv",
  authentication({ tokenType: TokenTypeEnum.ACCESS }),
  authoraization({ accessRole: [RoleEnum.ADMIN, RoleEnum.USER] }),
  authService.enableTwoStepVerification,
);
router.patch(
  "/confirm-enable-2sv",
  authentication({ tokenType: TokenTypeEnum.ACCESS }),
  authoraization({ accessRole: [RoleEnum.ADMIN, RoleEnum.USER] }),
  validation(authValidation.confirmEnableTwoStepVerificationSchema),
  authService.confirmEnableTwoStepVerification,
);
router.patch(
  "/confirm-email",
  validation(authValidation.confirmEmailSchema),
  authService.confirmEmail,
);
router.post(
  "/refresh-token",
  authentication({ tokenType: TokenTypeEnum.REFRESH }),
  authoraization({ accessRole: [RoleEnum.ADMIN, RoleEnum.USER] }),
  validation(authValidation.refreshTokenSchema),
  authService.refreshToken,
);
router.post(
  "/social-login",
  validation(authValidation.socialLoginSchema),
  authService.loginWithGmail,
);
router.patch(
  "/forget-password",
  validation(authValidation.forgetPasswordSchema),
  authService.forgetPassword,
);
router.patch(
  "/reset-password",
  validation(authValidation.resetPasswordSchema),
  authService.resetPassword,
);
router.post(
  "/logout",
  authentication({ tokenType: TokenTypeEnum.ACCESS }),
  authoraization({ accessRole: [RoleEnum.ADMIN, RoleEnum.USER] }),
  validation(authValidation.logoutShema),
  authService.logout,
);
router.post(
  "/logout-with-redis",
  authentication({ tokenType: TokenTypeEnum.ACCESS }),
  authoraization({ accessRole: [RoleEnum.ADMIN, RoleEnum.USER] }),
  validation(authValidation.logoutShema),
  authService.logoutWithRedis,
);
export default router;
