// Central place to edit services, prices and durations.
export type ServiceId = "xtista" | "syntirisi" | "gel-tips" | "imimonimo";

export interface Service {
  id: ServiceId;
  title: string;
  description: string;
  durationMin: number;
  durationLabel: string;
  price: number;
  badge?: string;
}

export const SERVICES: Service[] = [
  {
    id: "xtista",
    title: "Χτιστά νύχια",
    description: "Ανθεκτικά, κομψά νύχια στο σχήμα και μήκος που θέλεις.",
    durationMin: 180,
    durationLabel: "~3 ώρες",
    price: 35,
    badge: "Η πιο δημοφιλής",
  },
  {
    id: "syntirisi",
    title: "Συντήρηση",
    description: "Ανανέωση και γέμισμα για να μένουν τα νύχια σου άψογα.",
    durationMin: 120,
    durationLabel: "~2 ώρες",
    price: 25,
  },
  {
    id: "gel-tips",
    title: "Gel tips",
    description: "Γρήγορο μήκος με tips και τέλειο φινίρισμα gel.",
    durationMin: 60,
    durationLabel: "~1 ώρα",
    price: 15,
  },
  {
    id: "imimonimo",
    title: "Ημιμόνιμο",
    description: "Λαμπερό χρώμα που κρατάει, στα φυσικά σου νύχια.",
    durationMin: 60,
    durationLabel: "~1 ώρα",
    price: 15,
  },
];

export const getService = (id: string) => SERVICES.find((s) => s.id === id);

export const ADMIN_EMAIL = "owner@example.com"; // TODO: set the salon email
export const INSTAGRAM_URL = "https://instagram.com/nai.lsbylizaalexiou";

// Add real reviews here; the section stays hidden while empty.
export const REVIEWS: { name: string; text: string }[] = [];
