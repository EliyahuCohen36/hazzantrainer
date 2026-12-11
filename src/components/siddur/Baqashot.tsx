"use client";

import { useMemo, useState } from "react";
import { asset } from "@/lib/base-path";
import { BAQASHOT, BAQASHOT_PDF } from "@/data/baqashot";

const url = (page?: number) => asset(BAQASHOT_PDF) + (page ? `#page=${page}` : "");

/**
 * Pizmonim → "Syrian Baqashot of Shabbat" (owner, Dec 10): the owner's booklet of the Aleppo order, with a list of
 * every baqashah and petiha and its maqam. On a wide screen the booklet shows beside the list and a tap turns to
 * that page; on a phone a tap opens the booklet at that page.
 */
export function Baqashot() {
  const [page, setPage] = useState(1);
  const [maqam, setMaqam] = useState<string | null>(null);
  const maqamot = useMemo(() => {
    const seen = new Map<string, number>();
    for (const b of BAQASHOT) if (b.maqam) seen.set(b.maqam, (seen.get(b.maqam) ?? 0) + 1);
    return [...seen.entries()].sort((a, b) => b[1] - a[1]).map(([m]) => m);
  }, []);
  const list = maqam ? BAQASHOT.filter((b) => b.maqam === maqam) : BAQASHOT;

  const open = (p: number) => {
    if (window.matchMedia("(min-width: 1024px)").matches) setPage(p);
    else window.open(url(p), "_blank", "noopener");
  };

  return (
    <div>
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <h2 className="text-xl font-semibold text-stone-900">Syrian Baqashot of Shabbat</h2>
        <p dir="rtl" lang="he" className="font-hebrew text-lg text-amber-900">
          שירת הבקשות כמנהג ארם צובא (חלב)
        </p>
        <p className="mt-1 text-sm text-stone-700">
          Sung on Friday nights in the winter months, in order, with the petihot between them. The maqam of each baqashah
          is beside it. Tap one to turn to it in the booklet.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <a href={url()} target="_blank" rel="noopener" className="rounded-lg bg-amber-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-amber-800">
            📖 Open the booklet (PDF)
          </a>
          <a href={url()} download="Shirat HaBaqashot - Aleppo.pdf" className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-sm font-semibold text-amber-900 hover:bg-amber-100">
            ⬇ Download
          </a>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="text-sm text-stone-600">Maqam:</span>
        <button
          type="button"
          onClick={() => setMaqam(null)}
          className={`rounded-full px-2.5 py-0.5 text-sm ring-1 ${!maqam ? "bg-amber-700 text-white ring-amber-700" : "bg-white ring-stone-300"}`}
        >
          All
        </button>
        {maqamot.map((m) => (
          <button
            key={m}
            type="button"
            lang="he"
            onClick={() => setMaqam(maqam === m ? null : m)}
            className={`rounded-full px-2.5 py-0.5 font-hebrew text-sm ring-1 ${maqam === m ? "bg-amber-700 text-white ring-amber-700" : "bg-white ring-stone-300 hover:bg-amber-50"}`}
          >
            {m}
          </button>
        ))}
      </div>

      <div className="mt-3 lg:grid lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-4">
        <ol dir="rtl" className="divide-y divide-stone-100 rounded-2xl border border-stone-200 bg-white lg:max-h-[80vh] lg:overflow-y-auto">
          {list.map((b, i) => (
            <li key={`${b.page}-${i}`}>
              <button
                type="button"
                onClick={() => open(b.page)}
                className={`flex w-full items-baseline gap-2 px-3 py-2 text-right hover:bg-amber-50 ${page === b.page ? "lg:bg-amber-100" : ""}`}
              >
                <span lang="he" className={`w-12 shrink-0 font-hebrew text-sm ${b.petiha ? "text-sky-700" : "text-stone-500"}`}>
                  {b.n}
                </span>
                <span lang="he" className={`font-hebrew text-lg ${b.petiha ? "text-sky-900" : "font-semibold text-stone-900"}`}>
                  {b.he}
                </span>
                {b.maqam && (
                  <span lang="he" className="mr-auto shrink-0 rounded-full bg-amber-100 px-2 font-hebrew text-sm text-amber-900">
                    {b.maqam}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ol>
        {/* The booklet beside the list (wide screens; phones open it in a new tab). */}
        <iframe
          key={page}
          src={url(page)}
          title="Shirat HaBaqashot"
          className="hidden h-[80vh] w-full rounded-2xl border border-stone-200 bg-white lg:block"
        />
      </div>
      <p className="mt-3 text-xs text-stone-500">
        Text from Hebrew Wikisource (שירי הבקשות / מנהג אר&quot;ץ), CC BY-SA; the order follows the Sephardic Pizmonim
        Project (Mikra Kodesh). &ldquo;Hai VeNe&apos;elam&rdquo; (20th century) is not printed in the booklet.
      </p>
    </div>
  );
}
