import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import type { ServiceId } from "@/lib/services";

export type Step = 1 | 2 | 3 | 4 | 5;

export interface BookingState {
  step: Step;
  serviceId: ServiceId | null;
  date: string | null;
  time: string | null;
  name: string;
  contact: string;
  nailArt: boolean;
  comment: string;
}

const initial: BookingState = { step: 1, serviceId: null, date: null, time: null, name: "", contact: "", nailArt: false, comment: "" };

interface Ctx {
  state: BookingState;
  set: (patch: Partial<BookingState>) => void;
  reset: () => void;
  startWithService: (id: ServiceId) => void;
  startWithComment: (comment: string) => void;
  goToBooking: () => void;
}

const BookingCtx = createContext<Ctx | null>(null);

export function scrollToBook() {
  document.getElementById("book")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<BookingState>(initial);
  const set = useCallback((patch: Partial<BookingState>) => setState((s) => ({ ...s, ...patch })), []);
  const reset = useCallback(() => setState(initial), []);
  const startWithService = useCallback((id: ServiceId) => {
    setState((s) => ({ ...(s.step === 5 ? initial : s), serviceId: id, time: s.serviceId === id ? s.time : null, step: 2 }));
    scrollToBook();
  }, []);
  const startWithComment = useCallback((comment: string) => {
    setState((s) => ({ ...(s.step === 5 ? initial : s), comment, nailArt: true, step: s.step === 5 ? 1 : s.step }));
    scrollToBook();
  }, []);
  return (
    <BookingCtx.Provider value={{ state, set, reset, startWithService, startWithComment, goToBooking: scrollToBook }}>
      {children}
    </BookingCtx.Provider>
  );
}

export function useBooking() {
  const c = useContext(BookingCtx);
  if (!c) throw new Error("useBooking outside provider");
  return c;
}
