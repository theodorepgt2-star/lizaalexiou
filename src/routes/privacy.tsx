import { createFileRoute, Link } from "@tanstack/react-router";
import { PrivacySettingsLink } from "@/components/site/ConsentBanner";

const TITLE = "Πολιτική απορρήτου & επιλογές | LIZA Nails Salon";
const DESCRIPTION = "Πώς το LIZA Nails Salon χειρίζεται τα στοιχεία σου και τις επιλογές απορρήτου.";

export const Route = createFileRoute("/privacy")({
  staticData: { sitemap: true },
  head: () => ({ meta: [
    { title: TITLE }, { name: "description", content: DESCRIPTION },
    { property: "og:title", content: TITLE }, { property: "og:description", content: DESCRIPTION },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return <main className="mx-auto max-w-3xl px-5 py-10 md:py-16">
    <Link to="/" className="inline-flex min-h-12 items-center text-primary underline">← LIZA Nails Salon</Link>
    <h1 className="mt-5 text-4xl">Πολιτική απορρήτου</h1>
    <p className="mt-3 text-sm text-muted-foreground">Τελευταία ενημέρωση: 20 Νοεμβρίου 2026</p>
    <div className="mt-8 space-y-8 text-base leading-relaxed [&_h2]:mb-3 [&_h2]:text-2xl [&_p+p]:mt-3">
      <section><h2>Τι στοιχεία συλλέγουμε</h2><p>Η σελίδα δεν έχει βάση δεδομένων και δεν αποθηκεύει στοιχεία φόρμας. Ό,τι γράψεις στη φόρμα επικοινωνίας μένει στη δική σου συσκευή και στέλνεται μόνο αν το στείλεις εσύ στο Instagram.</p></section>
      <section><h2>Αποθήκευση στη συσκευή σου</h2><p>Η επιλογή σου για τα cookies αποθηκεύεται τοπικά στο πρόγραμμα περιήγησής σου.</p></section>
      <section><h2>Εξωτερικές υπηρεσίες</h2><p>Οι γραμματοσειρές φορτώνονται από Google Fonts, οπότε η Google λαμβάνει τα τεχνικά στοιχεία του αιτήματος, όπως διεύθυνση IP και πρόγραμμα περιήγησης. Αν ανοίξεις τον σύνδεσμο Instagram, ισχύει η πολιτική του Instagram.</p></section>
      <section><h2>Επικοινωνία</h2><p>Για ερωτήσεις σχετικά με το απόρρητο, γράψε μας στο Instagram.</p></section>
    </div>
  </main>;
}