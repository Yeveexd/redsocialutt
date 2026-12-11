import { Injectable } from "@nestjs/common";

export type TipoCorreo = "recuperacion" | "verificacion";

const PLANTILLAS: Record<TipoCorreo, { asunto: string; html: (codigo: string) => string }> = {
  recuperacion: {
    asunto: "Recuperación de contraseña - Coyotegram",
    html: (codigo) =>
      `<p>Tu código para restablecer la contraseña es <b>${codigo}</b>.</p><p>Vence en 15 minutos. Si no lo solicitaste, ignora este correo.</p>`,
  },
  verificacion: {
    asunto: "Verifica tu correo - Coyotegram",
    html: (codigo) =>
      `<p>¡Bienvenido a Coyotegram!</p><p>Tu código de verificación es <b style="font-size:20px;letter-spacing:3px">${codigo}</b>.</p><p>Vence en 15 minutos. Si no creaste una cuenta, ignora este correo.</p>`,
  },
};

@Injectable()
export class MailService {
  async enviarCodigo(correo: string, codigo: string, tipo: TipoCorreo = "recuperacion") {
    const plantilla = PLANTILLAS[tipo];
    const from = process.env.MAIL_FROM ?? "Coyotegram <onboarding@resend.dev>";
    const remitente = this.parsearRemitente(from);

    if (!remitente) {
      console.error(
        `MAIL_FROM inválido: "${from}". Debe tener el formato "Nombre <correo@dominio.com>".`,
      );
      return;
    }

    const brevoKey = process.env.BREVO_API_KEY;
    if (brevoKey) {
      await this.enviarBrevo(brevoKey, remitente, correo, plantilla.asunto, plantilla.html(codigo));
      return;
    }

    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      await this.enviarResend(resendKey, remitente, correo, plantilla.asunto, plantilla.html(codigo));
      return;
    }

    if (process.env.NODE_ENV === "production") {
      console.error(
        "Falta BREVO_API_KEY o RESEND_API_KEY: no se pudo enviar el código por correo",
      );
    } else {
      console.warn(`Código de ${tipo} para ${correo}: ${codigo}`);
    }
  }

  private parsearRemitente(valor: string) {
    const texto = valor.trim();
    const conNombre = texto.match(/^(.*?)\s*<([^<>@\s]+@[^<>@\s]+\.[^<>@\s]+)>$/);

    if (conNombre) {
      return { name: conNombre[1].trim() || "Coyotegram", email: conNombre[2] };
    }

    if (/^[^<>@\s]+@[^<>@\s]+\.[^<>@\s]+$/.test(texto)) {
      return { name: "Coyotegram", email: texto };
    }

    return null;
  }

  private async enviarResend(
    key: string,
    remitente: { name: string; email: string },
    correo: string,
    asunto: string,
    contenido: string,
  ) {
    await this.post(
      "https://api.resend.com/emails",
      { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      {
        from: `${remitente.name} <${remitente.email}>`,
        to: correo,
        subject: asunto,
        html: contenido,
      },
      "Resend",
    );
  }

  private async enviarBrevo(
    key: string,
    remitente: { name: string; email: string },
    correo: string,
    asunto: string,
    contenido: string,
  ) {
    await this.post(
      "https://api.brevo.com/v3/smtp/email",
      { "api-key": key, "Content-Type": "application/json", accept: "application/json" },
      {
        sender: { name: remitente.name, email: remitente.email },
        to: [{ email: correo }],
        subject: asunto,
        htmlContent: contenido,
      },
      "Brevo",
    );
  }

  private async post(
    url: string,
    headers: Record<string, string>,
    body: unknown,
    proveedor: string,
  ) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const detalle = await res.text().catch(() => "");
        console.error(`${proveedor} rechazó el correo (${res.status}): ${detalle}`);
      }
    } catch {
      console.error(`No se pudo conectar con ${proveedor}`);
    }
  }
}
