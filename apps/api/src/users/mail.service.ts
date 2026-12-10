import { Injectable } from "@nestjs/common";

@Injectable()
export class MailService {
  async enviarCodigo(correo: string, codigo: string) {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.MAIL_FROM ?? "Coyotegram <onboarding@resend.dev>";

    if (!apiKey) {
      if (process.env.NODE_ENV === "production") {
        console.error("Falta RESEND_API_KEY: no se pudo enviar el código de recuperación");
      } else {
        console.warn(`Código de recuperación para ${correo}: ${codigo}`);
      }
      return;
    }

    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: correo,
          subject: "Recuperación de contraseña - Coyotegram",
          html: `<p>Tu código para restablecer la contraseña es <b>${codigo}</b>.</p><p>Vence en 15 minutos. Si no lo solicitaste, ignora este correo.</p>`,
        }),
      });

      if (!res.ok) {
        console.error("No se pudo enviar el correo de recuperación");
      }
    } catch {
      console.error("No se pudo enviar el correo de recuperación");
    }
  }
}
