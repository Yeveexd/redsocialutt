DROP TABLE IF EXISTS "verificaciones_email";

CREATE TABLE "verificaciones_email" (
    "id" SERIAL NOT NULL,
    "usuario_id" UUID NOT NULL,
    "codigo_hash" TEXT NOT NULL,
    "expiracion" TIMESTAMPTZ(6) NOT NULL,
    "intentos" INTEGER NOT NULL DEFAULT 0,
    "verificado" BOOLEAN NOT NULL DEFAULT false,
    "creado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "verificaciones_email_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "verificaciones_email_usuario_id_idx" ON "verificaciones_email"("usuario_id");

ALTER TABLE "verificaciones_email"
    ADD CONSTRAINT "verificaciones_email_usuario_id_fkey"
    FOREIGN KEY ("usuario_id") REFERENCES "USUARIOS"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
