import { ANDROID_STEPS } from "@/lib/download";

export default function InstallSteps() {
  return (
    <section aria-labelledby="installation" className="space-y-3">
      <h2 id="installation" className="px-1 text-lg font-semibold text-foreground">
        Comment installer sur Android
      </h2>
      <ol className="space-y-2">
        {ANDROID_STEPS.map((step, index) => (
          <li
            key={step}
            className="flex items-start gap-3 rounded-2xl bg-card px-4 py-3 ring-1 ring-border"
          >
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-forest/15 text-[13px] font-bold text-brand-forestLight">
              {index + 1}
            </span>
            <p className="min-w-0 text-[14px] leading-relaxed text-foreground">{step}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}