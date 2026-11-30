const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export const esc = (value: string) => value.replace(/[&<>"']/g, (char) => ESCAPES[char]);

export type EmailContent = {
  title: string;
  preheader: string;
  heading: string;
  paragraphs: string[];
  cta?: { label: string; url: string };
  image?: { url: string; alt: string };
  unsubscribeUrl?: string;
};

const FONT = "Arial,Helvetica,sans-serif";

export function renderEmail(content: EmailContent) {
  const paragraphs = content.paragraphs
    .map(
      (paragraph) =>
        `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#0E1A33;">${esc(paragraph).replace(/\n/g, "<br>")}</p>`
    )
    .join("");

  const image =
    content.image && /^https:\/\//i.test(content.image.url)
      ? `<img src="${esc(content.image.url)}" alt="${esc(content.image.alt)}" width="536" style="display:block;width:100%;max-width:536px;height:auto;border-radius:12px;margin:0 0 20px;">`
      : "";

  const cta = content.cta
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0;"><tr><td style="background:#0066FF;border-radius:10px;"><a href="${esc(content.cta.url)}" style="display:inline-block;padding:14px 24px;font-family:${FONT};font-size:16px;font-weight:700;color:#FFFFFF;text-decoration:none;">${esc(content.cta.label)}</a></td></tr></table>`
    : "";

  const unsubscribe = content.unsubscribeUrl
    ? `<p style="margin:12px 0 0;font-size:12px;line-height:1.5;color:#6B7280;">Tu ne veux plus recevoir nos e-mails promotionnels ? <a href="${esc(content.unsubscribeUrl)}" style="color:#6B7280;">Se désabonner</a></p>`
    : "";

  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(content.title)}</title></head><body style="margin:0;padding:0;background:#F6F8FB;"><span style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(content.preheader)}</span><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F6F8FB;"><tr><td align="center" style="padding:24px 12px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;"><tr><td style="padding:0 0 16px;font-family:${FONT};font-size:20px;font-weight:700;color:#0E1A33;">BoostCentral</td></tr><tr><td style="background:#FFFFFF;border-radius:16px;border-top:4px solid #FF6600;padding:32px 28px;font-family:${FONT};"><h1 style="margin:0 0 20px;font-size:24px;line-height:1.25;color:#0E1A33;">${esc(content.heading)}</h1>${image}${paragraphs}${cta}</td></tr><tr><td style="padding:16px 8px;font-family:${FONT};font-size:12px;line-height:1.5;color:#6B7280;">Boost Central${unsubscribe}</td></tr></table></td></tr></table></body></html>`;

  const text = [
    content.heading,
    "",
    ...content.paragraphs,
    ...(content.cta ? ["", `${content.cta.label} : ${content.cta.url}`] : []),
    ...(content.unsubscribeUrl ? ["", `Se désabonner : ${content.unsubscribeUrl}`] : []),
    "",
    "Boost Central",
  ].join("\n");

  return { html, text };
}
