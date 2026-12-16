import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { SERVICES, getService } from "@/lib/services";
import { checkContact, CONTACT_MSG } from "@/lib/contact";
import { addDays, athensDateStr, availableStarts, HORIZON_DAYS, weekday } from "@/lib/availability";
import { getBusy, requestBooking } from "@/lib/booking.functions";
import { useBooking, type Step } from "./booking-context";

const STEPS = ["Υπηρεσία", "Ημέρα", "Ώρα", "Στοιχεία"];
const MONTHS = ["Ιανουάριος", "Φεβρουάριος", "Μάρτιος", "Απρίλιος", "Μάιος", "Ιούνιος", "Ιούλιος", "Αύγουστος", "Σεπτέμβριος", "Οκτώβριος", "Νοέμβριος", "Δεκέμβριος"];
const WD = ["Δε", "Τρ", "Τε", "Πε", "Πα", "Σα", "Κυ"];
const WD_LONG = ["Κυριακή", "Δευτέρα", "Τρίτη", "Τετάρτη", "Πέμπτη", "Παρασκευή", "Σάββατο"];

const MONTHS_GEN = ["Ιανουαρίου", "Φεβρουαρίου", "Μαρτίου", "Απριλίου", "Μαΐου", "Ιουνίου", "Ιουλίου", "Αυγούστου", "Σεπτεμβρίου", "Οκτωβρίου", "Νοεμβρίου", "Δεκεμβρίου"];

export function formatDateGr(date: string) {
  const [, m, d] = date.split("-").map(Number) as [number, number, number];
  return `${WD_LONG[weekday(date)]} ${d} ${MONTHS_GEN[m - 1]}`;
}

function useBusy() {
  const fn = useServerFn(getBusy);
  return useQuery({ queryKey: ["busy"], queryFn: () => fn(), staleTime: 30_000 });
}

export function BookingWizard() {
  const { state, set, reset } = useBooking();
  const busyQ = useBusy();
  const go = (step: Step) => set({ step });

  return (
    <div className="mx-auto w-full max-w-xl">
      {state.step < 5 && (
        <div className="mb-6">
          <div className="mb-3 flex items-center justify-between gap-3">
            {state.step > 1 ? (
              <button type="button" onClick={() => go((state.step - 1) as Step)} className="inline-flex min-h-12 items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
                <ArrowLeft className="size-4" /> Πίσω
              </button>
            ) : (
              <span />
            )}
            <span className="text-sm text-muted-foreground">
              Βήμα {state.step} από 4 · <span className="text-foreground">{STEPS[state.step - 1]}</span>
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5" aria-hidden>
            {STEPS.map((_, i) => (
              <div key={i} className={cn("h-1 rounded-full", i < state.step ? "bg-gradient-rose" : "bg-muted")} />
            ))}
          </div>
        </div>
      )}

      {state.step === 1 && <StepService />}
      {state.step === 2 && <StepDate busyQ={busyQ} />}
      {state.step === 3 && <StepTime busyQ={busyQ} />}
      {state.step === 4 && <StepDetails />}
      {state.step === 5 && <StepDone onNew={reset} />}
    </div>
  );
}

function StepService() {
  const { state, set } = useBooking();
  return (
    <div className="space-y-3">
      <h3 className="text-2xl">Ποια υπηρεσία θέλεις;</h3>
      {SERVICES.map((s) => (
        <button
          key={s.id}
          type="button"
          onClick={() => set({ serviceId: s.id, time: state.serviceId === s.id ? state.time : null, step: 2 })}
          className={cn(
            "flex min-h-16 w-full items-center justify-between gap-3 rounded-2xl border bg-card p-4 text-left transition hover:border-primary/60",
            state.serviceId === s.id && "border-primary ring-1 ring-primary",
          )}
        >
          <span className="min-w-0">
            <span className="block font-medium">{s.title}</span>
            <span className="block text-sm text-muted-foreground">{s.durationLabel}</span>
          </span>
          <span className="shrink-0 font-serif text-2xl text-primary">€{s.price}</span>
        </button>
      ))}
    </div>
  );
}

type BusyQ = ReturnType<typeof useBusy>;

function StepDate({ busyQ }: { busyQ: BusyQ }) {
  const { state, set } = useBooking();
  const service = getService(state.serviceId!)!;
  const now = busyQ.data?.now ?? Date.now();
  const today = athensDateStr(now);
  const last = addDays(today, HORIZON_DAYS);
  const [month, setMonth] = useState(() => (state.date ?? today).slice(0, 7));

  const [y, m] = month.split("-").map(Number) as [number, number];
  const first = `${month}-01`;
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (weekday(first) + 6) % 7;
  const prevMonth = new Date(Date.UTC(y, m - 2, 1)).toISOString().slice(0, 7);
  const nextMonth = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 7);

  const availability = useMemo(() => {
    const map: Record<string, number> = {};
    if (!busyQ.data) return map;
    for (let d = 1; d <= daysInMonth; d++) {
      const date = `${month}-${String(d).padStart(2, "0")}`;
      if (date < today || date > last) continue;
      map[date] = availableStarts(date, service.durationMin, busyQ.data.busy, now).length;
    }
    return map;
  }, [busyQ.data, month, service.durationMin, daysInMonth, today, last, now]);

  return (
    <div>
      <h3 className="text-2xl">Διάλεξε ημέρα</h3>
      <p className="mb-4 text-sm text-muted-foreground">{service.title} · {service.durationLabel}</p>
      <div className="rounded-2xl border bg-card p-3 sm:p-4">
        <div className="mb-3 flex items-center justify-between">
          <button type="button" aria-label="Προηγούμενος μήνας" disabled={month <= today.slice(0, 7)} onClick={() => setMonth(prevMonth)} className="grid size-12 place-items-center rounded-full hover:bg-accent disabled:opacity-30">
            <ChevronLeft className="size-5" />
          </button>
          <span className="font-serif text-xl">{MONTHS[m - 1]} {y}</span>
          <button type="button" aria-label="Επόμενος μήνας" disabled={nextMonth > last.slice(0, 7)} onClick={() => setMonth(nextMonth)} className="grid size-12 place-items-center rounded-full hover:bg-accent disabled:opacity-30">
            <ChevronRight className="size-5" />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">
          {WD.map((d) => <div key={d} className="py-1">{d}</div>)}
        </div>
        {busyQ.isLoading ? (
          <div className="grid h-60 place-items-center"><Loader2 className="size-6 animate-spin text-primary" /></div>
        ) : busyQ.isError ? (
          <div className="grid h-60 place-items-center text-center text-sm">
            <div>Δεν φορτώθηκε η διαθεσιμότητα.<br /><Button variant="soft" size="touch" className="mt-3" onClick={() => busyQ.refetch()}>Δοκίμασε ξανά</Button></div>
          </div>
        ) : (
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: lead }).map((_, i) => <div key={`e${i}`} />)}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const date = `${month}-${String(i + 1).padStart(2, "0")}`;
              const inRange = date >= today && date <= last;
              const count = availability[date] ?? 0;
              const full = inRange && count === 0;
              const selected = state.date === date;
              return (
                <button
                  key={date}
                  type="button"
                  disabled={!inRange || full}
                  onClick={() => set({ date, time: state.date === date ? state.time : null, step: 3 })}
                  className={cn(
                    "flex aspect-square min-h-11 flex-col items-center justify-center rounded-xl text-sm transition",
                    inRange && !full && "bg-accent/60 hover:bg-primary/25",
                    selected && "bg-gradient-rose text-primary-foreground",
                    !inRange && "opacity-25",
                    full && "text-muted-foreground",
                  )}
                >
                  <span>{i + 1}</span>
                  {full && <span className="text-[9px] leading-none">Πλήρης</span>}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function StepTime({ busyQ }: { busyQ: BusyQ }) {
  const { state, set } = useBooking();
  const service = getService(state.serviceId!)!;
  const slots = busyQ.data ? availableStarts(state.date!, service.durationMin, busyQ.data.busy, busyQ.data.now) : [];
  return (
    <div>
      <h3 className="text-2xl">Διάλεξε ώρα</h3>
      <p className="mb-4 text-sm text-muted-foreground">{formatDateGr(state.date!)} · {service.title}</p>
      {slots.length === 0 ? (
        <p className="rounded-2xl border bg-card p-5 text-center">Πλήρης. Διάλεξε άλλη ημέρα.</p>
      ) : (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {slots.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => set({ time: t, step: 4 })}
              className={cn("min-h-12 rounded-xl border bg-card text-base font-medium transition hover:border-primary", state.time === t && "bg-gradient-rose text-primary-foreground")}
            >
              {t}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function StepDetails() {
  const { state, set } = useBooking();
  const service = getService(state.serviceId!)!;
  const submit = useServerFn(requestBooking);
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!state.name.trim()) return setError("Συμπλήρωσε το όνομά σου.");
    const check = checkContact(state.contact);
    if (!check.ok) return setError(CONTACT_MSG[check.reason ?? "empty"]);
    setLoading(true);
    try {
      const res = await submit({
        data: { serviceId: service.id, date: state.date!, time: state.time!, name: state.name, contact: state.contact, nailArt: state.nailArt, comment: state.comment },
      });
      await qc.invalidateQueries({ queryKey: ["busy"] });
      if (res.ok) set({ step: 5 });
      else if (res.reason === "taken") {
        setError("Αυτή η ώρα μόλις κλείστηκε, διάλεξε άλλη.");
        setTimeout(() => set({ time: null, step: 3 }), 1800);
      } else setError("Κάτι πήγε στραβά. Δοκίμασε ξανά.");
    } catch {
      setError("Κάτι πήγε στραβά. Έλεγξε τα στοιχεία σου και δοκίμασε ξανά.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <div>
        <h3 className="text-2xl">Τα στοιχεία σου</h3>
        <p className="text-sm text-muted-foreground">{service.title} · {formatDateGr(state.date!)} · {state.time}</p>
      </div>
      <Field label="Όνομα *" id="bk-name">
        <Input id="bk-name" autoComplete="name" value={state.name} onChange={(e) => set({ name: e.target.value })} className="h-12 text-base" required />
      </Field>
      <Field label="Τηλέφωνο ή email *" id="bk-contact">
        <Input id="bk-contact" type="text" inputMode="text" autoComplete="email" placeholder="69xxxxxxxx ή to email σου" value={state.contact} onChange={(e) => set({ contact: e.target.value })} className="h-12 text-base" required />
      </Field>
      <p className="-mt-2 text-xs text-muted-foreground">Ό,τι σου βολεύει — θα σου στείλουμε επιβεβαίωση εκεί.</p>
      <label htmlFor="bk-art" className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border bg-card px-4">
        <Checkbox id="bk-art" checked={state.nailArt} onCheckedChange={(v) => set({ nailArt: v === true })} />
        <span>Θέλω nail art / 3D λουλούδια / strass</span>
      </label>
      <Field label="Σχόλιο (προαιρετικό)" id="bk-comment">
        <Textarea id="bk-comment" rows={3} value={state.comment} onChange={(e) => set({ comment: e.target.value })} className="text-base" />
      </Field>
      <p className="text-sm text-muted-foreground">Τα στοιχεία σου χρησιμοποιούνται για τη διαχείριση του αιτήματος ραντεβού. <Link to="/privacy" className="text-primary underline">Πολιτική απορρήτου</Link>. Η αποδοχή στατιστικών δεν είναι απαραίτητη.</p>
      {error && <p role="alert" className="rounded-xl border border-destructive/50 bg-destructive/10 p-3 text-sm">{error}</p>}
      <Button type="submit" variant="hero" size="xl" className="w-full" disabled={loading}>
        {loading ? <Loader2 className="animate-spin" /> : null} Στείλε το αίτημα
      </Button>
    </form>
  );
}

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

function StepDone({ onNew }: { onNew: () => void }) {
  const { state } = useBooking();
  const service = getService(state.serviceId!)!;
  return (
    <div className="rounded-3xl border bg-card p-6 text-center sm:p-8">
      <div className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-gradient-rose text-primary-foreground"><Check className="size-7" /></div>
      <h3 className="text-3xl">Το ραντεβού σου ζητήθηκε!</h3>
      <p className="mt-2 text-muted-foreground">Θα λάβεις επιβεβαίωση σύντομα.</p>
      <dl className="mt-6 space-y-2 rounded-2xl bg-accent/50 p-4 text-left">
        <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Υπηρεσία</dt><dd>{service.title}</dd></div>
        <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Ημέρα</dt><dd className="text-right">{formatDateGr(state.date!)}</dd></div>
        <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Ώρα</dt><dd>{state.time}</dd></div>
      </dl>
      <Button variant="soft" size="touch" className="mt-6" onClick={onNew}>Νέα κράτηση</Button>
    </div>
  );
}
