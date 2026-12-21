"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import PersonFields, { EMPTY_PERSON, personDetails, type PersonInput } from "@/components/PersonFields";
import {
  fromPrefixedParams,
  toPrefixedParams,
  validateBirthDetails,
  type BirthDetails,
  type BirthDetailsErrors,
} from "@/lib/birth-details";
import { computeKundali, type Kundali } from "@/lib/astro/chart";
import { NAKSHATRAS, RASHIS } from "@/lib/astro/constants";
import { ashtakoota, manglik, moonInfo, type ManglikResult, type MatchResult } from "@/lib/astro/matching";

interface MatchData {
  kb: Kundali;
  kg: Kundali;
  match: MatchResult;
  mb: ManglikResult;
  mg: ManglikResult;
}

function toInput(d: BirthDetails | null): PersonInput {
  if (!d) return EMPTY_PERSON;
  const [hh = "", mm = "", ss = "00"] = d.time ? d.time.split(":") : [];
  return { name: d.name, date: d.date, hh, mm, ss, timeUnknown: d.timeUnknown, place: d.place };
}

export default function MatchingView() {
  const router = useRouter();
  const sp = useSearchParams();
  const boyDetails = fromPrefixedParams(sp, "b_");
  const girlDetails = fromPrefixedParams(sp, "g_");
  const ready = boyDetails && girlDetails;

  const [boy, setBoy] = useState<PersonInput>(() => toInput(boyDetails));
  const [girl, setGirl] = useState<PersonInput>(() => toInput(girlDetails));
  const [tried, setTried] = useState(false);
  const [editing, setEditing] = useState(!ready);

  const bErr: BirthDetailsErrors = tried ? validateBirthDetails(personDetails(boy)) : {};
  const gErr: BirthDetailsErrors = tried ? validateBirthDetails(personDetails(girl)) : {};

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTried(true);
    const b = personDetails(boy);
    const g = personDetails(girl);
    if (Object.keys(validateBirthDetails(b)).length || Object.keys(validateBirthDetails(g)).length) return;
    const q = toPrefixedParams(b as BirthDetails, "b_");
    toPrefixedParams(g as BirthDetails, "g_", q);
    setEditing(false);
    router.push(`/matching?${q}`, { scroll: true });
  }

  const paramsKey = sp.toString();
  const result = useMemo((): MatchData | null => {
    if (!boyDetails || !girlDetails) return null;
    const kb = computeKundali(boyDetails);
    const kg = computeKundali(girlDetails);
    return {
      kb,
      kg,
      match: ashtakoota(moonInfo(kb), moonInfo(kg)),
      mb: manglik(kb),
      mg: manglik(kg),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramsKey]);

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent">Marriage matching</p>
        <h1 className="text-2xl font-bold tracking-tight text-brand sm:text-3xl">Kundali Milan (36 Gunas)</h1>
        <p className="text-sm text-muted">
          Enter both birth details to see the Ashtakoota Guna score, doshas and Manglik check.
        </p>
      </header>

      {editing || !result ? (
        <form onSubmit={onSubmit} noValidate className="space-y-5" aria-label="Matching details">
          <div className="grid gap-5 md:grid-cols-2">
            <fieldset className="card space-y-5">
              <legend className="sr-only">Boy</legend>
              <h2 className="font-semibold text-brand">Boy</h2>
              <PersonFields idPrefix="b_" value={boy} onChange={setBoy} errors={bErr} whose="his" />
            </fieldset>
            <fieldset className="card space-y-5">
              <legend className="sr-only">Girl</legend>
              <h2 className="font-semibold text-brand">Girl</h2>
              <PersonFields idPrefix="g_" value={girl} onChange={setGirl} errors={gErr} whose="her" />
            </fieldset>
          </div>
          <button type="submit" className="btn-primary w-full">
            Match Kundalis
          </button>
        </form>
      ) : (
        <Results result={result} boy={boyDetails!} girl={girlDetails!} onEdit={() => setEditing(true)} />
      )}
    </div>
  );
}

function scoreColour(total: number) {
  if (total < 18) return "text-danger";
  if (total <= 24) return "text-accent";
  return "text-emerald-600 dark:text-emerald-400";
}

function ManglikLine({ name, m }: { name: string; m: ManglikResult }) {
  const isManglik = m.fromLagna ?? m.fromMoon;
  return (
    <li className="flex flex-wrap justify-between gap-2 py-2">
      <span className="font-medium">{name}</span>
      <span className={isManglik ? "font-semibold text-danger" : "font-semibold text-emerald-600 dark:text-emerald-400"}>
        {isManglik ? "Manglik" : "Not Manglik"}
        <span className="ml-2 text-xs font-normal text-muted">
          Mars in house {m.marsHouseFromLagna ?? "?"} from Lagna, {m.marsHouseFromMoon} from Moon
        </span>
      </span>
    </li>
  );
}

function Results({
  result,
  boy,
  girl,
  onEdit,
}: {
  result: MatchData;
  boy: BirthDetails;
  girl: BirthDetails;
  onEdit: () => void;
}) {
  const { kb, kg, match, mb, mg } = result;
  const bothManglik = (mb.fromLagna ?? mb.fromMoon) === (mg.fromLagna ?? mg.fromMoon);
  return (
    <div className="space-y-6">
      <section className="card grid gap-4 text-center sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <div>
          <p className="font-semibold">{boy.name}</p>
          <p className="text-sm text-muted">
            {RASHIS[kb.moonSign]} · {NAKSHATRAS[kb.nakshatra.index]} {kb.nakshatra.pada}
          </p>
        </div>
        <div>
          <p className={`text-5xl font-bold tabular-nums ${scoreColour(match.total)}`}>
            {match.total}
            <span className="text-xl text-muted">/36</span>
          </p>
          <p className="mt-1 font-semibold">{match.verdict}</p>
        </div>
        <div>
          <p className="font-semibold">{girl.name}</p>
          <p className="text-sm text-muted">
            {RASHIS[kg.moonSign]} · {NAKSHATRAS[kg.nakshatra.index]} {kg.nakshatra.pada}
          </p>
        </div>
      </section>

      <section className="card">
        <h2 className="mb-3 font-semibold">Guna Milan breakdown</h2>
        <div className="-mx-2 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-muted">
              <tr>
                <th className="px-2 py-2 font-medium">Koota</th>
                <th className="hidden px-2 py-2 font-medium sm:table-cell">Boy</th>
                <th className="hidden px-2 py-2 font-medium sm:table-cell">Girl</th>
                <th className="px-2 py-2 text-right font-medium">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {match.kootas.map((k) => (
                <tr key={k.id}>
                  <td className="px-2 py-2">
                    <span className="font-medium">{k.name}</span>
                    <span className="block text-xs text-muted">{k.meaning}</span>
                    <span className="mt-0.5 block text-xs sm:hidden">
                      Boy: {k.boy} · Girl: {k.girl}
                    </span>
                  </td>
                  <td className="hidden px-2 py-2 sm:table-cell">{k.boy}</td>
                  <td className="hidden px-2 py-2 sm:table-cell">{k.girl}</td>
                  <td className="px-2 py-2 text-right tabular-nums">
                    <span className={k.score === 0 ? "font-semibold text-danger" : "font-semibold"}>{k.score}</span>
                    <span className="text-muted">/{k.max}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card space-y-3">
        <h2 className="font-semibold">Doshas</h2>
        {match.doshas.length === 0 ? (
          <p className="text-sm text-emerald-600 dark:text-emerald-400">No Nadi, Bhakoot or Gana dosha.</p>
        ) : (
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {match.doshas.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        )}
        <h3 className="pt-2 text-sm font-semibold">Manglik (Kuja dosha)</h3>
        <ul className="divide-y divide-line text-sm">
          <ManglikLine name={boy.name} m={mb} />
          <ManglikLine name={girl.name} m={mg} />
        </ul>
        <p className="text-sm text-muted">
          {bothManglik
            ? "Both have the same Manglik status, which is traditionally considered balanced."
            : "Only one partner is Manglik. Traditionally this is examined further before deciding."}
        </p>
      </section>

      <p className="text-xs text-muted">
        Calculated from the Moon&rsquo;s nakshatra and rashi (North Indian Ashtakoota scoring). Many doshas have
        traditional exceptions (parihara) that an astrologer considers with the full charts. Astrology is offered for
        guidance; please make decisions with your families.
      </p>
      <button type="button" className="btn-secondary" onClick={onEdit}>
        Change details
      </button>
    </div>
  );
}
