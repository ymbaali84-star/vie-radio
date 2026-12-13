import { CalendarDays, Mic, Music2, Radio } from "lucide-react";

const BENEFITS = [
{
  icon: Radio,
  title: "Le direct 24h/24",
  text: "VIE RADIO 97.1 FM en continu, en haute ou en basse qualité selon votre connexion."
},
{
  icon: CalendarDays,
  title: "Les programmes",
  text: "La grille du jour et la fiche de chaque émission avec ses animateurs."
},
{
  icon: Mic,
  title: "Vos dédicaces",
  text: "Envoyez un message écrit ou une note vocale directement au studio."
},
{
  icon: Music2,
  title: "Replays et playlist",
  text: "Réécoutez les émissions et retrouvez les titres diffusés à l'antenne."
}];


export default function AppBenefits() {
  return (
    <section aria-labelledby="avantages" className="space-y-3">
      <h2 id="avantages" className="px-1 font-semibold text-foreground [font-family:'Poppins',_ui-sans-serif,_system-ui,_-apple-system,_sans-serif] text-base">
        Les avantages de MY VIE RADIO
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {BENEFITS.map(({ icon: Icon, title, text }) =>
        <li
          key={title}
          className="flex items-start gap-3 rounded-2xl bg-card p-4 ring-1 ring-border">
          
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-gold/15 text-brand-gold">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[15px] font-semibold text-foreground">{title}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{text}</p>
            </div>
          </li>
        )}
      </ul>
    </section>);

}