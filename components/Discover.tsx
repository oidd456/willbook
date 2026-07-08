"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

interface NytBook {
  title: string;
  author: string;
  description: string;
  cover_url: string;
  rank: number;
  weeks_on_list: number;
  isbn13: string;
}

interface DiscoverProps {
  savedIsbns: Set<string>;
  onAdd: (book: NytBook) => void;
  addingIsbn: string | null;
}

const LISTS = [
  { label: "Fiction", value: "hardcover-fiction" },
  { label: "Nonfiction", value: "hardcover-nonfiction" },
  { label: "Young Adult", value: "young-adult-hardcover" },
  { label: "Paperback Fiction", value: "trade-fiction-paperback" },
  { label: "Mystery & Thriller", value: "mystery-thriller-and-suspense" },
  { label: "Business", value: "business-books" },
  { label: "Graphic Books", value: "graphic-books-and-manga" },
];

const cache = new Map<string, NytBook[]>();

export function Discover({ savedIsbns, onAdd, addingIsbn }: DiscoverProps) {
  const [activeList, setActiveList] = useState(LISTS[0].value);
  const [books, setBooks] = useState<NytBook[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cache.has(activeList)) {
      setBooks(cache.get(activeList)!);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    fetch(`/api/nyt?list=${activeList}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          setError("Couldn't load this list — try again in a moment.");
          return;
        }
        const results = data.books ?? [];
        cache.set(activeList, results);
        setBooks(results);
      })
      .catch(() => setError("Couldn't load this list — try again in a moment."))
      .finally(() => setLoading(false));
  }, [activeList]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex gap-2 flex-wrap">
        {LISTS.map((l) => (
          <button
            key={l.value}
            onClick={() => setActiveList(l.value)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              activeList === l.value
                ? "bg-gray-900 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Loading…</p>
      ) : error ? (
        <p className="text-sm text-gray-400">{error}</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {books.map((book) => {
            const saved = savedIsbns.has(book.isbn13);
            const adding = addingIsbn === book.isbn13;
            return (
              <div
                key={book.isbn13}
                className="flex flex-col gap-2 rounded-xl border border-gray-200 p-3 bg-white shadow-sm"
              >
                <div className="relative h-40 w-full bg-gray-100 rounded-md overflow-hidden">
                  {book.cover_url && (
                    <Image
                      src={book.cover_url}
                      alt={book.title}
                      fill
                      className="object-contain"
                      sizes="200px"
                    />
                  )}
                  <span className="absolute top-1 left-1 bg-gray-900 text-white text-xs font-bold px-1.5 py-0.5 rounded">
                    #{book.rank}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 flex-1">
                  <p className="text-sm font-semibold text-gray-900 line-clamp-2">{book.title}</p>
                  <p className="text-xs text-gray-500">{book.author}</p>
                  {book.weeks_on_list > 1 && (
                    <p className="text-xs text-gray-400">{book.weeks_on_list} weeks on list</p>
                  )}
                </div>
                <button
                  onClick={() => !saved && onAdd(book)}
                  disabled={saved || adding}
                  className={`w-full rounded-lg py-1.5 text-xs font-medium transition-colors ${
                    saved
                      ? "bg-gray-100 text-gray-400 cursor-default"
                      : "bg-gray-900 text-white hover:bg-gray-700 disabled:opacity-50"
                  }`}
                >
                  {saved ? "On shelf" : adding ? "Adding…" : "Add to shelf"}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
