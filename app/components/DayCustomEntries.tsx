"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  CUSTOM_CHANGE_EVENT,
  CUSTOM_ENTRIES_KEY,
  CUSTOM_ENTRY_MAX,
  addCustomEntry,
  entriesForDate,
  parseCustomStore,
  removeCustomEntry,
  sanitizeCustomText,
  type CustomEntry,
  type CustomEntryStore,
} from "@/lib/custom-entries";

function readStore(): CustomEntryStore {
  return parseCustomStore(window.localStorage.getItem(CUSTOM_ENTRIES_KEY));
}

function writeStore(store: CustomEntryStore) {
  window.localStorage.setItem(CUSTOM_ENTRIES_KEY, JSON.stringify(store));
  window.dispatchEvent(new Event(CUSTOM_CHANGE_EVENT));
}

export function DayCustomEntries({
  location,
  date,
}: {
  location: string;
  date: string;
}) {
  const [entries, setEntries] = useState<CustomEntry[]>([]);
  const [plant, setPlant] = useState("");
  const [scientificName, setScientificName] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    function sync() {
      setEntries(entriesForDate(readStore(), location, date));
      setReady(true);
    }
    sync();
    window.addEventListener(CUSTOM_CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CUSTOM_CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [location, date]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanPlant = sanitizeCustomText(plant);
    if (!cleanPlant) return;
    const id = crypto.randomUUID();
    writeStore(addCustomEntry(readStore(), location, date, cleanPlant, id, scientificName));
    setPlant("");
    setScientificName("");
  }

  function onRemove(id: string) {
    writeStore(removeCustomEntry(readStore(), location, date, id));
  }

  return (
    <section className="custom-entries" aria-labelledby="custom-heading">
      <h3 id="custom-heading">Your additions</h3>
      <p className="help">Add a seed or plant to this date. It stays on this browser.</p>
      {ready && entries.length === 0 ? (
        <p className="help">Nothing added to this date yet.</p>
      ) : (
        <ul>
          {entries.map((entry) => (
            <li key={entry.id}>
              <span>
                <strong>{entry.plant}</strong>
                {entry.scientificName ? <em className="custom-sci">{entry.scientificName}</em> : null}
              </span>
              <button type="button" onClick={() => onRemove(entry.id)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      <form className="custom-entry-form" onSubmit={onSubmit}>
        <label htmlFor="custom-plant">Plant</label>
        <input
          id="custom-plant"
          name="plant"
          value={plant}
          onChange={(event) => setPlant(event.target.value)}
          maxLength={CUSTOM_ENTRY_MAX}
          placeholder="Tomato"
          autoComplete="off"
          required
        />
        <label htmlFor="custom-scientific">Scientific name (optional)</label>
        <input
          id="custom-scientific"
          name="scientificName"
          value={scientificName}
          onChange={(event) => setScientificName(event.target.value)}
          maxLength={CUSTOM_ENTRY_MAX}
          placeholder="Solanum lycopersicum"
          autoComplete="off"
        />
        <button type="submit">Add</button>
      </form>
    </section>
  );
}
