import { Body, Controller, Get, Headers, Post } from "@nestjs/common";
import { AuthService } from "../auth/auth.service.js";
import { PostsService } from "./posts.service.js";

interface CreatePostBody {
  contenido?: unknown;
}

@Controller("posts")
export class PostsController {
  constructor(
    private readonly postsService: PostsService,
    private readonly authService: AuthService,
  ) {}

  @Get()
  findRecent() {
    return this.postsService.findRecent();
  }

  @Post()
  async create(
    @Body() body: CreatePostBody,
    @Headers("authorization") authorization?: string,
  ) {
    const { user } = await this.authService.verifyAccessToken(authorization);
    return this.postsService.createPost(user.id, body?.contenido);
  }
}
