// One contact field: the customer types either a phone number or an email.
// Both the form and the server read this so they never disagree.

export interface ContactCheck {
  ok: boolean;
  phone: string;
  email: string;
  reason: "empty" | "email" | "phone" | null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PHONE_DIGITS = 6;

export function checkContact(raw: string): ContactCheck {
  const value = (raw || "").trim();
  if (!value) return { ok: false, phone: "", email: "", reason: "empty" };
  if (value.includes("@")) {
    return EMAIL_RE.test(value)
      ? { ok: true, phone: "", email: value, reason: null }
      : { ok: false, phone: "", email: "", reason: "email" };
  }
  const digits = value.replace(/\D/g, "");
  return digits.length >= MIN_PHONE_DIGITS
    ? { ok: true, phone: value, email: "", reason: null }
    : { ok: false, phone: "", email: "", reason: "phone" };
}

export const CONTACT_MSG: Record<NonNullable<ContactCheck["reason"]>, string> = {
  empty: "Συμπλήρωσε τηλέφωνο ή email για να σου στείλουμε επιβεβαίωση.",
  email: "Αυτή η email δεν φαίνεται σωστή. Δοκίμασε ξανά.",
  phone: "Αυτός ο αριθμός δεν φαίνεται σωστός. Δοκίμασε ξανά.",
};
