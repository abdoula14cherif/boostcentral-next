import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { env } from "@/lib/env";
import { logger } from "@/lib/logger";

export const mailConfigured = Boolean(env.SMTP_USER && env.SMTP_PASSWORD);

let transporter: Transporter | null = null;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
      pool: true,
      maxConnections: 3,
      connectionTimeout: 10_000,
      socketTimeout: 20_000,
    });
  }
  return transporter;
}

export type OutgoingMail = {
  to: string;
  subject: string;
  html: string;
  text: string;
  headers?: Record<string, string>;
};

export async function sendMail(message: OutgoingMail): Promise<boolean> {
  if (!mailConfigured) {
    logger.warn("mail.skipped_not_configured", { subject: message.subject });
    return false;
  }

  try {
    await getTransporter().sendMail({ from: `"Boost Central" <${env.SMTP_USER}>`, ...message });
    return true;
  } catch (error) {
    logger.error("mail.send_failed", {
      subject: message.subject,
      message: error instanceof Error ? error.message : "unknown",
    });
    return false;
  }
}
