// DataKnights site worker: serves the static site and handles the contact form.
import { EmailMessage } from "cloudflare:email";

const MAX = { name: 100, email: 200, company: 150, ai_tool: 100, question: 2000 };

function clean(v, n) {
  return String(v ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, n);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/contact") return env.ASSETS.fetch(request);
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });

    let form;
    try { form = await request.formData(); } catch { return new Response("Bad request", { status: 400 }); }

    // Honeypot: bots fill hidden fields. Pretend success.
    if (clean(form.get("website"), 10)) return Response.json({ ok: true });

    const d = {};
    for (const k of Object.keys(MAX)) d[k] = clean(form.get(k), MAX[k]);
    d.question = String(form.get("question") ?? "").trim().slice(0, MAX.question);
    if (!d.name || !d.question || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) {
      return Response.json({ ok: false, error: "missing fields" }, { status: 400 });
    }

    const from = env.FROM_EMAIL || "form@dataknights.my";
    const to = env.TO_EMAIL;
    if (!to) return Response.json({ ok: false, error: "not configured" }, { status: 500 });

    const body = [
      "New Get started request from dataknights.my",
      "",
      `Name: ${d.name}`,
      `Email: ${d.email}`,
      `Company: ${d.company || "-"}`,
      `AI tool: ${d.ai_tool || "-"}`,
      "",
      "Question:",
      d.question,
    ].join("\r\n");

    const raw = [
      `From: DataKnights website <${from}>`,
      `To: ${to}`,
      `Reply-To: ${d.email}`,
      `Subject: New enquiry: ${d.name}${d.company ? " (" + d.company + ")" : ""}`,
      `Message-ID: <${crypto.randomUUID()}@dataknights.my>`,
      `Date: ${new Date().toUTCString()}`,
      "MIME-Version: 1.0",
      "Content-Type: text/plain; charset=utf-8",
      "Content-Transfer-Encoding: 8bit",
      "",
      body,
    ].join("\r\n");

    try {
      await env.SEND_EMAIL.send(new EmailMessage(from, to, raw));
    } catch (err) {
      console.error("send failed", err);
      return Response.json({ ok: false }, { status: 502 });
    }
    return Response.json({ ok: true });
  },
};
