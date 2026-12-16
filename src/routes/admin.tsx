import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { Loader2, LogOut, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { ADMIN_EMAIL } from "@/lib/services";
import { athensDateStr, athensToUtc, addDays, TZ } from "@/lib/availability";
import { formatDateGr } from "@/components/site/BookingWizard";

export const Route = createFileRoute("/admin")({
  staticData: { sitemap: "exclude-subtree" },
  ssr: false,
  head: () => ({
    meta: [
      { title: "Διαχείριση ραντεβού | LIZA Nails Salon" },
      { name: "description", content: "Σελίδα διαχείρισης ραντεβού για το salon." },
      { property: "og:title", content: "Διαχείριση ραντεβού | LIZA Nails Salon" },
      { property: "og:description", content: "Σελίδα διαχείρισης ραντεβού." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

type Booking = {
  id: string; service: string; booking_date: string; start_time: string; duration_min: number;
  customer_name: string; customer_phone: string | null; customer_email: string | null;
  nail_art: boolean; comment: string | null; status: string;
};
type Block = { id: string; starts_at: string; ends_at: string; label: string | null };

function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const check = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
      if (data.user) {
        const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", data.user.id);
        setIsAdmin(!!roles?.some((r) => r.role === "admin"));
      } else setIsAdmin(null);
      setLoading(false);
    };
    check();
    const { data: sub } = supabase.auth.onAuthStateChange((e) => {
      if (e === "SIGNED_IN" || e === "SIGNED_OUT") check();
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  if (loading) return <Center><Loader2 className="size-6 animate-spin text-primary" /></Center>;
  if (!user) return <Login />;
  if (!isAdmin)
    return (
      <Center>
        <p className="mb-4 text-center">Αυτός ο λογαριασμός δεν έχει πρόσβαση.</p>
        <Button variant="soft" size="touch" onClick={() => supabase.auth.signOut()}>Αποσύνδεση</Button>
      </Center>
    );
  return <Dashboard />;
}

function Center({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-svh flex-col items-center justify-center px-5">{children}</div>;
}

function Login() {
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"in" | "up">("in");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (email.trim().toLowerCase() !== ADMIN_EMAIL) return setMsg("Η πρόσβαση επιτρέπεται μόνο στον/στην ιδιοκτήτρια.");
    setBusy(true);
    const res = mode === "in"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/admin` } });
    setBusy(false);
    if (res.error) setMsg(res.error.message);
    else if (mode === "up" && !res.data.session) setMsg("Έλεγξε το email σου για να επιβεβαιώσεις τον λογαριασμό.");
  }

  return (
    <Center>
      <div className="w-full max-w-sm space-y-5 rounded-3xl border bg-card p-6">
        <h1 className="text-center text-3xl">Διαχείριση</h1>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2"><Label htmlFor="a-email">Email</Label><Input id="a-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 text-base" /></div>
          <div className="space-y-2"><Label htmlFor="a-pass">Κωδικός</Label><Input id="a-pass" type="password" autoComplete={mode === "in" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 text-base" /></div>
          {msg && <p className="text-sm text-primary">{msg}</p>}
          <Button type="submit" variant="hero" size="xl" className="w-full" disabled={busy}>{mode === "in" ? "Σύνδεση" : "Δημιουργία λογαριασμού"}</Button>
        </form>
        <button type="button" className="min-h-12 w-full text-sm text-muted-foreground underline" onClick={() => setMode(mode === "in" ? "up" : "in")}>
          {mode === "in" ? "Πρώτη φορά; Δημιούργησε κωδικό" : "Έχω ήδη λογαριασμό"}
        </button>
      </div>
    </Center>
  );
}

const STATUS: Record<string, string> = { pending: "Σε αναμονή", confirmed: "Επιβεβαιωμένο", cancelled: "Ακυρωμένο" };

function Dashboard() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [showCancelled, setShowCancelled] = useState(false);
  const today = athensDateStr(Date.now());

  const load = useCallback(async () => {
    const [b, k] = await Promise.all([
      supabase.from("bookings").select("*").gte("booking_date", addDays(today, -1)).order("starts_at"),
      supabase.from("blocked_times").select("*").gte("ends_at", new Date().toISOString()).order("starts_at"),
    ]);
    setBookings((b.data as Booking[]) ?? []);
    setBlocks((k.data as Block[]) ?? []);
  }, [today]);
  useEffect(() => { load(); }, [load]);

  async function setStatus(id: string, status: string) {
    if (status === "cancelled" && !confirm("Ακύρωση αυτού του ραντεβού;")) return;
    await supabase.from("bookings").update({ status }).eq("id", id);
    load();
  }

  const grouped = useMemo(() => {
    const g: Record<string, Booking[]> = {};
    bookings.filter((b) => showCancelled || b.status !== "cancelled").forEach((b) => (g[b.booking_date] ||= []).push(b));
    return Object.entries(g);
  }, [bookings, showCancelled]);

  return (
    <div className="mx-auto max-w-3xl px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-16">
      <header className="mb-6 flex items-center justify-between gap-3">
        <h1 className="truncate text-3xl">Ραντεβού</h1>
        <Button variant="ghost" size="touch" onClick={() => supabase.auth.signOut()}><LogOut /> Έξοδος</Button>
      </header>

      <label className="mb-4 flex min-h-12 items-center gap-3 text-sm">
        <Checkbox checked={showCancelled} onCheckedChange={(v) => setShowCancelled(v === true)} /> Εμφάνιση ακυρωμένων
      </label>

      {grouped.length === 0 && <p className="rounded-2xl border bg-card p-5 text-muted-foreground">Δεν υπάρχουν ραντεβού.</p>}
      <div className="space-y-6">
        {grouped.map(([date, items]) => (
          <section key={date}>
            <h2 className="mb-2 text-xl text-primary">{formatDateGr(date)} {date === today && "· Σήμερα"}</h2>
            <div className="space-y-3">
              {items.map((b) => (
                <article key={b.id} className={cn("rounded-2xl border bg-card p-4", b.status === "cancelled" && "opacity-50")}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-serif text-2xl">{b.start_time} · {b.service}</p>
                      <p className="font-medium">{b.customer_name}</p>
                    </div>
                    <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-xs", b.status === "confirmed" ? "bg-success/20 text-success" : b.status === "pending" ? "bg-primary/20 text-primary" : "bg-muted")}>{STATUS[b.status]}</span>
                  </div>
                  <div className="mt-2 space-y-0.5 text-sm text-muted-foreground">
                    {b.customer_phone && <p>Τηλ: <a className="text-foreground underline" href={`tel:${b.customer_phone}`}>{b.customer_phone}</a></p>}
                    {b.customer_email && <p className="break-all">Email: <a className="text-foreground underline" href={`mailto:${b.customer_email}`}>{b.customer_email}</a></p>}
                    <p>Διάρκεια: {b.duration_min / 60} ώρ.{b.nail_art && " · Θέλει nail art / 3D / strass"}</p>
                    {b.comment && <p className="text-foreground">“{b.comment}”</p>}
                  </div>
                  {b.status !== "cancelled" && (
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      {b.status === "pending" ? <Button variant="hero" size="touch" onClick={() => setStatus(b.id, "confirmed")}>Επιβεβαίωση</Button> : <span />}
                      <Button variant="outline" size="touch" className="rounded-full" onClick={() => setStatus(b.id, "cancelled")}>Ακύρωση</Button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>

      <BlockManager blocks={blocks} onChange={load} today={today} />
    </div>
  );
}

function BlockManager({ blocks, onChange, today }: { blocks: Block[]; onChange: () => void; today: string }) {
  const [date, setDate] = useState(today);
  const [dateTo, setDateTo] = useState(today);
  const [wholeDay, setWholeDay] = useState(true);
  const [from, setFrom] = useState("15:00");
  const [to, setTo] = useState("17:00");
  const [label, setLabel] = useState("");
  const [err, setErr] = useState<string | null>(null);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    const starts = wholeDay ? athensToUtc(date, "00:00") : athensToUtc(date, from);
    const ends = wholeDay ? athensToUtc(addDays(dateTo < date ? date : dateTo, 1), "00:00") : athensToUtc(date, to);
    if (ends <= starts) return setErr("Η ώρα λήξης πρέπει να είναι μετά την ώρα έναρξης.");
    const { error } = await supabase.from("blocked_times").insert({ starts_at: new Date(starts).toISOString(), ends_at: new Date(ends).toISOString(), label: label || null });
    if (error) return setErr(error.message);
    setLabel("");
    onChange();
  }
  async function remove(id: string) {
    await supabase.from("blocked_times").delete().eq("id", id);
    onChange();
  }
  const fmt = (iso: string) => new Intl.DateTimeFormat("el-GR", { timeZone: TZ, dateStyle: "short", timeStyle: "short" }).format(new Date(iso));

  return (
    <section className="mt-12">
      <h2 className="mb-1 text-3xl">Κλείσιμο ημερών / ωρών</h2>
      <p className="mb-4 text-sm text-muted-foreground">Για διακοπές ή προσωπικό χρόνο. Οι ώρες αυτές δεν εμφανίζονται στις κρατήσεις.</p>
      <form onSubmit={add} className="space-y-4 rounded-2xl border bg-card p-4">
        <label className="flex min-h-12 items-center gap-3"><Checkbox checked={wholeDay} onCheckedChange={(v) => setWholeDay(v === true)} /> Ολόκληρες ημέρες</label>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2"><Label htmlFor="bl-d">{wholeDay ? "Από" : "Ημέρα"}</Label><Input id="bl-d" type="date" value={date} min={today} onChange={(e) => setDate(e.target.value)} className="h-12 text-base" /></div>
          {wholeDay ? (
            <div className="space-y-2"><Label htmlFor="bl-d2">Έως (και)</Label><Input id="bl-d2" type="date" value={dateTo} min={date} onChange={(e) => setDateTo(e.target.value)} className="h-12 text-base" /></div>
          ) : <span />}
          {!wholeDay && (
            <>
              <div className="space-y-2"><Label htmlFor="bl-f">Από ώρα</Label><Input id="bl-f" type="time" step={1800} value={from} onChange={(e) => setFrom(e.target.value)} className="h-12 text-base" /></div>
              <div className="space-y-2"><Label htmlFor="bl-t">Έως ώρα</Label><Input id="bl-t" type="time" step={1800} value={to} onChange={(e) => setTo(e.target.value)} className="h-12 text-base" /></div>
            </>
          )}
        </div>
        <div className="space-y-2"><Label htmlFor="bl-l">Σημείωση (προαιρετικό)</Label><Input id="bl-l" value={label} onChange={(e) => setLabel(e.target.value)} className="h-12 text-base" /></div>
        {err && <p className="text-sm text-destructive">{err}</p>}
        <Button type="submit" variant="hero" size="touch" className="w-full">Κλείσιμο</Button>
      </form>
      <ul className="mt-4 space-y-2">
        {blocks.map((b) => (
          <li key={b.id} className="flex items-center justify-between gap-3 rounded-xl border bg-card px-4 py-2">
            <span className="min-w-0 text-sm">{fmt(b.starts_at)} → {fmt(b.ends_at)}{b.label && <span className="text-muted-foreground"> · {b.label}</span>}</span>
            <Button variant="ghost" size="icon" className="size-12 shrink-0" aria-label="Διαγραφή" onClick={() => remove(b.id)}><Trash2 /></Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
