import { useState, type FormEvent } from "react";
import { Instagram, Send, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { checkContact, CONTACT_MSG, type ContactCheck } from "@/lib/contact";
import { INSTAGRAM_URL } from "@/lib/services";

// Simple contact form: nothing is stored on a server. On submit the message is
// copied to the clipboard and the visitor continues the conversation on Instagram.
export function ContactForm() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const check: ContactCheck = checkContact(contact);
    if (!check.ok) {
      setError(CONTACT_MSG[check.reason ?? "empty"]);
      return;
    }
    if (!message.trim()) {
      setError("Γράψε λίγα λόγια για το τι θες.");
      return;
    }
    setError(null);
    const text = `Γεια σας, είμαι ${name.trim() || "—"}. ${message.trim()}\nΕπικοινωνία: ${contact.trim()}`;
    try {
      navigator.clipboard?.writeText(text).then(() => setCopied(true), () => setCopied(false));
    } catch {
      setCopied(false);
    }
    setSent(true);
  }

  if (sent) {
    return (
      <div className="space-y-4 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-gradient-rose text-primary-foreground">
          <Check className="size-6" />
        </span>
        <h3 className="text-3xl">Σχεδόν έτοιμο</h3>
        <p className="text-muted-foreground">
          {copied
            ? "Το μήνυμά σου αντιγράφηκε. Πάτα το κουμπί και κάνε paste στο Instagram DM."
            : "Πάτα το κουμπί και γράψε μας στο Instagram DM."}
        </p>
        <div className="flex flex-col items-center gap-3 pt-2 sm:flex-row sm:justify-center">
          <Button variant="hero" size="xl" asChild className="w-full sm:w-auto">
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
              <Instagram className="!size-5" /> Άνοιξε Instagram
            </a>
          </Button>
          <button type="button" onClick={() => setSent(false)} className="min-h-12 text-sm text-primary underline-offset-4 hover:underline">
            Νέο μήνυμα
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="c-name">Όνομα</Label>
          <Input id="c-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="c-contact">Τηλέφωνο ή email</Label>
          <Input id="c-contact" value={contact} onChange={(e) => setContact(e.target.value)} inputMode="tel" autoComplete="tel" maxLength={120} />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="c-message">Μήνυμα</Label>
        <Textarea id="c-message" value={message} onChange={(e) => setMessage(e.target.value)} rows={4} maxLength={1000} placeholder="Τι υπηρεσία θες, και πότε σε βολεύει;" />
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" variant="hero" size="xl" className="w-full sm:w-auto">
        <Send className="!size-5" /> Στείλε μήνυμα
      </Button>
    </form>
  );
}
