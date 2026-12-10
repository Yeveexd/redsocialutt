import {
  BadRequestException,
  Controller,
  Get,
  NotFoundException,
  Post,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import type { Request, Response } from 'express'
import { CurrentUser } from '../auth/current-user.decorator.js'
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js'
import type { AuthenticatedUser } from '../auth/authenticated-user.js'
import { AVATAR_PREFIXES, StorageService } from './storage.services.js'

type ArchivoSubido = {
  buffer: Buffer
  mimetype: string
  originalname: string
}

@Controller('storage')
export class StorageController {
  constructor(private readonly storage: StorageService) {}

  @Post('upload')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }))
  async upload(
    @UploadedFile() file: ArchivoSubido,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    if (!file) throw new BadRequestException('Falta el archivo')
    const permitido = file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')
    if (!permitido) throw new BadRequestException('Solo imágenes o videos')

    const key = await this.storage.subir(
      `avatares/${user.id}/${Date.now()}-${file.originalname.replace(/[^\w.-]/g, '_').slice(-80)}`,
      file.buffer,
      file.mimetype,
    )
    // URL permanente: /storage/file/<key> genera una URL firmada nueva en cada visita.
    return { key, url: this.storage.urlPermanente(key) }
  }

  /**
   * GET /storage/file/<key> — redirige a una URL firmada recién generada.
   * Es pública (la usan las etiquetas <img>), así que solo sirve fotos de perfil.
   */
  @Get('file/*path')
  async file(@Req() req: Request, @Res() res: Response) {
    const prefijo = '/storage/file/'
    const inicio = req.path.indexOf(prefijo)
    const key = inicio >= 0 ? decodeURIComponent(req.path.slice(inicio + prefijo.length)) : ''
    const esAvatar = AVATAR_PREFIXES.some((p) => key.startsWith(p))
    if (!key || key.includes('..') || !esAvatar) throw new NotFoundException('Archivo no encontrado')

    const url = await this.storage.urlFirmada(key)
    res.setHeader('Cache-Control', 'private, max-age=3000')
    return res.redirect(302, url)
  }
}
