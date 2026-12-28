"use client";

import { useEffect, useRef, useState } from "react";
import { SearchResult } from "@/lib/types";
import Image from "next/image";

const cache = new Map<string, SearchResult[]>();

interface SearchBarProps {
  onSearch: (query: string) => void;
  loading: boolean;
}

export function SearchBar({ onSearch, loading }: SearchBarProps) {
  const [value, setValue] = useState("");
  const [suggestions, setSuggestions] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!value.trim() || value.trim().length < 2) {
      setSuggestions([]);
      setOpen(false);
      return;
    }

    const key = value.trim().toLowerCase();

    if (cache.has(key)) {
      setSuggestions(cache.get(key)!.slice(0, 6));
      setOpen(true);
      return;
    }

    let outOfDate = false;
    debounceRef.current = setTimeout(async () => {
      const res = await fetch(`/api/books/search?q=${encodeURIComponent(value.trim())}`);
      if (!res.ok) return;
      const data = await res.json();
      const results = Array.isArray(data) ? data : [];
      cache.set(key, results);
      
      if (outOfDate) return;
      setSuggestions(results.slice(0, 6));
      setOpen(true);
    }, 150);

    return () => {
      outOfDate = true;
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [value]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (value.trim()) {
      setOpen(false);
      onSearch(value.trim());
    }
  }

  function handleSelect(book: SearchResult) {
    setValue(book.title);
    setOpen(false);
    onSearch(book.title);
  }

  return (
    <div ref={containerRef} className="relative flex-1">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
          placeholder="Search books…"
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
        />
        <button
          type="submit"
          disabled={loading || !value.trim()}
          className="bg-gray-900 text-white px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
        >
          {loading ? "Searching…" : "Search"}
        </button>
      </form>

      {open && suggestions.length > 0 && (
        <ul className="absolute z-10 top-full mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
          {suggestions.map((book) => (
            <li key={book.id}>
              <button
                type="button"
                onClick={() => handleSelect(book)}
                className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-gray-50 transition-colors"
              >
                {book.cover_url ? (
                  <div className="relative w-8 h-12 flex-shrink-0">
                    <Image
                      src={book.cover_url}
                      alt={book.title}
                      fill
                      className="object-contain"
                      sizes="32px"
                    />
                  </div>
                ) : (
                  <div className="w-8 h-12 flex-shrink-0 bg-gray-100 rounded" />
                )}
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-medium text-gray-900 truncate">{book.title}</span>
                  <span className="text-xs text-gray-500 truncate">{book.author}</span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
