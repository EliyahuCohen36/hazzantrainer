/**
 * Every place in the Siddur that has maqam tunes (the same test the Siddur page uses), for the admin's
 * "Maqam tunes" tab. Run after the Siddur text changes: npx tsx scripts/siddur/tune-places.ts
 * → src/data/siddur/tune-places.json
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { SIDDUR_PARTS, TUNE_PARTS, TUNE_SPOTS, tuneSpot, type SiddurPart } from "../../src/data/siddur/index";

const dir = path.join(process.cwd(), "src/data/siddur");
const out: { spot: number; part: string; s: number; p: number; sec: string }[] = [];
const extra = new Set(TUNE_SPOTS.flatMap((x) => (x.at ? [x.at.part] : [])));
for (const info of SIDDUR_PARTS.filter((p) => TUNE_PARTS.has(p.slug) || extra.has(p.slug))) {
  const part = JSON.parse(readFileSync(path.join(dir, `${info.slug}.json`), "utf8")) as SiddurPart;
  part.sections.forEach((sec, s) =>
    sec.paras.forEach((html, p) => {
      const spot = tuneSpot(info.slug, html, sec.he);
      if (spot && (TUNE_PARTS.has(info.slug) || spot.at?.part === info.slug)) out.push({ spot: TUNE_SPOTS.indexOf(spot), part: info.slug, s, p, sec: sec.he });
    }),
  );
}
writeFileSync(path.join(dir, "tune-places.json"), JSON.stringify(out) + "\n");
console.log(out.length, "places");
