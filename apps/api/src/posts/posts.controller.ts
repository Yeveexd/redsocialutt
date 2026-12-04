import {
  BadRequestException,
  Body,
  Controller,
  Delete,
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
  CreatePostDto,
  QueryPostsDto,
  UploadedPostFile,
} from "./dto/post.dto.js";
import { PostsService } from "./posts.service.js";

const MAX_FILE_SIZE = 25 * 1024 * 1024;
const MAX_FILES = 10;

@Controller("posts")
@UseGuards(JwtAuthGuard)
export class PostsController {
  constructor(private readonly posts: PostsService) {}

  @Post()
  @UseInterceptors(
    FilesInterceptor("archivos", MAX_FILES, {
      limits: { fileSize: MAX_FILE_SIZE },
      fileFilter: (_request, file, callback) => {
        const permitido =
          file.mimetype.startsWith("image/") ||
          file.mimetype.startsWith("video/");

        if (!permitido) {
          callback(
            new BadRequestException(
              "Solo se permiten archivos de imagen o video",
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
    @Body() dto: CreatePostDto,
    @CurrentUser() user: AuthenticatedUser,
    @UploadedFiles() files: UploadedPostFile[] = [],
  ) {
    return this.posts.create(dto, user, files);
  }

  @Get()
  findAll(
    @Query() query: QueryPostsDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.posts.findAll(query, user);
  }

  @Get(":id")
  findOne(
    @Param("id", ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.posts.findOne(id, user);
  }

  @Delete(":id")
  remove(
    @Param("id", ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.posts.remove(id, user);
  }
}