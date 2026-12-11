import { Module } from "@nestjs/common";
import { JwtAuthModule } from "../auth/jwt.module.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { LoginThrottleGuard } from "../auth/login-throttle.guard.js";
import { EmailVerificationService } from "./email-verification.service.js";
import { MailService } from "./mail.service.js";
import { PasswordRecoveryService } from "./password-recovery.service.js";
import { UserController } from "./user.controller.js";
import { UserService } from "./user.service.js";

@Module({
  imports: [JwtAuthModule],
  controllers: [UserController],
  providers: [
    UserService,
    JwtAuthGuard,
    LoginThrottleGuard,
    MailService,
    PasswordRecoveryService,
    EmailVerificationService,
  ],
  exports: [UserService],
})
export class UserModule {}
