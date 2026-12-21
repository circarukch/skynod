"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Place } from "@/lib/birth-details";
import { searchPlaces, type PlaceSuggestion } from "@/lib/geocode";

interface Props {
  value: Place | null;
  onChange: (place: Place | null) => void;
  error?: string;
}

export default function PlaceSearch({ value, onChange, error }: Props) {
  const id = useId();
  const listId = `${id}-list`;
  const [query, setQuery] = useState(value?.name ?? "");
  const [results, setResults] = useState<PlaceSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState("");
  const [active, setActive] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Debounced search while typing.
  useEffect(() => {
    if (value && query === value.name) return;
    const q = query.trim();
    if (q.length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      setFetchError("");
      try {
        const r = await searchPlaces(q, ctrl.signal);
        setResults(r);
        setActive(-1);
        setOpen(true);
      } catch (e) {
        if ((e as Error).name !== "AbortError") {
          setFetchError("Could not search places. Check your connection and try again.");
        }
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [query, value]);

  // Close the list when clicking elsewhere.
  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  function choose(p: PlaceSuggestion) {
    onChange({ name: p.name, latitude: p.latitude, longitude: p.longitude, timezone: p.timezone });
    setQuery(p.name);
    setOpen(false);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open || results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a <= 0 ? results.length - 1 : a - 1));
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      choose(results[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  const message = error || fetchError;

  return (
    <div ref={wrapperRef} className="relative">
      <label htmlFor={id} className="field-label">
        Place of birth
      </label>
      <input
        id={id}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        aria-invalid={!!error}
        autoComplete="off"
        placeholder="Start typing a city, e.g. Hyderabad"
        className="field-input"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          if (value) onChange(null);
          if (e.target.value.trim().length < 2) {
            setResults([]);
            setOpen(false);
          }
        }}
        onFocus={() => results.length > 0 && setOpen(true)}
        onKeyDown={onKeyDown}
      />
      {loading && (
        <span className="absolute right-3 top-[2.6rem] text-xs text-muted" aria-live="polite">
          Searching…
        </span>
      )}
      {open && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-lg border border-line bg-surface shadow-lg"
        >
          {results.length === 0 ? (
            <li className="px-3 py-2 text-sm text-muted">No places found. Try a nearby larger town.</li>
          ) : (
            results.map((r, i) => (
              <li
                key={r.id}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                className={`cursor-pointer px-3 py-2 text-sm ${i === active ? "bg-accent/15" : "hover:bg-accent/10"}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(r)}
              >
                {r.name}
                <span className="block text-xs text-muted">
                  {r.latitude.toFixed(2)}°, {r.longitude.toFixed(2)}° · {r.timezone}
                </span>
              </li>
            ))
          )}
        </ul>
      )}
      {message && <p className="field-error">{message}</p>}
    </div>
  );
}
