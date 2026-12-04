import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FilesInterceptor } from "@nestjs/platform-express";
import { CurrentUser } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import type { AuthenticatedUser } from "../auth/authenticated-user.js";
import {
  QueryMessagesDto,
  SendMessageDto,
  UploadedMessageFile,
} from "./dto/message.dto.js";
import { MessagesService } from "./messages.service.js";

const MAX_FILE_SIZE = 25 * 1024 * 1024;
const MAX_FILES = 10;

@Controller("messages")
@UseGuards(JwtAuthGuard)
export class MessagesController {
  constructor(private readonly messages: MessagesService) {}

  @Get("chat/:chatId")
  list(
    @Param("chatId", ParseUUIDPipe) chatId: string,
    @Query() query: QueryMessagesDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.messages.list(chatId, user, query);
  }

  @Post("chat/:chatId")
  @UseInterceptors(
    FilesInterceptor("archivos", MAX_FILES, {
      limits: { fileSize: MAX_FILE_SIZE },
      fileFilter: (_request, file, callback) => {
        const permitido =
          file.mimetype.startsWith("image/") ||
          file.mimetype.startsWith("video/") ||
          file.mimetype === "application/pdf";

        if (!permitido) {
          callback(
            new BadRequestException(
              "Solo se permiten imágenes, videos o PDF",
            ),
            false,
          );
          return;
        }

        callback(null, true);
      },
    }),
  )
  create(
    @Param("chatId", ParseUUIDPipe) chatId: string,
    @Body() dto: SendMessageDto,
    @CurrentUser() user: AuthenticatedUser,
    @UploadedFiles() files: UploadedMessageFile[] = [],
  ) {
    return this.messages.create(chatId, user, dto, files);
  }
}
