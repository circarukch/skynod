"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import PersonFields, { EMPTY_PERSON, personDetails, type PersonInput } from "./PersonFields";
import { toSearchParams, validateBirthDetails, type BirthDetailsErrors, type ChartStyle } from "@/lib/birth-details";

export default function BirthForm() {
  const router = useRouter();
  const [person, setPerson] = useState<PersonInput>(EMPTY_PERSON);
  const [chartStyle, setChartStyle] = useState<ChartStyle>("south");
  const [triedSubmit, setTriedSubmit] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const details = personDetails(person, chartStyle);
  // Show errors only after the first submit attempt, then update them live as fields are fixed.
  const errors: BirthDetailsErrors = triedSubmit ? validateBirthDetails(details) : {};

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTriedSubmit(true);
    if (Object.keys(validateBirthDetails(details)).length > 0 || !person.place) return;
    setSubmitting(true);
    router.push(`/chart?${toSearchParams({ ...(details as Required<typeof details>), place: person.place })}`);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="card space-y-5" aria-label="Birth details">
      <PersonFields idPrefix="" value={person} onChange={setPerson} errors={errors} />

      <fieldset>
        <legend className="field-label">Chart style</legend>
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              ["south", "South Indian"],
              ["north", "North Indian"],
            ] as const
          ).map(([value, label]) => (
            <label
              key={value}
              className={`flex cursor-pointer items-center justify-center rounded-lg border px-3 py-2.5 text-sm font-medium transition ${
                chartStyle === value
                  ? "border-accent bg-accent/15 text-foreground"
                  : "border-line text-muted hover:border-accent/60"
              }`}
            >
              <input
                type="radio"
                name="chartStyle"
                value={value}
                checked={chartStyle === value}
                onChange={() => setChartStyle(value)}
                className="sr-only"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <button type="submit" className="btn-primary w-full" disabled={submitting}>
        {submitting ? "Preparing your chart…" : "Get my Kundali"}
      </button>
      <p className="text-center text-xs text-muted">Your details stay private. We never sell them.</p>
    </form>
  );
}
