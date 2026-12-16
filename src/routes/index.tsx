import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check, Clock, Instagram, MapPin, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ContactForm } from "@/components/site/ContactForm";
import { StickyCta } from "@/components/site/StickyCta";
import { Reveal } from "@/components/site/Reveal";
import { INSTAGRAM_URL, REVIEWS, SERVICES } from "@/lib/services";
const logo = { url: "/images/logo.jpg" };

function scrollToContact() {
  document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

const TITLE = "LIZA Nails Salon | Nail Art – Χτιστά & 3D Nail Art";
const DESC = "Χτιστά νύχια, ημιμόνιμο, gel tips και nail art με 3D λουλούδια και κρύσταλλα. Στείλε μας μήνυμα στο Instagram.";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "LIZA Nails Salon",
  description: DESC,
  url: "https://liza-nails.example/",
  inLanguage: "el-GR",
  sameAs: [INSTAGRAM_URL],
};

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(jsonLd) }],
  }),
  component: Index,
});

const GALLERY = [
  { src: logo.url, alt: "Φωτογραφία έργου (θα προστεθεί)", n: 1 },
  { src: logo.url, alt: "Φωτογραφία έργου (θα προστεθεί)", n: 2 },
  { src: logo.url, alt: "Φωτογραφία έργου (θα προστεθεί)", n: 3 },
];

function Index() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Services />
        <Gallery />
        <Reviews />
        <HowItWorks />
        <ContactSection />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
      <StickyCta />
    </>
  );
}

function Header() {
  return (
    <header className="absolute inset-x-0 top-0 z-30">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))]">
        <a href="#hero" className="flex min-w-0 items-center gap-2">
          <img src={logo.url} alt="Λογότυπο LIZA Nails Salon" width={48} height={48} className="size-12 shrink-0 rounded-full" />
          <span className="truncate font-serif text-lg">LIZA Nails Salon</span>
        </a>
        <Button variant="soft" size="sm" className="h-10 shrink-0 bg-background/60 px-4 backdrop-blur" onClick={scrollToContact}>Επικοινωνία</Button>
      </div>
    </header>
  );
}

function TrustLine() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-foreground/85">
            <li className="flex items-center gap-1.5"><Clock className="size-3.5 text-primary" />Καθημερινές 15:00–19:00, ΣΚ από 10:00</li>
      <li className="flex items-center gap-1.5"><Check className="size-3.5 text-primary" />Επιβεβαίωση σύντομα</li>
    </ul>
  );
}

function Hero() {
  return (
    <section id="hero" className="relative flex min-h-svh items-end overflow-hidden md:items-center">
      <div aria-hidden className="absolute inset-0 bg-gradient-rose opacity-40" />
      <div className="absolute inset-0 hero-overlay md:hidden" />
      <div className="absolute inset-0 hidden hero-overlay-desktop md:block" />
      <div className="relative mx-auto w-full max-w-6xl px-5 pb-[max(1.75rem,env(safe-area-inset-bottom))] md:pb-0">
        <div className="max-w-xl space-y-4">
          <p className="eyebrow">Nail Artist</p>
          <h1 className="text-[2.35rem] leading-[1.05] sm:text-5xl md:text-6xl">
            Νύχια που φαίνονται <span className="text-gradient italic">τέλεια</span>, όσο τα όσο ονειρεύτηκες.
          </h1>
          <p className="text-base text-foreground/85 md:text-lg">Χτιστά, ημιμόνιμο και nail art με 3D λουλούδια και σχέδια.</p>
          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:gap-5">
            <Button variant="hero" size="xl" onClick={scrollToContact} className="w-full sm:w-auto">
              <Instagram className="!size-5" /> Στείλε μήνυμα
            </Button>
            <a href="#gallery" className="text-center text-sm text-primary underline-offset-4 hover:underline">Δες τα έργα μου</a>
          </div>
          <TrustLine />
        </div>
      </div>
    </section>
  );
}

function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <div className="mb-8 max-w-2xl">
      <p className="eyebrow mb-2">{eyebrow}</p>
      <h2 className="text-4xl md:text-5xl">{title}</h2>
      {sub && <p className="mt-3 text-muted-foreground">{sub}</p>}
    </div>
  );
}

function Services() {
  return (
    <section id="services" className="mx-auto max-w-6xl px-5 py-16 md:py-24">
      <Reveal><SectionHead eyebrow="Υπηρεσίες" title="Τιμές & διάρκεια" /></Reveal>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SERVICES.map((s) => (
          <Reveal key={s.id}>
            <article className={`relative flex h-full flex-col rounded-3xl border bg-card p-6 ${s.badge ? "border-primary/60 shadow-glow" : ""}`}>
              {s.badge && <span className="absolute -top-3 left-6 rounded-full bg-gradient-rose px-3 py-1 text-xs font-semibold text-primary-foreground">{s.badge}</span>}
              <h3 className="text-2xl">{s.title}</h3>
              <p className="mt-2 flex-1 text-sm text-muted-foreground">{s.description}</p>
              <div className="mt-5 flex items-end justify-between">
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground"><Clock className="size-4" />{s.durationLabel}</span>
                <span className="font-serif text-4xl text-primary">€{s.price}</span>
              </div>
              <Button variant={s.badge ? "hero" : "soft"} size="touch" className="mt-5 w-full" onClick={scrollToContact}>Ρώτα για αυτή την υπηρεσία</Button>
            </article>
          </Reveal>
        ))}
      </div>
      <Reveal>
        <p className="mt-8 flex items-start gap-2 rounded-2xl border border-dashed p-4 text-sm text-foreground/85">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
          Θες nail art, 3D λουλούδια ή strass; Στείλε μήνυμα και τα συζητάμε.
        </p>
      </Reveal>
    </section>
  );
}

function Gallery() {
  const [open, setOpen] = useState<number | null>(null);
  const current = open !== null ? GALLERY[open] : undefined;
  return (
    <section id="gallery" className="mx-auto max-w-6xl px-5 py-16 md:py-24">
      <Reveal><SectionHead eyebrow="Gallery" title="Τα έργα μου" /></Reveal>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
        {GALLERY.map((g, i) => (
          <Reveal key={g.n} className={i === 2 ? "col-span-2 md:col-span-1" : ""}>
            <button type="button" onClick={() => setOpen(i)} className="block w-full overflow-hidden rounded-2xl" aria-label={`Μεγέθυνση: ${g.alt}`}>
              <img src={g.src} alt={g.alt} loading="lazy" decoding="async" className={`w-full object-cover transition duration-500 hover:scale-105 ${i === 2 ? "aspect-[4/3] md:aspect-[3/4]" : "aspect-[3/4]"}`} />
            </button>
            <Button variant="soft" size="touch" className="mt-2 w-full text-sm" onClick={scrollToContact}>Θέλω κάτι τέτοιο</Button>
          </Reveal>
        ))}
      </div>
      <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex min-h-12 items-center gap-2 text-primary hover:underline">
        <Instagram className="size-5" /> Περισσότερα στο Instagram
      </a>
      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-[95vw] border-none bg-transparent p-0 shadow-none sm:max-w-2xl">
          <DialogTitle className="sr-only">Φωτογραφία {current?.n ?? ""}</DialogTitle>
          {current && <img src={current.src} alt={current.alt} className="max-h-[85svh] w-full rounded-2xl object-contain" />}
        </DialogContent>
      </Dialog>
    </section>
  );
}

function Reviews() {
  if (REVIEWS.length === 0) return null;
  return (
    <section id="reviews" className="mx-auto max-w-6xl px-5 py-16">
      <SectionHead eyebrow="Κριτικές" title="Τι λένε οι πελάτισσες" />
      <div className="grid gap-4 md:grid-cols-3">
        {REVIEWS.map((r) => (
          <blockquote key={r.name} className="rounded-3xl border bg-card p-6"><p>“{r.text}”</p><footer className="mt-3 text-sm text-primary">{r.name}</footer></blockquote>
        ))}
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = ["Στέλνεις μήνυμα", "Συζητάτε την ώρα στο Instagram", "Παίρνεις επιβεβαίωση"];
  return (
    <section className="mx-auto max-w-6xl px-5 pt-8">
      <Reveal>
        <ol className="grid gap-3 sm:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s} className="flex items-center gap-3 rounded-2xl bg-card px-4 py-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-rose font-serif text-lg text-primary-foreground">{i + 1}</span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}

function ContactSection() {
  return (
    <section id="contact" className="scroll-mt-4 px-5 py-14 md:py-20">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 text-center">
          <p className="eyebrow mb-2">Επικοινωνία</p>
          <h2 className="text-4xl md:text-5xl">Γράψε μας</h2>
        </div>
        <div className="rounded-[2rem] border bg-card p-6 md:p-10">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}

const FAQ = [
  { q: "Πόση ώρα κρατάει κάθε υπηρεσία;", a: "Χτιστά περίπου 3 ώρες, συντήρηση περίπου 2 ώρες, gel tips και ημιμόνιμο περίπου 1 ώρα." },
  { q: "Πού βρίσκεστε;", a: "Η διεύθυνση δίνεται μέσω Instagram μετά το μήνυμά σου." },
];

function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl px-5 py-16">
      <Reveal><SectionHead eyebrow="FAQ" title="Συχνές ερωτήσεις" /></Reveal>
      <Accordion type="single" collapsible className="w-full">
        {FAQ.map((f, i) => (
          <AccordionItem key={i} value={`f${i}`}>
            <AccordionTrigger className="min-h-14 text-left text-base">{f.q}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="px-5 pb-20">
      <Reveal className="mx-auto max-w-3xl rounded-[2rem] border border-primary/40 bg-card p-8 text-center shadow-glow md:p-12">
        <h2 className="text-4xl md:text-5xl">Έτοιμη για τα πιο <span className="text-gradient italic">όμορφα</span> νύχια σου;</h2>
        <Button variant="hero" size="xl" className="mt-6 w-full sm:w-auto" onClick={scrollToContact}>Στείλε μήνυμα</Button>
      </Reveal>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t px-5 pt-10 pb-28 md:pb-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 text-center text-sm text-muted-foreground">
        <img src={logo.url} alt="Λογότυπο LIZA Nails Salon" loading="lazy" width={96} height={96} className="size-24 rounded-full" />
                <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 text-primary"><Instagram className="size-5" />@nai.lsbylizaalexiou</a>
        <p className="text-xs">© {new Date().getFullYear()} LIZA Nails Salon</p>
      </div>
    </footer>
  );
}
