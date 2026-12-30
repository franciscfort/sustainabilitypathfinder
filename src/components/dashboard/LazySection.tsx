import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Renders its children only once the section is close to the screen, to keep the first load light. */
export function LazySection({ id, className, minHeight = 240, children }: { id?: string; className?: string; minHeight?: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || show) return;
    if (!("IntersectionObserver" in window)) { setShow(true); return; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setShow(true); io.disconnect(); }
    }, { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, [show]);

  return (
    <div ref={ref} id={id} className={cn("scroll-mt-6", className)} style={show ? undefined : { minHeight }}>
      {show && <Suspense fallback={<p className="text-sm">Loading…</p>}>{children}</Suspense>}
    </div>
  );
}
