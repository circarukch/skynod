"use client";

import { Fragment } from "react";
import PlaceSearch from "./PlaceSearch";
import type { BirthDetails, BirthDetailsErrors, ChartStyle, Place } from "@/lib/birth-details";

export interface PersonInput {
  name: string;
  date: string;
  hh: string;
  mm: string;
  ss: string;
  timeUnknown: boolean;
  place: Place | null;
}

export const EMPTY_PERSON: PersonInput = { name: "", date: "", hh: "", mm: "", ss: "00", timeUnknown: false, place: null };

export function personTime(p: PersonInput) {
  return p.hh && p.mm && p.ss ? `${p.hh}:${p.mm}:${p.ss}` : "";
}

/** Shape used for validation (place may be missing). */
export function personDetails(p: PersonInput, chartStyle: ChartStyle = "south"): Partial<BirthDetails> {
  return {
    name: p.name,
    date: p.date,
    time: personTime(p),
    timeUnknown: p.timeUnknown,
    place: p.place ?? undefined,
    chartStyle,
  };
}

interface Props {
  idPrefix: string;
  value: PersonInput;
  onChange: (next: PersonInput) => void;
  errors: BirthDetailsErrors;
  /** e.g. "my" or "the boy's" — used in the unknown-time checkbox */
  whose?: string;
}

export default function PersonFields({ idPrefix, value, onChange, errors, whose = "my" }: Props) {
  const set = <K extends keyof PersonInput>(k: K, v: PersonInput[K]) => onChange({ ...value, [k]: v });
  const id = (s: string) => `${idPrefix}${s}`;

  return (
    <>
      <div>
        <label htmlFor={id("name")} className="field-label">
          Full name
        </label>
        <input
          id={id("name")}
          className="field-input"
          autoComplete={idPrefix ? "off" : "name"}
          value={value.name}
          onChange={(e) => set("name", e.target.value)}
          aria-invalid={!!errors.name}
          placeholder="Name"
        />
        {errors.name && <p className="field-error">{errors.name}</p>}
      </div>

      <div>
        <label htmlFor={id("date")} className="field-label">
          Date of birth
        </label>
        <input
          id={id("date")}
          type="date"
          className="field-input"
          min="1900-01-01"
          value={value.date}
          onChange={(e) => set("date", e.target.value)}
          aria-invalid={!!errors.date}
        />
        {errors.date && <p className="field-error">{errors.date}</p>}
      </div>

      <div>
        <fieldset aria-invalid={!!errors.time}>
          <legend className="field-label">Time of birth (24-hour)</legend>
          <div className="flex items-center gap-1.5">
            {(
              [
                ["hh", "Hour", 24],
                ["mm", "Minute", 60],
                ["ss", "Second", 60],
              ] as const
            ).map(([key, label, count], i) => (
              <Fragment key={key}>
                {i > 0 && (
                  <span aria-hidden="true" className="text-muted">
                    :
                  </span>
                )}
                <select
                  id={i === 0 ? id("time") : undefined}
                  aria-label={label}
                  className="field-input px-2 text-center tabular-nums"
                  value={value.timeUnknown ? "" : value[key]}
                  disabled={value.timeUnknown}
                  onChange={(e) => set(key, e.target.value)}
                  aria-invalid={!!errors.time}
                >
                  <option value="">{key.toUpperCase()}</option>
                  {Array.from({ length: count }, (_, n) => String(n).padStart(2, "0")).map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </Fragment>
            ))}
          </div>
        </fieldset>
        <label className="mt-2 flex items-center gap-2 text-sm text-muted">
          <input
            type="checkbox"
            checked={value.timeUnknown}
            onChange={(e) => set("timeUnknown", e.target.checked)}
            className="h-4 w-4 accent-[var(--accent)]"
          />
          I don&rsquo;t know {whose} birth time
        </label>
        {errors.time && <p className="field-error">{errors.time}</p>}
      </div>

      <PlaceSearch value={value.place} onChange={(p) => set("place", p)} error={errors.place} />
    </>
  );
}
