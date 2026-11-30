"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * A Beginner Keriah lesson on a page of its own (owner, Nov 30): it covers the whole screen, so the child sees only
 * the lesson. "← Back" (or the phone's back button) returns to the levels.
 */
export function LessonScreen({
  title,
  onClose,
  page,
  closeUrl,
  children,
}: {
  title?: ReactNode;
  onClose: () => void;
  /** Changes when the lesson moves on (intro → questions → result): the page goes back to the top. */
  page?: string;
  /** The address to show once the lesson is closed (e.g. without the lesson's #hash). */
  closeUrl?: string;
  children: ReactNode;
}) {
  const after = useRef(closeUrl);
  after.current = closeUrl;
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  // The phone's back button closes the lesson instead of leaving the page.
  useEffect(() => {
    history.pushState({ ...(history.state ?? {}), lessonScreen: true }, "");
    let closedByBack = false;
    const onPop = () => {
      closedByBack = true;
      close.current();
    };
    window.addEventListener("popstate", onPop);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("popstate", onPop);
      document.body.style.overflow = overflow;
      const url = after.current;
      if (!closedByBack && history.state?.lessonScreen) {
        if (url) window.addEventListener("popstate", () => history.replaceState(history.state, "", url), { once: true });
        history.back();
      } else if (url) history.replaceState(history.state, "", url);
    };
  }, []);

  useEffect(() => {
    box.current?.scrollTo({ top: 0 });
  }, [page]);

  return (
    <div ref={box} className="fixed inset-0 z-[80] overflow-y-auto bg-[#fbf8f3]" role="dialog" aria-modal="true">
      <div className="sticky top-0 z-10 border-b border-stone-200 bg-[#fbf8f3]/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-2.5">
          <button
            type="button"
            onClick={() => close.current()}
            className="shrink-0 rounded-lg px-2 py-1 text-sm font-semibold text-amber-800 ring-1 ring-amber-300 hover:bg-amber-50"
          >
            ← Back to the levels
          </button>
          {title && <div className="min-w-0 truncate text-sm font-semibold text-stone-700">{title}</div>}
        </div>
      </div>
      <div className="mx-auto max-w-3xl px-4 py-5 pb-16">{children}</div>
    </div>
  );
}
