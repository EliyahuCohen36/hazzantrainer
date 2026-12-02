import type { Metadata } from "next";
import Link from "next/link";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { SIDDUR_PARTS, TUNE_PARTS, TUNE_SPOTS, tuneSpot, type SiddurPart } from "@/data/siddur";
import { TunesTabs } from "@/components/siddur/TunesTabs";

export const metadata: Metadata = { title: "Songs and maqam tunes · Keriah Trainer" };

/**
 * Songs and maqam tunes (owner, Nov 20): a chart of the parts of the Tefillah that are sung with tunes, each
 * linking straight to its place in the Siddur, and a Pizmonim tab.
 */
export default async function TunesPage() {
  const rows: { part: string; partEn: string; partHe: string; label: string; href: string; go: string }[] = [];
  // Not in this chart (owner, Nov 21): the three festivals, and El HaHodaot in Musaf of Shabbat.
  const load = async (slug: string) =>
    JSON.parse(await readFile(path.join(process.cwd(), "src/data/siddur", `${slug}.json`), "utf8")) as SiddurPart;
  /** Where a spot is sung in a part: "#p-s-p" (1-based), or null. */
  const where = (part: SiddurPart, slug: string, spot: (typeof TUNE_SPOTS)[number]) => {
    for (let s = 0; s < part.sections.length; s++)
      for (let p = 0; p < part.sections[s].paras.length; p++)
        if (tuneSpot(slug, part.sections[s].paras[p], part.sections[s].he) === spot) return `p-${s + 1}-${p + 1}`;
    return null;
  };
  // Not in this chart (owner, Nov 21): the three festivals, and El HaHodaot in Musaf of Shabbat.
  for (const info of SIDDUR_PARTS.filter((p) => TUNE_PARTS.has(p.slug) && p.slug !== "regalim")) {
    const part = await load(info.slug);
    const seen = new Set<string>();
    for (let s = 0; s < part.sections.length; s++)
      for (let p = 0; p < part.sections[s].paras.length; p++) {
        // Found the old way (the row's key); the link goes to where it's really sung (owner, Dec 2).
        const spot = tuneSpot(info.slug, part.sections[s].paras[p], part.sections[s].he, true);
        if (!spot || seen.has(spot.label) || (info.slug === "musaf-shabbat" && spot.label === "אל ההודאות")) continue;
        seen.add(spot.label);
        const slug = spot.at?.part ?? info.slug;
        const at = where(slug === info.slug ? part : await load(slug), slug, spot) ?? `p-${s + 1}-${p + 1}`;
        rows.push({ part: info.slug, partEn: info.en, partHe: info.he, label: spot.label, href: `/siddur/${info.slug}/#p-${s + 1}-${p + 1}`,
          // The link lands on the sung words themselves, not just the start of the paragraph (owner, Nov 30).
          go: `/siddur/${slug}/#${at}-t${TUNE_SPOTS.indexOf(spot)}` });
      }
  }
  return (
    <main className="mx-auto max-w-4xl px-4 py-6 sm:py-10">
      <nav className="text-xs text-stone-500" aria-label="Breadcrumb">
        <Link href="/siddur/" className="hover:underline">
          Siddur
        </Link>
        <span className="mx-1.5">/</span>
        Songs and maqam tunes
      </nav>
      <div className="mt-1 mb-5 flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-3xl font-semibold text-stone-900">Songs and maqam tunes</h1>
        <span dir="rtl" lang="he" className="font-hebrew text-2xl text-sky-800">
          שִׁירִים וּמַקָאמוֹת
        </span>
      </div>
      <TunesTabs rows={rows} />
    </main>
  );
}
