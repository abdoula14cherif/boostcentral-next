import "server-only";
import { z } from "zod";

const schema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(20),
  SUPABASE_SERVICE_KEY: z.string().min(20),
  SOLEASPAY_WEBHOOK_SECRET: z.string().min(16).optional(),
  CRON_SECRET: z.string().min(16),
  ADMIN_EMAIL: z.string().email(),
  NEXT_PUBLIC_SITE_URL: z.string().url(),
  BOOSTCI_API_KEY: z.string().min(8).optional(),
  BOOSTCI_API_URL: z.string().url().default("https://boostci.com/api/v2"),
  SMTP_HOST: z.string().default("smtp.gmail.com"),
  SMTP_PORT: z.coerce.number().default(465),
  SMTP_USER: z.string().email().optional(),
  SMTP_PASSWORD: z.string().min(8).optional(),
  SOLEASPAY_API_KEY: z.string().min(10).optional(),
  SOLEASPAY_CHECKOUT_URL: z.string().url().default("https://pay.soleaspay.com"),
});

export const env = schema.parse(process.env);
