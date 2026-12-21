"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import PlaceSearch from "./PlaceSearch";
import {
  toSearchParams,
  validateBirthDetails,
  type BirthDetailsErrors,
  type ChartStyle,
  type Place,
} from "@/lib/birth-details";

export default function BirthForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [timeUnknown, setTimeUnknown] = useState(false);
  const [place, setPlace] = useState<Place | null>(null);
  const [chartStyle, setChartStyle] = useState<ChartStyle>("south");
  const [triedSubmit, setTriedSubmit] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const details = { name, date, time, timeUnknown, place: place ?? undefined, chartStyle };
  // Show errors only after the first submit attempt, then update them live as fields are fixed.
  const errors: BirthDetailsErrors = triedSubmit ? validateBirthDetails(details) : {};

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTriedSubmit(true);
    if (Object.keys(validateBirthDetails(details)).length > 0 || !place) return;
    setSubmitting(true);
    router.push(`/chart?${toSearchParams({ ...details, place })}`);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="card space-y-5" aria-label="Birth details">
      <div>
        <label htmlFor="name" className="field-label">
          Full name
        </label>
        <input
          id="name"
          className="field-input"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={!!errors.name}
          placeholder="Your name"
        />
        {errors.name && <p className="field-error">{errors.name}</p>}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="date" className="field-label">
            Date of birth
          </label>
          <input
            id="date"
            type="date"
            className="field-input"
            min="1900-01-01"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-invalid={!!errors.date}
          />
          {errors.date && <p className="field-error">{errors.date}</p>}
        </div>
        <div>
          <label htmlFor="time" className="field-label">
            Time of birth
          </label>
          <input
            id="time"
            type="time"
            className="field-input"
            value={timeUnknown ? "" : time}
            disabled={timeUnknown}
            onChange={(e) => setTime(e.target.value)}
            aria-invalid={!!errors.time}
          />
          <label className="mt-2 flex items-center gap-2 text-sm text-muted">
            <input
              type="checkbox"
              checked={timeUnknown}
              onChange={(e) => setTimeUnknown(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            I don&rsquo;t know my birth time
          </label>
          {errors.time && <p className="field-error">{errors.time}</p>}
        </div>
      </div>

      <PlaceSearch value={place} onChange={setPlace} error={errors.place} />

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
        {submitting ? "Preparing your chart…" : "Get my free Kundali"}
      </button>
      <p className="text-center text-xs text-muted">
        Free. No sign-up needed. We never sell your details.
      </p>
    </form>
  );
}
