"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { searchDirectory, type Destination } from "@/data/directory";

export function PortfolioSearch({
  select,
  dismiss,
}: {
  select: (item: Destination) => void;
  dismiss: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const results = searchDirectory(query);
  useEffect(() => {
    const el = dialog.current;
    el?.showModal();
    return () => el?.close();
  }, []);
  useEffect(() => {
    dialog.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [cursor, query]);
  return (
    <dialog
      ref={dialog}
      className="directory-dialog"
      aria-labelledby="directory-title"
      onCancel={dismiss}
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
    >
      <div className="directory-card">
        <div className="directory-heading">
          <h2 id="directory-title">Search portfolio</h2>
          <button onClick={dismiss} aria-label="Close search">
            <X size={18} />
          </button>
        </div>
        <label className="directory-input">
          <Search size={19} />
          <input
            autoFocus
            role="combobox"
            aria-label="Search portfolio"
            aria-controls="directory-results"
            aria-expanded="true"
            aria-autocomplete="list"
            aria-activedescendant={
              results[cursor] ? "destination-" + cursor : undefined
            }
            placeholder="Find a project, skill or credential"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setCursor(0);
            }}
            onKeyDown={(e) => {
              if (!results.length || e.nativeEvent.isComposing) return;
              if (e.key === "Enter") {
                e.preventDefault();
                select(results[cursor]);
              }
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                setCursor(
                  (i) =>
                    (i + (e.key === "ArrowDown" ? 1 : -1) + results.length) %
                    results.length,
                );
              }
            }}
          />
        </label>
        <div className="directory-caption" role="status">
          {query.trim()
            ? results.length +
              " " +
              (results.length === 1 ? "result" : "results")
            : "Sections"}
        </div>
        <div
          id="directory-results"
          className="directory-results"
          role="listbox"
          aria-label="Destinations"
        >
          {results.map((item, i) => (
            <div
              key={item.chapter + "/" + item.record}
              role="option"
              aria-selected={cursor === i}
              id={"destination-" + i}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => select(item)}
            >
              <span>
                <strong>{item.title}</strong>
                <small>{item.category}</small>
              </span>
              <ArrowUpRight size={15} />
            </div>
          ))}
        </div>
        {!results.length && (
          <p className="directory-empty">
            Try a project name, technology, or organization.
          </p>
        )}
        <div className="directory-keys">
          <span>↑ ↓ Navigate</span>
          <span>Enter to open</span>
          <span>Esc to close</span>
        </div>
      </div>
    </dialog>
  );
}
