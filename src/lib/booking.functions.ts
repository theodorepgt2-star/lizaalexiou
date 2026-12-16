import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { ADMIN_EMAIL, getService } from "./services";
import { checkContact } from "./contact";
import { addDays, athensDateStr, athensToUtc, isStartAvailable, HORIZON_DAYS, type Interval } from "./availability";

async function loadBusy(fromMs: number, toMs: number): Promise<Interval[]> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const fromIso = new Date(fromMs).toISOString();
  const toIso = new Date(toMs).toISOString();
  const [b, k] = await Promise.all([
    supabaseAdmin.from("bookings").select("starts_at, ends_at").in("status", ["pending", "confirmed"]).lt("starts_at", toIso).gt("ends_at", fromIso),
    supabaseAdmin.from("blocked_times").select("starts_at, ends_at").lt("starts_at", toIso).gt("ends_at", fromIso),
  ]);
  if (b.error) throw new Error(b.error.message);
  if (k.error) throw new Error(k.error.message);
  return [...b.data, ...k.data].map((r) => ({ start: Date.parse(r.starts_at), end: Date.parse(r.ends_at) }));
}

/** Busy intervals only (no personal data) for the booking horizon. */
export const getBusy = createServerFn({ method: "GET" }).handler(async () => {
  const now = Date.now();
  const today = athensDateStr(now);
  const busy = await loadBusy(now - 86400000, athensToUtc(addDays(today, HORIZON_DAYS + 1), "23:59"));
  return { busy, now };
});

const schema = z
  .object({
    serviceId: z.string(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    time: z.string().regex(/^\d{2}:\d{2}$/),
    name: z.string().trim().min(1).max(100),
    contact: z.string().trim().max(200).default(""),
    nailArt: z.boolean().default(false),
    comment: z.string().trim().max(1000).optional().default(""),
  })
  .refine((v) => checkContact(v.contact).ok, { message: "contact" });

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

async function sendEmail(to: string, subject: string, html: string, replyTo?: string) {
  const key = process.env["RESEND_API_KEY"];
  if (!key) return;
  const from = process.env["RESEND_FROM"] || "LIZA Nails Salon <onboarding@resend.dev>";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject, html, ...(replyTo ? { reply_to: replyTo } : {}) }),
  });
  if (!res.ok) console.error(`Resend failed [${res.status}]: ${await res.text()}`);
}

export const requestBooking = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => schema.parse(d))
  .handler(async ({ data }) => {
    const service = getService(data.serviceId);
    if (!service) return { ok: false as const, reason: "invalid" as const };
    const now = Date.now();
    const start = athensToUtc(data.date, data.time);
    const end = start + service.durationMin * 60000;
    const busy = await loadBusy(start, end);
    if (!isStartAvailable(data.date, data.time, service.durationMin, busy, now)) {
      return { ok: false as const, reason: "taken" as const };
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { phone, email } = checkContact(data.contact);
    const { data: row, error } = await supabaseAdmin
      .from("bookings")
      .insert({
        service: service.title,
        booking_date: data.date,
        start_time: data.time,
        duration_min: service.durationMin,
        starts_at: new Date(start).toISOString(),
        ends_at: new Date(end).toISOString(),
        customer_name: data.name,
        customer_phone: phone || null,
        customer_email: email || null,
        nail_art: data.nailArt,
        comment: data.comment || null,
      })
      .select("id")
      .single();
    if (error) {
      // 23P01 = exclusion constraint: someone booked the same time a moment ago
      if (error.code === "23P01") return { ok: false as const, reason: "taken" as const };
      console.error(error);
      throw new Error("Κάτι πήγε στραβά. Δοκίμασε ξανά.");
    }

    const [y, m, d] = data.date.split("-") as [string, string, string];
    const when = `${d}/${m}/${y} στις ${data.time}`;
    const rows: [string, string][] = [
      ["Υπηρεσία", `${service.title} (€${service.price}, ${service.durationLabel})`],
      ["Ημερομηνία", when],
      ["Όνομα", data.name],
      ["Τηλέφωνο ή email", data.contact],
      ["Nail art / 3D / strass", data.nailArt ? "Ναι" : "Όχι"],
      ["Σχόλιο", data.comment || "-"],
    ];
    const table = `<table cellpadding="6">${rows.map(([k, v]) => `<tr><td><b>${esc(k)}</b></td><td>${esc(v)}</td></tr>`).join("")}</table>`;
    try {
      await sendEmail(ADMIN_EMAIL, `Νέο αίτημα ραντεβού: ${service.title} – ${when}`, `<h2>Νέο αίτημα ραντεβού</h2>${table}<p>Επιβεβαίωσε ή ακύρωσε από τη σελίδα /admin.</p>`, email || undefined);
      if (email) {
        await sendEmail(email, "Το αίτημα ραντεβού σου – LIZA Nails Salon", `<h2>Το ραντεβού σου ζητήθηκε!</h2><p>Θα λάβεις επιβεβαίωση σύντομα.</p>${table}`);
      }
    } catch (e) {
      console.error("email error", e);
    }
    return { ok: true as const, id: row.id };
  });
