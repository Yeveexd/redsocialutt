import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { JwtModule } from "@nestjs/jwt";

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const secret = configService.get<string>("JWT_SECRET");

        if (!secret || secret.length < 32) {
          throw new Error("JWT_SECRET debe tener al menos 32 caracteres");
        }

        return {
          secret,
          signOptions: { expiresIn: "1h" },
        };
      },
    }),
  ],
  exports: [JwtModule],
})
export class JwtAuthModule {}
