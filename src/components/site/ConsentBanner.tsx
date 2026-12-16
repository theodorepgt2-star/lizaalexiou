import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { needsAnswer, onConsentChange, readChoice, saveChoices } from "@/lib/consent";

export function PrivacySettingsLink() {
  return <Button variant="link" className="min-h-12 whitespace-normal text-sm" onClick={() => window.dispatchEvent(new Event("open-privacy-settings"))}>Ρυθμίσεις απορρήτου</Button>;
}

export function ConsentBanner() {
  const [visible, setVisible] = useState(false);
  const [settings, setSettings] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [gpc, setGpc] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let active = true;
    const refresh = () => {
      setAnalytics(readChoice("analytics") === "granted");
      setGpc((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true);
      void needsAnswer(["analytics"]).then((needed) => { if (active) setVisible(needed); });
    };
    const open = () => { setAnalytics(readChoice("analytics") === "granted"); setSettings(true); setVisible(true); };
    refresh();
    const unsubscribe = onConsentChange(refresh);
    window.addEventListener("open-privacy-settings", open);
    return () => { active = false; unsubscribe(); window.removeEventListener("open-privacy-settings", open); };
  }, []);
  useEffect(() => { if (visible) panel.current?.focus({ preventScroll: true }); }, [visible, settings]);
  function choose(granted: boolean) {
    saveChoices({ analytics: granted ? "granted" : "denied" });
    setVisible(false);
    setSettings(false);
  }
  if (!visible) return null;
  return (
    <div ref={panel} role="dialog" aria-modal="false" aria-labelledby="privacy-title" tabIndex={-1} className="fixed inset-x-0 bottom-0 z-[60] max-h-[85svh] overflow-y-auto border-t border-primary/40 bg-card px-5 py-5 pb-safe shadow-glow outline-none">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between gap-3">
          <h2 id="privacy-title" className="flex items-center gap-2 text-2xl"><ShieldCheck className="size-5 shrink-0 text-primary" />{settings ? "Ρυθμίσεις απορρήτου" : "Το απόρρητό σου"}</h2>
          {settings && <Button variant="ghost" size="icon" aria-label="Κλείσιμο ρυθμίσεων" onClick={() => { setSettings(false); void needsAnswer(["analytics"]).then(setVisible); }}><X /></Button>}
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Μετράμε επισκέψεις χωρίς cookies. Αν αποδεχτείς, μετράμε και κλικ. Η επιλογή σου δεν επηρεάζει την κράτηση. <Link to="/privacy" className="text-primary underline">Πολιτική απορρήτου</Link></p>
        {settings && <div className="mt-4 divide-y border-y">
          <div className="flex items-center justify-between gap-4 py-4"><div><p className="font-medium">Απαραίτητα</p><p className="text-sm text-muted-foreground">Λειτουργία της σελίδας, σύνδεση διαχείρισης και αποθήκευση επιλογών.</p></div><span className="shrink-0 text-xs text-primary">Πάντα ενεργά</span></div>
          <div className="flex items-center justify-between gap-4 py-4"><div><label htmlFor="privacy-analytics" className="font-medium">Στατιστικά, από τη Lovable</label><p className="text-sm text-muted-foreground">Προαιρετική μέτρηση κλικ.</p></div><Switch id="privacy-analytics" checked={analytics} disabled={gpc} onCheckedChange={setAnalytics} /></div>
          {gpc && <p className="py-3 text-sm text-muted-foreground">Το σήμα απορρήτου του προγράμματος περιήγησής σου εφαρμόζεται. Τα προαιρετικά στατιστικά παραμένουν απενεργοποιημένα.</p>}
        </div>}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Button variant="outline" className="min-h-12 whitespace-normal rounded-md" onClick={() => choose(false)}>Απόρριψη όλων</Button>
          <Button variant="outline" className="min-h-12 whitespace-normal rounded-md" disabled={gpc} onClick={() => choose(true)}>Αποδοχή όλων</Button>
        </div>
        {settings ? <Button variant="soft" className="mt-3 min-h-12 w-full rounded-md" onClick={() => choose(analytics && !gpc)}>Αποθήκευση επιλογών</Button> : <Button variant="link" className="mt-2 min-h-12 w-full" onClick={() => setSettings(true)}>Ρυθμίσεις απορρήτου</Button>}
      </div>
    </div>
  );
}