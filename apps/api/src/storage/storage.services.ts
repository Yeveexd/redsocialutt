import 'dotenv/config'
import { Injectable, Logger } from '@nestjs/common'
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { mkdir, unlink, writeFile } from 'node:fs/promises'
import { dirname, join, resolve, sep } from 'node:path'

/** Carpeta donde se guardan los archivos cuando S3 no está configurado. */
export const LOCAL_UPLOADS_DIR = resolve(process.env.UPLOADS_DIR ?? join(process.cwd(), 'uploads'))
export const LOCAL_UPLOADS_PREFIX = '/uploads'

/**
 * Sube archivos a S3 si las variables S3_* están configuradas.
 * Si no lo están, los guarda en disco (LOCAL_UPLOADS_DIR) y la API los sirve
 * en /uploads, para que el desarrollo local funcione sin bucket.
 */
@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name)
  private readonly bucket = process.env.S3_BUCKET
  private readonly usaS3 = !!(
    process.env.S3_BUCKET &&
    process.env.S3_ACCESS_KEY_ID &&
    process.env.S3_SECRET_ACCESS_KEY
  )
  private readonly publicBaseUrl = (
    process.env.API_PUBLIC_URL ?? `http://localhost:${process.env.PORT ?? 8000}`
  ).replace(/\/+$/, '')

  private readonly s3 = this.usaS3
    ? new S3Client({
        region: process.env.S3_REGION,
        endpoint: process.env.S3_ENDPOINT || undefined,
        forcePathStyle: !!process.env.S3_ENDPOINT,
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID!,
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
        },
      })
    : null

  constructor() {
    if (!this.usaS3) {
      this.logger.warn(
        `S3 no está configurado (faltan S3_BUCKET / S3_ACCESS_KEY_ID / S3_SECRET_ACCESS_KEY). ` +
          `Los archivos se guardarán en ${LOCAL_UPLOADS_DIR}`,
      )
    }
  }

  async subir(key: string, body: Buffer, contentType: string) {
    if (this.s3) {
      await this.s3.send(
        new PutObjectCommand({ Bucket: this.bucket, Key: key, Body: body, ContentType: contentType }),
      )
      return key
    }

    const destino = this.rutaLocal(key)
    await mkdir(dirname(destino), { recursive: true })
    await writeFile(destino, body)
    return key
  }

  async urlFirmada(key: string, segundos = 3600) {
    if (this.s3) {
      return getSignedUrl(
        this.s3,
        new GetObjectCommand({ Bucket: this.bucket, Key: key }),
        { expiresIn: segundos },
      )
    }
    const ruta = key.split('/').map(encodeURIComponent).join('/')
    return `${this.publicBaseUrl}${LOCAL_UPLOADS_PREFIX}/${ruta}`
  }

  /** URL que no caduca: la API la resuelve en GET /storage/file/<key>. */
  urlPermanente(key: string) {
    const ruta = key.split('/').map(encodeURIComponent).join('/')
    return `${this.publicBaseUrl}/storage/file/${ruta}`
  }

  async borrar(key: string) {
    if (this.s3) {
      await this.s3.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }))
      return
    }
    await unlink(this.rutaLocal(key)).catch(() => undefined)
  }

  /** Ruta absoluta dentro de LOCAL_UPLOADS_DIR; rechaza claves con "..". */
  private rutaLocal(key: string) {
    const destino = resolve(LOCAL_UPLOADS_DIR, key)
    if (!destino.startsWith(LOCAL_UPLOADS_DIR + sep)) {
      throw new Error(`Clave de archivo inválida: ${key}`)
    }
    return destino
  }
}
