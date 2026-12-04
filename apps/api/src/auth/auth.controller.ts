import { Controller, Get, Headers, Post, Req, UseGuards } from "@nestjs/common";
import { AuthService } from "./auth.service.js";
import { InstitutionalEmailGuard } from "./institutional-email.guard.js";

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post("microsoft")
  @UseGuards(InstitutionalEmailGuard)
  login(@Req() req: any) {
    return this.auth.loginWithMicrosoft(req.microsoftUser);
  }

  @Get("verify")
  verifyToken(@Headers("authorization") authorization?: string) {
    return this.auth.verifyAccessToken(authorization);
  }
}
