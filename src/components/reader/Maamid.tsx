import { Fragment } from "react";
import { analyzeWord } from "@/lib/hebrew/vowel-hints";

const HINT_MARKS = /[ְׇֽ]/;

/**
 * Hebrew text with reading hints drawn clearly (see src/lib/hebrew/vowel-hints.ts
 * and the .maamid / .vowel-* rules in globals.css):
 *  - ma'amid (meteg / silluq): a clear line under the letter that takes the sound
 *  - qamats katan: an extra big, bold qamats
 *  - sheva na: an extra big, bold sheva (a sheva nach stays as it is)
 * The font's own mark is removed and a clear one is drawn by CSS instead.
 */
export function WithMaamid({ text: raw, source }: { text: string; source?: string }) {
  const text = dotsFirst(raw);
  if (text.includes(YETIB)) return <YetibFirst text={text} source={source} />;
  return <Hints text={text} source={source} />;
}

/**
 * The Shin/Sin dot (and the dagesh) written right after the letter, before its vowel and ta'am (owner, Nov 22:
 * on phones some Shins and Sins showed no dot). The text keeps them after the vowel (Unicode order); Safari's
 * text engine doesn't always put the dot in place then. Chrome draws both orders the same.
 */
export function dotsFirst(text: string): string {
  return text.replace(/([א-ת])([֑-ׇ]+)/g, (_, l: string, m: string) => {
    if (!/[ּׁׂ]/.test(m)) return l + m;
    const dot = m.match(/[ׁׂ]/g)?.join("") ?? "";
    const dagesh = m.includes("ּ") ? "ּ" : "";
    return l + dot + dagesh + m.replace(/[ּׁׂ]/g, "");
  });
}

const YETIB = "\u059A";

/**
 * Yetib is drawn BEFORE the word (at its far right), never under or after a
 * letter, so it can't be mistaken for Shofar Mehuppakh (owner's request).
 */
function YetibFirst({ text, source }: { text: string; source?: string }) {
  const SPLIT = /(\s+|־)/;
  const parts = text.split(SPLIT);
  const srcParts = source?.split(SPLIT);
  const aligned = !!srcParts && srcParts.length === parts.length;
  return (
    <>
      {parts.map((part, i) => {
        const src = aligned ? srcParts![i] : undefined;
        if (!part.includes(YETIB)) return <Hints key={i} text={part} source={src} />;
        return (
          <span key={i} className="whitespace-nowrap">
            <span className="yetib-before" title="Yetib: sung before the word">
              {"\u00A0" + YETIB}
            </span>
            <Hints text={part.replaceAll(YETIB, "")} source={src} />
          </span>
        );
      })}
    </>
  );
}

// Te'amim written twice on one word (Talsha ֠, Tilsa ֩, Zarqa ֮, Teri Kadma ֙): the sign at the
// word's edge only shows which ta'am it is; the other one is on the letter that takes the sound.
const DOUBLED = ["\u05A0", "\u05A9", "\u05AE", "\u0598", "\u0599"];
const PREPOSITIVE = "\u05A0";
function doubledOf(word: string) {
  return DOUBLED.find((m) => word.split(m).length > 2);
}

// Tevir under a letter that also has a vowel underneath: the vowel hides it, so the Tevir is drawn
// a little to the left of the letter instead (owner's request).
// Every Tevir is drawn in its own colour and a little bigger (owner, Nov 25: it looked like a Ma'arikh); with a vowel
// under the same letter it also moves a little to the left.
// Revia (owner, Nov 30): drawn the same way, red, bigger and bold, so its diamond isn't taken for a Holam.
// Both are drawn on a hidden Vav that is cut away (no dotted circle in Safari, no copy of the real letter).
// Shofar Holekh (U+05A3) under a letter that also has a vowel (owner, Dec 15: it got stuck among the nekudot):
// drawn just to the left of the letter, the same way as a Tevir with a vowel.
const TEVIR_CLASH = /[\u059B\u0597]|(?=\S*\u05A3)(?=\S*[\u05B0-\u05BB])|(?=\S*\u05DA)(?=\S*\u05BC)(?=\S*\u05B0)/;
const SHOFAR_HOLEKH = "\u05A3";

function Hints({ text, source }: { text: string; source?: string }) {
  if (!HINT_MARKS.test(text) && !DOUBLED.some((m) => text.split(m).length > 2) && !TEVIR_CLASH.test(text)) return <>{text}</>;
  // Words are split at spaces and maqafs (each part of a maqaf pair is its own word for the rules).
  const SPLIT = /(\s+|־)/;
  const parts = text.split(SPLIT);
  // The rules read the full text (with te'amim, which show the stress) even when the te'amim are hidden.
  const srcParts = source?.split(SPLIT);
  const aligned = !!srcParts && srcParts.length === parts.length;
  return (
    <>
      {parts.map((part, pi) => {
        const twice = part ? doubledOf(part) : undefined;
        if (!part || /^\s+$|^־$/.test(part) || (!HINT_MARKS.test(part) && !twice && !TEVIR_CLASH.test(part)))
          return <Fragment key={pi}>{part}</Fragment>;
        const shown = analyzeWord(part);
        const full = aligned ? analyzeWord(srcParts![pi]) : null;
        const lead = shown.lead;
        const clusters =
          full && full.clusters.length === shown.clusters.length
            ? shown.clusters.map((c, i) => ({ ...c, shevaNa: full.clusters[i].shevaNa && c.text.includes("ְ") }))
            : shown.clusters;
        // The letter that takes the sound of a doubled ta'am.
        let soundAt = -1;
        if (twice) {
          const at = clusters.map((c, i) => (c.text.includes(twice) ? i : -1)).filter((i) => i >= 0);
          soundAt = twice === PREPOSITIVE ? at[at.length - 1] : at[0];
        }
        return (
          <Fragment key={pi}>
            {lead}
            {clusters.map((c, ci) => {
              const sound = ci === soundAt;
              const tevir = c.text.includes("\u059B");
              const tevirBeside = tevir && /[\u05B0-\u05B8\u05BB]/.test(c.text);
              const revia = c.text.includes("\u0597");
              const shofar = c.text.includes(SHOFAR_HOLEKH) && /[\u05b0-\u05bb]/.test(c.text);
              // Final kaf with a dagesh and a sheva nach (owner, Dec 15): the sheva's two dots are drawn beside
              // the letter, so only the dagesh's one dot sits under it. A sheva na is already one bar, so it stays.
              const kafDots = c.text.includes("\u05da") && c.text.includes("\u05bc") && c.text.includes("\u05b0") && !c.shevaNa;
              if (!c.meteg && !c.qamatsKatan && !c.shevaNa && !sound && !tevir && !revia && !shofar && !kafDots)
                return <Fragment key={ci}>{c.text}</Fragment>;
              let t = c.text;
              const cls: string[] = [];
              const title: string[] = [];
              if (sound) {
                cls.push("taam-sound");
                title.push("The ta'am's sound goes on this letter");
              }
              if (c.meteg) {
                t = t.replace("ֽ", "");
                cls.push("maamid");
                title.push("Ma'amid: the sound goes on this letter");
              }
              // A ta'am under this letter too (or a ma'amid): draw the vowel beside it.
              if ((c.qamatsKatan || c.shevaNa) && (c.meteg || /[\u0591\u0596\u059B\u05A2-\u05A7\u05AA]/.test(c.text)))
                cls.push("vowel-shift");
              if (c.qamatsKatan) {
                t = t.replace("ׇ", "");
                cls.push("vowel-qamats-katan");
                title.push("Qamats katan: say \"o\"");
              } else if (c.shevaNa) {
                t = t.replace("ְ", "");
                cls.push("vowel-sheva-na");
                title.push("Sheva na: say a short \"e\"");
              }
              if (tevir || revia || shofar || kafDots) {
                if (shofar) title.push("Shofar Holekh (drawn beside the letter, with its vowel)");
                if (kafDots) title.push("Dagesh (dot under the letter); the sheva is drawn beside it");
                return (
                  <span
                    key={ci}
                    className={`mark-host ${tevir ? (tevirBeside ? "tevir-beside" : "tevir-here") : ""} ${shofar ? "shofar-beside" : ""} ${kafDots ? "sheva-beside" : ""} ${cls.join(" ")}`}
                    title={[...title, ...(revia ? ["Revia"] : [])].join(" · ") || undefined}
                  >
                    {t.replace("\u059B", "").replace("\u0597", "").replace(SHOFAR_HOLEKH, "").replace(kafDots ? "\u05B0" : "\u0000", "")}
                    {tevir && <span aria-hidden className="mark-over tevir-mark" data-l={"\u05D5\u059B"} />}
                    {revia && <span aria-hidden className="mark-over revia-mark" data-l={"\u05D5\u0597"} />}
                    {shofar && <span aria-hidden className="mark-over shofar-mark" data-l={"\u05D5\u05A3"} />}
                    {kafDots && <span aria-hidden className="mark-over sheva-mark" data-l={"\u05D5\u05B0"} />}
                  </span>
                );
              }
              return (
                <span key={ci} className={cls.join(" ")} title={title.join(" · ")}>
                  {t}
                </span>
              );
            })}
          </Fragment>
        );
      })}
    </>
  );
}
