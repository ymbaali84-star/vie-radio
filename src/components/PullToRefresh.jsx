import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const THRESHOLD = 70;

/**
 * Native-style pull-to-refresh for touch screens. Only starts at the very top of the
 * page, never blocks the sticky headers or the fixed bottom nav, and leaves desktop
 * (mouse) untouched. `onRefresh` may return a promise; the spinner runs until it settles.
 */
export default function PullToRefresh({ onRefresh, children, className }) {
  const ref = useRef(null);
  const pullRef = useRef(0);
  const refreshingRef = useRef(false);
  const refreshRef = useRef(onRefresh);
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    refreshRef.current = onRefresh;
  }, [onRefresh]);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;

    let startY = 0;
    let tracking = false;

    const setDistance = (value) => {
      pullRef.current = value;
      setPull(value);
    };

    const onStart = (event) => {
      if (refreshingRef.current || event.touches.length !== 1 || window.scrollY > 0) return;
      startY = event.touches[0].clientY;
      tracking = true;
    };

    const onMove = (event) => {
      if (!tracking) return;
      if (window.scrollY > 0) {
        tracking = false;
        setDistance(0);
        return;
      }
      const delta = event.touches[0].clientY - startY;
      if (delta <= 0) {
        setDistance(0);
        return;
      }
      if (event.cancelable) event.preventDefault();
      setDistance(Math.min(delta * 0.5, THRESHOLD * 1.5));
    };

    const onEnd = async () => {
      if (!tracking) return;
      tracking = false;
      if (pullRef.current < THRESHOLD) {
        setDistance(0);
        return;
      }
      setDistance(THRESHOLD);
      refreshingRef.current = true;
      setRefreshing(true);
      try {
        await refreshRef.current?.();
      } finally {
        refreshingRef.current = false;
        setRefreshing(false);
        setDistance(0);
      }
    };

    element.addEventListener("touchstart", onStart, { passive: true });
    element.addEventListener("touchmove", onMove, { passive: false });
    element.addEventListener("touchend", onEnd);
    element.addEventListener("touchcancel", onEnd);
    return () => {
      element.removeEventListener("touchstart", onStart);
      element.removeEventListener("touchmove", onMove);
      element.removeEventListener("touchend", onEnd);
      element.removeEventListener("touchcancel", onEnd);
    };
  }, []);

  const visible = Math.min(pull / THRESHOLD, 1);

  return (
    <div ref={ref} className="relative">
      <div
        aria-hidden={!refreshing}
        className="pointer-events-none flex items-end justify-center overflow-hidden"
        style={{ height: pull }}
      >
        <span
          className="mb-2 grid h-11 w-11 place-items-center rounded-full bg-card text-brand-pink shadow-sm ring-1 ring-border"
          style={{ opacity: visible }}
        >
          <Loader2
            className={cn("h-4 w-4", refreshing ? "animate-spin" : "motion-safe:animate-none")}
            style={refreshing ? undefined : { transform: `rotate(${pull * 4}deg)` }}
          />
        </span>
      </div>
      <div className={className}>{children}</div>
    </div>
  );
}