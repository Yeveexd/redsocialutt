-- Verificación de correo al registrarse
ALTER TABLE "USUARIOS" ADD COLUMN IF NOT EXISTS "correo_verificado" BOOLEAN NOT NULL DEFAULT false;

-- Las cuentas que ya existían se dan por verificadas para no bloquearlas
UPDATE "USUARIOS" SET "correo_verificado" = true;

-- Separar los códigos de verificación de los de recuperación de contraseña
ALTER TABLE "verificaciones_email" ADD COLUMN IF NOT EXISTS "proposito" VARCHAR(20) NOT NULL DEFAULT 'recuperacion';
