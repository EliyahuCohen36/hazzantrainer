"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MAQAMOT, MAX_TUNES, SIDDUR_PARTS, TUNE_SPOTS, siddurRecording } from "@/data/siddur";
import places from "@/data/siddur/tune-places.json";
import { currentNusach, recordingsChanged, useExistingRecordings } from "@/lib/recordings";
import { getEdits, saveEdits, useSiteEdits } from "@/lib/site-edits";
import { supabase } from "@/lib/supabase";
import { Recording } from "@/components/audio/Recording";

const PART_NAME = new Map(SIDDUR_PARTS.map((p) => [p.slug, p.en]));
const TUNES = Array.from({ length: MAX_TUNES }, (_, k) => k + 1);
const isAudio = (f: File) => f.type.startsWith("audio/") || /\.(mp3|m4a|wav|aac|ogg|webm)$/i.test(f.name);

/** With Yerushalmi picked in the header, recordings go to the Yerushalmi folder (as everywhere else). */
const target = (path: string) => {
  const n = typeof window === "undefined" ? "syrian" : currentNusach();
  return n === "syrian" ? path : `/audio/nusach/${n}/${path.replace(/^\/audio\//, "")}`;
};
const bucket = (path: string) => target(path).replace(/^\/audio\//, "");

async function put(path: string, f: File) {
  const { error } = await supabase()
    .storage.from("recordings")
    .upload(bucket(path), f, { upsert: true, contentType: f.type || "audio/mpeg", cacheControl: "60" });
  if (!error) {
    recordingsChanged(target(path));
    recordingsChanged(path);
  }
  return error?.message ?? null;
}

/**
 * Admin: the maqam tunes in one place (owner, Dec 2). A tab for each maqam; in it every song of the Tefillah that is
 * sung to tunes, with up to MAX_TUNES different tunes in that maqam. Each tune can be named (the name shows on the
 * Siddur page instead of "Tune 2"). The same files the drop boxes in the Siddur use: siddur/<part>/<s>-<p>@<maqam>-<n>.mp3.
 */
export function MaqamTunesPanel() {
  const [maqam, setMaqam] = useState(MAQAMOT[0].id);
  const edits = useSiteEdits();
  const names = edits.tuneNames ?? {};

  const all = useMemo(
    () => places.flatMap((pl) => MAQAMOT.flatMap((m) => TUNES.map((k) => target(siddurRecording(pl.part, pl.s, pl.p, m.id, k))))),
    [],
  );
  const have = useExistingRecordings(all);
  const has = (path: string) => !!have?.has(target(path));
  const count = (m: string) => places.reduce((n, pl) => n + TUNES.filter((k) => has(siddurRecording(pl.part, pl.s, pl.p, m, k))).length, 0);

  // The songs, in the chart's order, each with the places it's sung.
  const songs = TUNE_SPOTS.map((spot, i) => ({ spot, i, at: places.filter((pl) => pl.spot === i) })).filter((x) => x.at.length);

  const rename = async (path: string, name: string) => {
    const now = getEdits();
    const next = { ...(now.tuneNames ?? {}) };
    if (name.trim()) next[path] = name.trim();
    else delete next[path];
    const err = await saveEdits({ ...now, tuneNames: next });
    if (err) alert(err);
  };

  return (
    <section className="mt-8 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-stone-900">Maqam tunes</h2>
      <p className="mt-1 text-sm text-stone-600">
        Pick a maqam, then add as many as {MAX_TUNES} different tunes for each song. Give a tune a name if you like; it shows
        on the Siddur page instead of &ldquo;Tune 2&rdquo;. You can also choose several files at once with &ldquo;Upload
        several&rdquo;: they fill the empty places in order.
      </p>
      <div className="mt-4 flex flex-wrap gap-1.5" role="tablist" aria-label="Maqam">
        {MAQAMOT.map((m) => {
          const n = have ? count(m.id) : 0;
          return (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={maqam === m.id}
              onClick={() => setMaqam(m.id)}
              className={`rounded-full px-3 py-1 text-sm ring-1 ${maqam === m.id ? "bg-amber-700 text-white ring-amber-700" : "bg-white text-stone-800 ring-stone-300 hover:bg-amber-50"}`}
            >
              {m.en} <span lang="he" className="font-hebrew">{m.he}</span>
              {n > 0 && <span className={`ml-1.5 rounded-full px-1.5 text-xs ${maqam === m.id ? "bg-white/25" : "bg-amber-100 text-amber-900"}`}>{n}</span>}
            </button>
          );
        })}
      </div>
      {!have && <p className="mt-4 text-sm text-stone-500">Checking which tunes are recorded…</p>}
      {have && (
        <div className="mt-4 space-y-4">
          {songs.map(({ spot, i, at }) => (
            <div key={i} className="rounded-xl border border-stone-200 p-3">
              <h3 dir="rtl" lang="he" className="font-hebrew text-xl font-semibold text-amber-800">
                {spot.label}
              </h3>
              {at.map((pl) => (
                <Place key={`${pl.part}-${pl.s}-${pl.p}`} pl={pl} spot={i} maqam={maqam} has={has} names={names} rename={rename} />
              ))}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function Place({
  pl,
  spot,
  maqam,
  has,
  names,
  rename,
}: {
  pl: { part: string; s: number; p: number; sec: string };
  spot: number;
  maqam: string;
  has: (path: string) => boolean;
  names: Record<string, string>;
  rename: (path: string, name: string) => Promise<void>;
}) {
  const [msg, setMsg] = useState<string | null>(null);
  const paths = TUNES.map((k) => siddurRecording(pl.part, pl.s, pl.p, maqam, k));
  const done = paths.filter(has);
  const free = paths.filter((x) => !has(x));

  const upload = async (files: File[], into?: string) => {
    const good = files.filter(isAudio);
    if (!good.length) return setMsg("✗ That isn't an audio file");
    const slots = into ? [into] : free;
    if (good.length > slots.length) return setMsg(`✗ Only ${slots.length} more ${slots.length === 1 ? "tune fits" : "tunes fit"} here`);
    setMsg("Saving…");
    for (let k = 0; k < good.length; k++) {
      const err = await put(slots[k], good[k]);
      if (err) return setMsg(`✗ ${err}`);
    }
    setMsg(`✓ Saved ${good.length === 1 ? "" : good.length + " tunes"}`.trim());
  };
  const remove = async (path: string) => {
    if (!window.confirm("Delete this tune? This can't be undone.")) return;
    setMsg("Deleting…");
    const { error } = await supabase().storage.from("recordings").remove([bucket(path)]);
    if (!error) {
      recordingsChanged(target(path));
      recordingsChanged(path);
    }
    setMsg(error ? `✗ ${error.message}` : "Deleted");
  };

  return (
    <div className="mt-2 border-t border-stone-100 pt-2">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-medium text-stone-700">{PART_NAME.get(pl.part) ?? pl.part}</span>
        <span dir="rtl" lang="he" className="font-hebrew text-stone-500">
          {pl.sec}
        </span>
        <Link
          href={`/siddur/${pl.part}/#p-${pl.s + 1}-${pl.p + 1}-t${spot}`}
          className="text-xs text-amber-800 underline"
          target="_blank"
        >
          See it in the Siddur ↗
        </Link>
        <span className="text-xs text-stone-500">
          {done.length} of {MAX_TUNES} tunes
        </span>
        {msg && <span className="text-xs text-stone-500">{msg}</span>}
      </div>
      <ul className="mt-1">
        {done.map((path) => {
          const k = paths.indexOf(path) + 1;
          return (
            <li key={path} className="flex flex-wrap items-center gap-2 py-1">
              <span className="w-14 text-xs font-semibold text-stone-600">Tune {k}</span>
              <input
                defaultValue={names[path] ?? ""}
                placeholder="Name (optional)"
                onBlur={(e) => {
                  if ((names[path] ?? "") !== e.target.value.trim()) void rename(path, e.target.value);
                }}
                className="w-44 rounded border border-stone-300 px-2 py-1 text-xs"
              />
              <Recording key={path} src={path} className="h-8 w-full max-w-xs" />
              <label className="cursor-pointer text-xs text-amber-800 hover:underline">
                Replace
                <input type="file" accept="audio/*" className="hidden" onChange={(e) => void upload([...(e.target.files ?? [])].slice(0, 1), path)} />
              </label>
              <button type="button" onClick={() => void remove(path)} className="text-xs text-rose-700 hover:underline">
                Delete
              </button>
            </li>
          );
        })}
      </ul>
      {free.length > 0 && (
        <div className="mt-1 flex flex-wrap gap-2">
          <label className="cursor-pointer rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100">
            + Add a tune
            <input type="file" accept="audio/*" className="hidden" onChange={(e) => void upload([...(e.target.files ?? [])].slice(0, 1))} />
          </label>
          {free.length > 1 && (
            <label className="cursor-pointer rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50">
              Upload several
              <input type="file" accept="audio/*" multiple className="hidden" onChange={(e) => void upload([...(e.target.files ?? [])])} />
            </label>
          )}
        </div>
      )}
    </div>
  );
}
