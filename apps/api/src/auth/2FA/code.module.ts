import { Resend } from "resend";

const resend = new Resend(process.env.EMAIL_TOKEN);

resend.emails.send({
  from: "onboarding@resend.dev",
  to: "joelcabrales.cb@gmail.com",
  subject: "Hello World",
  html: "<p>Congrats on sending your <strong>first email</strong>!</p>",
});
