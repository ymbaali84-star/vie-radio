import { APP_NAME } from "@/lib/brand";

export default function HomeHeader() {
  return (
    <div className="flex items-center justify-between gap-3 vr-rise">
      <div>
        <p className="text-[13px] text-muted-foreground">Bienvenue sur</p>
        <h1 className="font-display text-[27px] font-bold leading-tight tracking-[-0.02em] text-foreground">
          {APP_NAME}
        </h1>
      </div>
    </div>
  );
}