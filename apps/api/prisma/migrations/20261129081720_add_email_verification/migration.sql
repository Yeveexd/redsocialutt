-- AlterTable
ALTER TABLE "USUARIOS" ADD COLUMN     "EMAIL_VERIFICADO" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "verificaciones_email" (
    "id" SERIAL NOT NULL,
    "usuario_id" INTEGER NOT NULL,
    "codigo_hash" TEXT NOT NULL,
    "expiracion" TIMESTAMP(3) NOT NULL,
    "intentos" INTEGER NOT NULL DEFAULT 0,
    "verificado" BOOLEAN NOT NULL DEFAULT false,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "verificaciones_email_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "verificaciones_email_usuario_id_idx" ON "verificaciones_email"("usuario_id");
