import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export function StickyCta() {
  const [pastHero, setPastHero] = useState(false);
  const [inContact, setInContact] = useState(false);
  useEffect(() => {
    const hero = document.getElementById("hero");
    const contact = document.getElementById("contact");
    const io1 = new IntersectionObserver(([e]) => setPastHero(!e?.isIntersecting), { threshold: 0.05 });
    const io2 = new IntersectionObserver(([e]) => setInContact(!!e?.isIntersecting), { threshold: 0 });
    if (hero) io1.observe(hero);
    if (contact) io2.observe(contact);
    return () => { io1.disconnect(); io2.disconnect(); };
  }, []);
  const show = pastHero && !inContact;
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t bg-background/90 px-4 pt-3 pb-safe backdrop-blur transition-transform duration-300 md:hidden ${show ? "translate-y-0" : "translate-y-full"}`}
      aria-hidden={!show}
    >
      <Button variant="hero" size="xl" className="w-full" asChild tabIndex={show ? 0 : -1}>
        <a href="#contact">Στείλε μήνυμα</a>
      </Button>
    </div>
  );
}
