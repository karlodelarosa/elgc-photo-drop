import { WovenBorder } from "../decorative/WovenBorder";
import { EVENT_CONFIG } from "../../config";

export function Footer() {
  return (
    <footer className="mt-auto bg-green-950 text-cream/80">
      <WovenBorder className="opacity-80" />
      <div className="mx-auto max-w-5xl px-6 py-10 text-center">
        <p className="font-display text-lg text-gold-500">{EVENT_CONFIG.eventName}</p>
        <p className="mt-2 text-sm text-cream/60">Sama-sama nating binubuo ang mga alaala. 🇵🇭</p>
        {EVENT_CONFIG.orgName && <p className="mt-4 text-xs text-cream/40">{EVENT_CONFIG.orgName}</p>}
      </div>
    </footer>
  );
}
